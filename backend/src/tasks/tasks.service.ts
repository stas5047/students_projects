import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PrismaService } from '@backend/prisma/prisma.service';
import { DependenciesService } from '@backend/dependencies/dependencies.service';
import type { CreateTaskDto } from './dto/create-task.dto';
import type { UpdateTaskDto } from './dto/update-task.dto';
import { TaskStatusValues, type TaskStatusType } from './dto/update-task-status.dto';

export interface TaskDto {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatusType;
  weight: number;
  priority: number;
  estimatedHours: number;
  actualHours: number | null;
  createdAt: string;
  updatedAt: string;
  blockedBy: string[];
}

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly dependenciesService: DependenciesService,
  ) {}

  async create(projectId: string, dto: CreateTaskDto, teacherId: string): Promise<TaskDto> {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Проєкт не знайдено');
    if (project.createdById !== teacherId) {
      throw new ForbiddenException('Ви не є власником цього проєкту');
    }
    await this.assertWeightBudget(projectId, dto.weight);

    const task = await this.prisma.task.create({
      data: {
        projectId,
        title: dto.title,
        description: dto.description,
        status: TaskStatusValues.TODO,
        weight: dto.weight,
        priority: dto.priority,
        estimatedHours: dto.estimatedHours,
      },
    });
    return this.toTaskDto(task, []);
  }

  async findAll(projectId: string, callerId: string, callerRole: string): Promise<TaskDto[]> {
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

    const tasks = await this.prisma.task.findMany({
      where: { projectId },
      include: {
        dependenciesTo: {
          include: { fromTask: { select: { title: true, status: true } } },
        },
      },
      orderBy: [{ priority: 'asc' }, { createdAt: 'asc' }],
    });

    return tasks.map((t) => {
      const blockedBy = t.dependenciesTo
        .filter((dep) => dep.fromTask.status !== TaskStatusValues.DONE)
        .map((dep) => dep.fromTask.title);
      return this.toTaskDto(t, blockedBy);
    });
  }

  async update(taskId: string, dto: UpdateTaskDto, teacherId: string): Promise<TaskDto> {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });
    if (!task) throw new NotFoundException('Завдання не знайдено');
    this.assertTaskOwner(task, teacherId);
    if (dto.weight !== undefined) {
      await this.assertWeightBudget(task.projectId, dto.weight, taskId);
    }

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.weight !== undefined && { weight: dto.weight }),
        ...(dto.priority !== undefined && { priority: dto.priority }),
        ...(dto.estimatedHours !== undefined && { estimatedHours: dto.estimatedHours }),
      },
    });
    return this.toTaskDto(updated, []);
  }

  async remove(taskId: string, teacherId: string): Promise<void> {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });
    if (!task) throw new NotFoundException('Завдання не знайдено');
    this.assertTaskOwner(task, teacherId);

    const projectId = task.projectId;
    await this.prisma.task.delete({ where: { id: taskId } });
    await this.dependenciesService.recalculateBlocking(projectId);
  }

  async updateStatus(taskId: string, newStatus: TaskStatusType, studentId: string): Promise<TaskDto> {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true },
    });
    if (!task) throw new NotFoundException('Завдання не знайдено');

    const membership = await this.prisma.projectMembership.findUnique({
      where: { projectId_userId: { projectId: task.projectId, userId: studentId } },
    });
    if (!membership) throw new ForbiddenException('Ви не є учасником цього проєкту');

    this.validateTransition(task.status as TaskStatusType, newStatus);

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: { status: newStatus },
    });

    if (newStatus === TaskStatusValues.DONE) {
      await this.dependenciesService.recalculateBlocking(task.projectId);
    }

    return this.toTaskDto(updated, []);
  }

  private validateTransition(current: TaskStatusType, next: TaskStatusType): void {
    if (current === TaskStatusValues.BLOCKED) {
      throw new UnprocessableEntityException(
        'Заблоковане завдання не можна перевести в інший статус вручну',
      );
    }
    const allowed: Partial<Record<TaskStatusType, TaskStatusType>> = {
      [TaskStatusValues.TODO]: TaskStatusValues.IN_PROGRESS,
      [TaskStatusValues.IN_PROGRESS]: TaskStatusValues.DONE,
    };
    if (allowed[current] !== next) {
      throw new UnprocessableEntityException(
        `Перехід зі статусу ${current} до ${next} не дозволений`,
      );
    }
  }

  private async assertWeightBudget(
    projectId: string,
    newWeight: number,
    excludeTaskId?: string,
  ): Promise<void> {
    const tasks = await this.prisma.task.findMany({
      where: { projectId, ...(excludeTaskId ? { id: { not: excludeTaskId } } : {}) },
      select: { weight: true },
    });
    const existingSum = tasks.reduce((sum, t) => sum + t.weight, 0);
    if (existingSum + newWeight > 1.0 + 1e-9) {
      const available = Math.max(0, 1.0 - existingSum);
      throw new UnprocessableEntityException(
        `Сума ваг завдань перевищує 1.0. Поточна сума: ${existingSum.toFixed(2)}, доступно: ${available.toFixed(2)}`,
      );
    }
  }

  private assertTaskOwner(
    task: { project: { createdById: string } },
    teacherId: string,
  ): void {
    if (task.project.createdById !== teacherId) {
      throw new ForbiddenException('Ви не є власником цього проєкту');
    }
  }

  private toTaskDto(
    task: {
      id: string;
      projectId: string;
      title: string;
      description: string | null;
      status: string;
      weight: number;
      priority: number;
      estimatedHours: number;
      actualHours: number | null;
      createdAt: Date;
      updatedAt: Date;
    },
    blockedBy: string[],
  ): TaskDto {
    return {
      id: task.id,
      projectId: task.projectId,
      title: task.title,
      description: task.description,
      status: task.status as TaskStatusType,
      weight: task.weight,
      priority: task.priority,
      estimatedHours: task.estimatedHours,
      actualHours: task.actualHours,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
      blockedBy,
    };
  }
}
