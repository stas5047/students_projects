import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { PrismaService } from '@backend/prisma/prisma.service';

// ---------------------------------------------------------------------------
// Shared mock data
// ---------------------------------------------------------------------------

const NOW = new Date('2025-06-01T12:00:00.000Z');
const START_DATE = new Date('2025-01-01T00:00:00.000Z');
const PLANNED_END = new Date('2025-12-31T00:00:00.000Z');

const mockProject = {
  id: 'proj-1',
  createdById: 'teacher-1',
  startDate: START_DATE,
  plannedEndDate: PLANNED_END,
};

const mockMembership = { projectId: 'proj-1', userId: 'student-1' };

// Three tasks: A(4h,DONE,actual=6), B(2h,IN_PROGRESS), C(3h,TODO)
// Deps: A→B, A→C  →  Path A+B=6h, Path A+C=7h  →  critical: A,C
const mockTasks = [
  {
    id: 'A',
    title: 'Task A',
    status: 'DONE',
    weight: 0,
    priority: 1,
    estimatedHours: 4,
    actualHours: 6,
  },
  {
    id: 'B',
    title: 'Task B',
    status: 'IN_PROGRESS',
    weight: 0,
    priority: 2,
    estimatedHours: 2,
    actualHours: null,
  },
  {
    id: 'C',
    title: 'Task C',
    status: 'TODO',
    weight: 0,
    priority: 3,
    estimatedHours: 3,
    actualHours: null,
  },
];

const mockDeps = [
  { fromTaskId: 'A', toTaskId: 'B' },
  { fromTaskId: 'A', toTaskId: 'C' },
];

// ---------------------------------------------------------------------------
// Helper factory
// ---------------------------------------------------------------------------

function buildPrismaMock() {
  return {
    project: { findUnique: jest.fn() },
    projectMembership: { findUnique: jest.fn() },
    task: { findMany: jest.fn() },
    taskDependency: { findMany: jest.fn() },
  };
}

// ---------------------------------------------------------------------------
// Suite
// ---------------------------------------------------------------------------

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let prisma: ReturnType<typeof buildPrismaMock>;

  beforeEach(async () => {
    prisma = buildPrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
  });

  // =========================================================================
  // getAnalytics — error paths
  // =========================================================================

  it('throws NotFoundException when project does not exist', async () => {
    prisma.project.findUnique.mockResolvedValue(null);

    await expect(
      service.getAnalytics('proj-1', 'teacher-1', 'TEACHER'),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws ForbiddenException when TEACHER is not the project owner', async () => {
    prisma.project.findUnique.mockResolvedValue(mockProject);

    await expect(
      service.getAnalytics('proj-1', 'other-teacher', 'TEACHER'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when STUDENT has no membership', async () => {
    prisma.project.findUnique.mockResolvedValue(mockProject);
    prisma.projectMembership.findUnique.mockResolvedValue(null);

    await expect(
      service.getAnalytics('proj-1', 'student-99', 'STUDENT'),
    ).rejects.toThrow(ForbiddenException);
  });

  // =========================================================================
  // getAnalytics — success path with fork DAG (A→B, A→C, no merge)
  // =========================================================================

  it('returns AnalyticsResponseDto with correct critical path and metrics', async () => {
    prisma.project.findUnique.mockResolvedValue(mockProject);
    prisma.projectMembership.findUnique.mockResolvedValue(mockMembership);
    prisma.task.findMany.mockResolvedValue(mockTasks);
    prisma.taskDependency.findMany.mockResolvedValue(mockDeps);

    jest.useFakeTimers();
    jest.setSystemTime(NOW);

    const result = await service.getAnalytics('proj-1', 'student-1', 'STUDENT');

    jest.useRealTimers();

    // Fork DAG with no merge: A→B, A→C. Both sinks (B, C) have float=0.
    // All three nodes are on the critical path.
    // criticalPathDurationHours = max EF among critical nodes = max(EF_A=4, EF_B=6, EF_C=7) = 7
    expect(result.criticalPath).toEqual(expect.arrayContaining(['A', 'B', 'C']));
    expect(result.criticalPathDurationHours).toBe(7);

    // progress: all weights=0 → uniform (1/3 each)
    // DONE=A contributes 1/3, IN_PROGRESS=B contributes 0.5*(1/3)
    // = 1/3 + 1/6 = 0.5
    expect(result.progress).toBeCloseTo(0.5, 5);

    // velocity: A is DONE with actual=6, estimated=4 → 6/4 = 1.5
    expect(result.velocity).toBeCloseTo(1.5, 5);

    // plannedEndDate should be ISO string of PLANNED_END
    expect(result.plannedEndDate).toBe(PLANNED_END.toISOString());
  });

  // =========================================================================
  // getAnalytics — no DONE tasks → velocity = 1.0
  // =========================================================================

  it('returns velocity=1.0 when no tasks are DONE', async () => {
    prisma.project.findUnique.mockResolvedValue(mockProject);
    prisma.projectMembership.findUnique.mockResolvedValue(mockMembership);
    prisma.task.findMany.mockResolvedValue(
      mockTasks.map((t) => ({ ...t, status: 'TODO', actualHours: null })),
    );
    prisma.taskDependency.findMany.mockResolvedValue(mockDeps);

    const result = await service.getAnalytics('proj-1', 'student-1', 'STUDENT');

    expect(result.velocity).toBe(1.0);
  });
});
