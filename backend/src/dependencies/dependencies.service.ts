import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PrismaService } from '@backend/prisma/prisma.service';
import { TaskStatus } from '@backend/generated/prisma/client';
import type { CreateDependencyDto } from './dto/create-dependency.dto';
import type { DependencyDto } from './dto/dependency.dto';

@Injectable()
export class DependenciesService {
  constructor(private readonly prisma: PrismaService) {}

  async addDependency(
    projectId: string,
    dto: CreateDependencyDto,
    teacherId: string,
  ): Promise<DependencyDto> {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Проєкт не знайдено');
    if (project.createdById !== teacherId) {
      throw new ForbiddenException('Ви не є власником цього проєкту');
    }

    if (dto.fromTaskId === dto.toTaskId) {
      throw new UnprocessableEntityException('Завдання не може залежати від самого себе');
    }

    const [fromTask, toTask] = await Promise.all([
      this.prisma.task.findUnique({ where: { id: dto.fromTaskId } }),
      this.prisma.task.findUnique({ where: { id: dto.toTaskId } }),
    ]);

    if (!fromTask || fromTask.projectId !== projectId) {
      throw new NotFoundException('Завдання-попередник не знайдено в цьому проєкті');
    }
    if (!toTask || toTask.projectId !== projectId) {
      throw new NotFoundException('Завдання-наступник не знайдено в цьому проєкті');
    }

    const existing = await this.prisma.taskDependency.findUnique({
      where: { fromTaskId_toTaskId: { fromTaskId: dto.fromTaskId, toTaskId: dto.toTaskId } },
    });
    if (existing) throw new ConflictException('Така залежність вже існує');

    const projectEdges = await this.prisma.taskDependency.findMany({
      where: { fromTask: { projectId } },
      select: { fromTaskId: true, toTaskId: true },
    });

    if (this.hasCycle(projectEdges, dto.fromTaskId, dto.toTaskId)) {
      throw new UnprocessableEntityException(
        'Неможливо додати залежність: виникне циклічна залежність між завданнями',
      );
    }

    const dep = await this.prisma.taskDependency.create({
      data: { fromTaskId: dto.fromTaskId, toTaskId: dto.toTaskId },
    });

    await this.recalculateBlocking(projectId);

    return {
      id: dep.id,
      fromTaskId: dep.fromTaskId,
      fromTaskTitle: fromTask.title,
      toTaskId: dep.toTaskId,
      toTaskTitle: toTask.title,
    };
  }

  async removeDependency(depId: string, teacherId: string): Promise<void> {
    const dep = await this.prisma.taskDependency.findUnique({
      where: { id: depId },
      include: { fromTask: { include: { project: true } } },
    });
    if (!dep) throw new NotFoundException('Залежність не знайдено');
    if (dep.fromTask.project.createdById !== teacherId) {
      throw new ForbiddenException('Ви не є власником цього проєкту');
    }

    const projectId = dep.fromTask.projectId;
    await this.prisma.taskDependency.delete({ where: { id: depId } });
    await this.recalculateBlocking(projectId);
  }

  async findAllForProject(
    projectId: string,
    callerId: string,
    callerRole: string,
  ): Promise<DependencyDto[]> {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Проєкт не знайдено');

    if (callerRole === 'STUDENT') {
      const membership = await this.prisma.projectMembership.findUnique({
        where: { projectId_userId: { projectId, userId: callerId } },
      });
      if (!membership) throw new ForbiddenException('Ви не є учасником цього проєкту');
    } else {
      if (project.createdById !== callerId) {
        throw new ForbiddenException('Ви не є власником цього проєкту');
      }
    }

    const deps = await this.prisma.taskDependency.findMany({
      where: { fromTask: { projectId } },
      include: { fromTask: { select: { title: true } }, toTask: { select: { title: true } } },
      orderBy: { createdAt: 'asc' },
    });

    return deps.map((d) => ({
      id: d.id,
      fromTaskId: d.fromTaskId,
      fromTaskTitle: d.fromTask.title,
      toTaskId: d.toTaskId,
      toTaskTitle: d.toTask.title,
    }));
  }

  async recalculateBlocking(projectId: string): Promise<void> {
    const tasks = await this.prisma.task.findMany({
      where: { projectId },
      select: { id: true, status: true },
    });

    const deps = await this.prisma.taskDependency.findMany({
      where: { fromTask: { projectId } },
      select: { fromTaskId: true, toTaskId: true },
    });

    const predecessors = new Map<string, string[]>();
    for (const task of tasks) {
      predecessors.set(task.id, []);
    }
    for (const dep of deps) {
      predecessors.get(dep.toTaskId)?.push(dep.fromTaskId);
    }

    const statusMap = new Map<string, string>(tasks.map((t) => [t.id, t.status]));

    const updates: Array<{ id: string; newStatus: TaskStatus }> = [];

    for (const task of tasks) {
      if (task.status === TaskStatus.DONE) continue;

      const preds = predecessors.get(task.id) ?? [];

      if (preds.length === 0) {
        if (task.status === TaskStatus.BLOCKED) {
          updates.push({ id: task.id, newStatus: TaskStatus.TODO });
        }
        continue;
      }

      const hasUnfinishedPred = preds.some((predId) => statusMap.get(predId) !== TaskStatus.DONE);

      if (hasUnfinishedPred && task.status !== TaskStatus.BLOCKED) {
        updates.push({ id: task.id, newStatus: TaskStatus.BLOCKED });
      } else if (!hasUnfinishedPred && task.status === TaskStatus.BLOCKED) {
        updates.push({ id: task.id, newStatus: TaskStatus.TODO });
      }
    }

    if (updates.length > 0) {
      await this.prisma.$transaction(
        updates.map((u) =>
          this.prisma.task.update({ where: { id: u.id }, data: { status: u.newStatus } }),
        ),
      );
    }
  }

  private hasCycle(
    edges: Array<{ fromTaskId: string; toTaskId: string }>,
    newFromId: string,
    newToId: string,
  ): boolean {
    const adj = new Map<string, string[]>();
    for (const edge of edges) {
      if (!adj.has(edge.fromTaskId)) adj.set(edge.fromTaskId, []);
      adj.get(edge.fromTaskId)!.push(edge.toTaskId);
    }

    // DFS from newToId — can we reach newFromId through existing edges?
    const visited = new Set<string>();
    const stack = [newToId];

    while (stack.length > 0) {
      const current = stack.pop()!;
      if (current === newFromId) return true;
      if (visited.has(current)) continue;
      visited.add(current);
      for (const neighbor of adj.get(current) ?? []) {
        if (!visited.has(neighbor)) stack.push(neighbor);
      }
    }

    return false;
  }
}
