import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma } from '@backend/generated/prisma/client';
import { PrismaService } from '@backend/prisma/prisma.service';
import type { CreateGradeDto } from './dto/create-grade.dto';
import type { GradeDto } from './dto/grade.dto';
import type { SubmitTaskDto } from './dto/submit-task.dto';
import type { TaskSubmissionDto } from './dto/task-submission.dto';

@Injectable()
export class GradingService {
  constructor(private readonly prisma: PrismaService) {}

  async submitTask(
    taskId: string,
    dto: SubmitTaskDto,
    studentId: string,
  ): Promise<TaskSubmissionDto> {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });
    if (!task) throw new NotFoundException('Завдання не знайдено');

    const membership = await this.prisma.projectMembership.findUnique({
      where: { projectId_userId: { projectId: task.projectId, userId: studentId } },
    });
    if (!membership) throw new ForbiddenException('Ви не є учасником цього проєкту');

    if (task.status !== 'IN_PROGRESS') {
      throw new UnprocessableEntityException(
        'Завдання має бути у статусі IN_PROGRESS для подачі',
      );
    }

    const existing = await this.prisma.taskSubmission.findUnique({
      where: { taskId_studentId: { taskId, studentId } },
    });
    if (existing) throw new ConflictException('Ви вже подали це завдання на перевірку');

    let submission: Awaited<ReturnType<typeof this.prisma.taskSubmission.create>>;
    try {
      [submission] = await this.prisma.$transaction([
        this.prisma.taskSubmission.create({
          data: { taskId, studentId, actualHours: dto.actualHours, comment: dto.comment },
        }),
        this.prisma.task.update({
          where: { id: taskId },
          data: { actualHours: dto.actualHours },
        }),
      ]);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Ви вже подали це завдання на перевірку');
      }
      throw e;
    }

    const student = await this.prisma.user.findUnique({
      where: { id: studentId },
      select: { firstName: true, lastName: true },
    });
    const studentName = student ? `${student.firstName} ${student.lastName}` : '';

    return this.toTaskSubmissionDto(submission, task.title, studentName);
  }

  async getProjectSubmissions(
    projectId: string,
    teacherId: string,
  ): Promise<TaskSubmissionDto[]> {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Проєкт не знайдено');
    if (project.createdById !== teacherId) {
      throw new ForbiddenException('Ви не є власником цього проєкту');
    }

    const submissions = await this.prisma.taskSubmission.findMany({
      where: { task: { projectId }, isGraded: false },
      include: {
        task: { select: { title: true } },
        student: { select: { firstName: true, lastName: true } },
      },
      orderBy: { submittedAt: 'asc' },
    });

    return submissions.map((s) =>
      this.toTaskSubmissionDto(
        s,
        s.task.title,
        `${s.student.firstName} ${s.student.lastName}`,
      ),
    );
  }

  async gradeSubmission(
    submissionId: string,
    dto: CreateGradeDto,
    teacherId: string,
  ): Promise<GradeDto> {
    const submission = await this.prisma.taskSubmission.findUnique({
      where: { id: submissionId },
      include: { task: { include: { project: true } } },
    });
    if (!submission) throw new NotFoundException('Подачу не знайдено');
    if (submission.task.project.createdById !== teacherId) {
      throw new ForbiddenException('Ви не є власником цього проєкту');
    }
    if (submission.isGraded) {
      throw new ConflictException('Це завдання вже оцінено');
    }

    let grade: Awaited<ReturnType<typeof this.prisma.grade.create>>;
    try {
      [grade] = await this.prisma.$transaction([
        this.prisma.grade.create({
          data: {
            taskSubmissionId: submissionId,
            teacherId,
            score: dto.score,
            comment: dto.comment,
          },
        }),
        this.prisma.taskSubmission.update({
          where: { id: submissionId },
          data: { isGraded: true },
        }),
      ]);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Це завдання вже оцінено');
      }
      throw e;
    }

    return this.toGradeDto(grade, submission.taskId, submission.task.title);
  }

  async getMyGrades(studentId: string): Promise<GradeDto[]> {
    const grades = await this.prisma.grade.findMany({
      where: { taskSubmission: { studentId } },
      include: {
        taskSubmission: {
          include: { task: { select: { id: true, title: true } } },
        },
      },
      orderBy: { gradedAt: 'desc' },
    });

    return grades.map((g) =>
      this.toGradeDto(g, g.taskSubmission.task.id, g.taskSubmission.task.title),
    );
  }

  private toTaskSubmissionDto(
    submission: {
      id: string;
      taskId: string;
      studentId: string;
      actualHours: number;
      comment: string | null;
      submittedAt: Date;
      isGraded: boolean;
    },
    taskTitle: string,
    studentName: string,
  ): TaskSubmissionDto {
    return {
      id: submission.id,
      taskId: submission.taskId,
      taskTitle,
      studentId: submission.studentId,
      studentName,
      actualHours: submission.actualHours,
      comment: submission.comment,
      submittedAt: submission.submittedAt.toISOString(),
      isGraded: submission.isGraded,
    };
  }

  private toGradeDto(
    grade: {
      id: string;
      taskSubmissionId: string;
      teacherId: string;
      score: number;
      comment: string | null;
      gradedAt: Date;
    },
    taskId: string,
    taskTitle: string,
  ): GradeDto {
    return {
      id: grade.id,
      taskSubmissionId: grade.taskSubmissionId,
      taskId,
      taskTitle,
      score: grade.score,
      comment: grade.comment,
      gradedAt: grade.gradedAt.toISOString(),
      teacherId: grade.teacherId,
    };
  }
}
