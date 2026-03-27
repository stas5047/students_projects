import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { GradingService } from './grading.service';
import { PrismaService } from '@backend/prisma/prisma.service';

// ---------------------------------------------------------------------------
// Shared mock data
// ---------------------------------------------------------------------------

const SUBMITTED_AT = new Date('2025-01-15T10:00:00.000Z');
const GRADED_AT = new Date('2025-01-16T12:00:00.000Z');

const mockTask = {
  id: 'task-1',
  projectId: 'proj-1',
  title: 'Test Task',
  status: 'IN_PROGRESS',
  project: { id: 'proj-1', createdById: 'teacher-1' },
};

const mockProject = {
  id: 'proj-1',
  createdById: 'teacher-1',
};

const mockMembership = {
  projectId: 'proj-1',
  userId: 'student-1',
};

const mockCreatedSubmission = {
  id: 'sub-1',
  taskId: 'task-1',
  studentId: 'student-1',
  actualHours: 5,
  comment: null,
  submittedAt: SUBMITTED_AT,
  isGraded: false,
};

const mockSubmission = {
  ...mockCreatedSubmission,
  task: {
    id: 'task-1',
    title: 'Test Task',
    project: { id: 'proj-1', createdById: 'teacher-1' },
  },
};

const mockStudent = {
  firstName: 'John',
  lastName: 'Doe',
};

const mockCreatedGrade = {
  id: 'grade-1',
  taskSubmissionId: 'sub-1',
  teacherId: 'teacher-1',
  score: 85,
  comment: 'Good work',
  gradedAt: GRADED_AT,
};

// ---------------------------------------------------------------------------
// Helper factory — builds a fresh Prisma mock for each test
// ---------------------------------------------------------------------------

function buildPrismaMock() {
  return {
    task: { findUnique: jest.fn(), update: jest.fn() },
    project: { findUnique: jest.fn() },
    projectMembership: { findUnique: jest.fn() },
    taskSubmission: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    grade: { findMany: jest.fn(), create: jest.fn() },
    user: { findUnique: jest.fn() },
    $transaction: jest.fn(),
  };
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('GradingService', () => {
  let service: GradingService;
  let prisma: ReturnType<typeof buildPrismaMock>;

  beforeEach(async () => {
    prisma = buildPrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GradingService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<GradingService>(GradingService);
  });

  // =========================================================================
  // submitTask
  // =========================================================================

  describe('submitTask', () => {
    const dto = { actualHours: 5, comment: undefined };

    it('throws NotFoundException when task does not exist', async () => {
      prisma.task.findUnique.mockResolvedValue(null);

      await expect(service.submitTask('task-1', dto, 'student-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws ForbiddenException when student is not a project member', async () => {
      prisma.task.findUnique.mockResolvedValue(mockTask);
      prisma.projectMembership.findUnique.mockResolvedValue(null);

      await expect(service.submitTask('task-1', dto, 'student-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('throws UnprocessableEntityException when task status is TODO', async () => {
      prisma.task.findUnique.mockResolvedValue({ ...mockTask, status: 'TODO' });
      prisma.projectMembership.findUnique.mockResolvedValue(mockMembership);

      await expect(service.submitTask('task-1', dto, 'student-1')).rejects.toThrow(
        UnprocessableEntityException,
      );
    });

    it('throws UnprocessableEntityException when task status is DONE', async () => {
      prisma.task.findUnique.mockResolvedValue({ ...mockTask, status: 'DONE' });
      prisma.projectMembership.findUnique.mockResolvedValue(mockMembership);

      await expect(service.submitTask('task-1', dto, 'student-1')).rejects.toThrow(
        UnprocessableEntityException,
      );
    });

    it('throws ConflictException when submission already exists', async () => {
      prisma.task.findUnique.mockResolvedValue(mockTask);
      prisma.projectMembership.findUnique.mockResolvedValue(mockMembership);
      prisma.taskSubmission.findUnique.mockResolvedValue(mockCreatedSubmission);

      await expect(service.submitTask('task-1', dto, 'student-1')).rejects.toThrow(
        ConflictException,
      );
    });

    it('calls $transaction with create + update operations and returns mapped dto on success', async () => {
      prisma.task.findUnique.mockResolvedValue(mockTask);
      prisma.projectMembership.findUnique.mockResolvedValue(mockMembership);
      prisma.taskSubmission.findUnique.mockResolvedValue(null);
      prisma.$transaction.mockResolvedValue([mockCreatedSubmission, { ...mockTask, actualHours: 5 }]);
      prisma.user.findUnique.mockResolvedValue(mockStudent);

      const result = await service.submitTask('task-1', dto, 'student-1');

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(result).toMatchObject<Partial<typeof result>>({
        id: 'sub-1',
        taskId: 'task-1',
        taskTitle: 'Test Task',
        studentId: 'student-1',
        studentName: 'John Doe',
        actualHours: 5,
        comment: null,
        isGraded: false,
        submittedAt: SUBMITTED_AT.toISOString(),
      });
    });
  });

  // =========================================================================
  // getProjectSubmissions
  // =========================================================================

  describe('getProjectSubmissions', () => {
    it('throws NotFoundException when project does not exist', async () => {
      prisma.project.findUnique.mockResolvedValue(null);

      await expect(service.getProjectSubmissions('proj-1', 'teacher-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws ForbiddenException when caller is not the project owner', async () => {
      prisma.project.findUnique.mockResolvedValue(mockProject);

      await expect(
        service.getProjectSubmissions('proj-1', 'other-teacher'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('returns mapped TaskSubmissionDto[] on success', async () => {
      const submissionWithIncludes = {
        ...mockCreatedSubmission,
        task: { title: 'Test Task' },
        student: { firstName: 'John', lastName: 'Doe' },
      };

      prisma.project.findUnique.mockResolvedValue(mockProject);
      prisma.taskSubmission.findMany.mockResolvedValue([submissionWithIncludes]);

      const result = await service.getProjectSubmissions('proj-1', 'teacher-1');

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: 'sub-1',
        taskId: 'task-1',
        taskTitle: 'Test Task',
        studentId: 'student-1',
        studentName: 'John Doe',
        actualHours: 5,
        isGraded: false,
        submittedAt: SUBMITTED_AT.toISOString(),
      });
    });
  });

  // =========================================================================
  // gradeSubmission
  // =========================================================================

  describe('gradeSubmission', () => {
    const gradeDto = { score: 85, comment: 'Good work' };

    it('throws NotFoundException when submission does not exist', async () => {
      prisma.taskSubmission.findUnique.mockResolvedValue(null);

      await expect(
        service.gradeSubmission('sub-1', gradeDto, 'teacher-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it("throws ForbiddenException when teacher does not own the project", async () => {
      prisma.taskSubmission.findUnique.mockResolvedValue({
        ...mockSubmission,
        task: {
          ...mockSubmission.task,
          project: { id: 'proj-1', createdById: 'teacher-1' },
        },
      });

      await expect(
        service.gradeSubmission('sub-1', gradeDto, 'other-teacher'),
      ).rejects.toThrow(ForbiddenException);
    });

    it('throws ConflictException when submission is already graded', async () => {
      prisma.taskSubmission.findUnique.mockResolvedValue({
        ...mockSubmission,
        isGraded: true,
      });

      await expect(
        service.gradeSubmission('sub-1', gradeDto, 'teacher-1'),
      ).rejects.toThrow(ConflictException);
    });

    it('calls $transaction with grade create + submission update and returns mapped GradeDto on success', async () => {
      prisma.taskSubmission.findUnique.mockResolvedValue(mockSubmission);
      prisma.$transaction.mockResolvedValue([
        mockCreatedGrade,
        { ...mockCreatedSubmission, isGraded: true },
      ]);

      const result = await service.gradeSubmission('sub-1', gradeDto, 'teacher-1');

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(result).toMatchObject({
        id: 'grade-1',
        taskSubmissionId: 'sub-1',
        taskId: 'task-1',
        taskTitle: 'Test Task',
        score: 85,
        comment: 'Good work',
        teacherId: 'teacher-1',
        gradedAt: GRADED_AT.toISOString(),
      });
    });
  });

  // =========================================================================
  // getMyGrades
  // =========================================================================

  describe('getMyGrades', () => {
    it('returns an empty array when the student has no grades', async () => {
      prisma.grade.findMany.mockResolvedValue([]);

      const result = await service.getMyGrades('student-1');

      expect(result).toEqual([]);
    });

    it('returns mapped GradeDto[] on success', async () => {
      const gradeWithIncludes = {
        ...mockCreatedGrade,
        taskSubmission: {
          ...mockCreatedSubmission,
          task: { id: 'task-1', title: 'Test Task' },
        },
      };

      prisma.grade.findMany.mockResolvedValue([gradeWithIncludes]);

      const result = await service.getMyGrades('student-1');

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: 'grade-1',
        taskSubmissionId: 'sub-1',
        taskId: 'task-1',
        taskTitle: 'Test Task',
        score: 85,
        comment: 'Good work',
        teacherId: 'teacher-1',
        gradedAt: GRADED_AT.toISOString(),
      });
    });
  });
});
