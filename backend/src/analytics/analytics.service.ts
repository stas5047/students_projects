import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PrismaService } from '@backend/prisma/prisma.service';
import {
  AnalyticsResponseDto,
  TaskAnalyticsNodeDto,
} from './dto/analytics-response.dto';
import { computeCpm, CpmInput } from './cpm.helpers';
import { computeProgressMetrics, ProgressTask } from './progress.helpers';

const VALID_STATUSES = new Set<ProgressTask['status']>([
  'TODO',
  'IN_PROGRESS',
  'DONE',
  'BLOCKED',
]);

function toProgressStatus(raw: string): ProgressTask['status'] {
  if (VALID_STATUSES.has(raw as ProgressTask['status'])) {
    return raw as ProgressTask['status'];
  }
  throw new UnprocessableEntityException(`Unknown task status: ${raw}`);
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAnalytics(
    projectId: string,
    callerId: string,
    callerRole: string,
  ): Promise<AnalyticsResponseDto> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: {
        id: true,
        createdById: true,
        startDate: true,
        plannedEndDate: true,
      },
    });
    if (!project) throw new NotFoundException('Project not found');
    if (!project.startDate || !project.plannedEndDate) {
      throw new UnprocessableEntityException('Project is missing required date fields');
    }

    await this.assertAccess(projectId, callerId, callerRole, project.createdById);

    const tasks = await this.prisma.task.findMany({
      where: { projectId },
      select: {
        id: true,
        title: true,
        status: true,
        weight: true,
        priority: true,
        estimatedHours: true,
        actualHours: true,
      },
    });

    const deps = await this.prisma.taskDependency.findMany({
      where: { fromTask: { projectId } },
      select: { fromTaskId: true, toTaskId: true },
    });

    const cpmInput: CpmInput = {
      nodes: tasks.map((t) => ({ id: t.id, estimatedHours: t.estimatedHours })),
      edges: deps.map((d) => ({ fromTaskId: d.fromTaskId, toTaskId: d.toTaskId })),
    };
    const cpmResult = computeCpm(cpmInput);
    if (cpmResult.hasCycle) {
      throw new UnprocessableEntityException('Task graph contains a cycle');
    }

    const progressTasks: ProgressTask[] = tasks.map((t) => ({
      id: t.id,
      status: toProgressStatus(t.status),
      weight: t.weight,
      estimatedHours: t.estimatedHours,
      actualHours: t.actualHours,
    }));

    const metrics = computeProgressMetrics(
      progressTasks,
      cpmResult,
      project.startDate,
      project.plannedEndDate,
      new Date(),
    );

    const predecessorMap = new Map<string, string[]>();
    for (const dep of deps) {
      if (!predecessorMap.has(dep.toTaskId)) predecessorMap.set(dep.toTaskId, []);
      predecessorMap.get(dep.toTaskId)!.push(dep.fromTaskId);
    }

    const nodes: TaskAnalyticsNodeDto[] = tasks.map((t) => {
      const cpm = cpmResult.taskResults.get(t.id) ?? {
        es: 0,
        ef: 0,
        ls: 0,
        lf: 0,
        float: 0,
        isCritical: false,
      };
      return {
        id: t.id,
        title: t.title,
        status: t.status,
        weight: t.weight,
        priority: t.priority,
        estimatedHours: t.estimatedHours,
        actualHours: t.actualHours,
        es: cpm.es,
        ef: cpm.ef,
        ls: cpm.ls,
        lf: cpm.lf,
        float: cpm.float,
        isCritical: cpm.isCritical,
        dependsOn: predecessorMap.get(t.id) ?? [],
      };
    });

    return {
      nodes,
      criticalPath: cpmResult.criticalPath,
      criticalPathDurationHours: cpmResult.criticalPathDurationHours,
      progress: metrics.progress,
      velocity: metrics.velocity,
      forecastedEndDate: metrics.forecastedEndDate.toISOString(),
      plannedEndDate: project.plannedEndDate.toISOString(),
      deviationHours: metrics.deviationHours,
      overdueTaskIds: metrics.overdueTaskIds,
    };
  }

  private async assertAccess(
    projectId: string,
    callerId: string,
    callerRole: string,
    ownerId: string,
  ): Promise<void> {
    if (callerRole === 'TEACHER') {
      if (ownerId !== callerId) {
        throw new ForbiddenException('Not the project owner');
      }
      return;
    }

    const membership = await this.prisma.projectMembership.findUnique({
      where: { projectId_userId: { projectId, userId: callerId } },
    });
    if (!membership) throw new ForbiddenException('Not a project member');
  }
}
