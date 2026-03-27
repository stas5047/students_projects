import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PrismaService } from '@backend/prisma/prisma.service';
import type { CreateProjectDto } from './dto/create-project.dto';
import type { UpdateProjectDto } from './dto/update-project.dto';

export interface ProjectDto {
  id: string;
  title: string;
  description?: string | null;
  startDate: string;
  plannedEndDate: string;
  createdById: string;
  createdAt: string;
}

export interface ProjectListItemDto extends ProjectDto {
  isMember: boolean;
}

export interface MemberDto {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  joinedAt: string;
}

export interface JoinResponseDto {
  membershipId: string;
  joinedAt: string;
}

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProjectDto, teacherId: string): Promise<ProjectDto> {
    const project = await this.prisma.project.create({
      data: {
        title: dto.title,
        description: dto.description,
        startDate: new Date(dto.startDate),
        plannedEndDate: new Date(dto.plannedEndDate),
        createdById: teacherId,
      },
    });
    return this.toProjectDto(project);
  }

  async findAll(callerId: string, callerRole: string): Promise<ProjectListItemDto[]> {
    if (callerRole === 'TEACHER') {
      const projects = await this.prisma.project.findMany({
        where: { createdById: callerId },
        orderBy: { createdAt: 'desc' },
      });
      return projects.map((p) => ({ ...this.toProjectDto(p), isMember: false }));
    }

    const projects = await this.prisma.project.findMany({
      include: { memberships: { where: { userId: callerId } } },
      orderBy: { createdAt: 'desc' },
    });
    return projects.map((p) => ({
      ...this.toProjectDto(p),
      isMember: p.memberships.length > 0,
    }));
  }

  async findOne(id: string): Promise<ProjectDto> {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Проєкт не знайдено');
    return this.toProjectDto(project);
  }

  async update(id: string, dto: UpdateProjectDto, teacherId: string): Promise<ProjectDto> {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Проєкт не знайдено');
    this.assertOwner(project, teacherId);

    const updated = await this.prisma.project.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.startDate !== undefined && { startDate: new Date(dto.startDate) }),
        ...(dto.plannedEndDate !== undefined && { plannedEndDate: new Date(dto.plannedEndDate) }),
      },
    });
    return this.toProjectDto(updated);
  }

  async remove(id: string, teacherId: string): Promise<void> {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Проєкт не знайдено');
    this.assertOwner(project, teacherId);
    await this.prisma.project.delete({ where: { id } });
  }

  async join(projectId: string, studentId: string): Promise<JoinResponseDto> {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Проєкт не знайдено');

    const existingMembership = await this.prisma.projectMembership.findUnique({
      where: { projectId_userId: { projectId, userId: studentId } },
    });
    if (existingMembership) {
      throw new ConflictException('Ви вже є учасником цього проєкту');
    }

    const anyMembership = await this.prisma.projectMembership.findFirst({
      where: { userId: studentId },
    });
    if (anyMembership) {
      throw new UnprocessableEntityException('Ви вже є учасником іншого проєкту');
    }

    const membership = await this.prisma.projectMembership.create({
      data: { projectId, userId: studentId },
    });
    return { membershipId: membership.id, joinedAt: membership.joinedAt.toISOString() };
  }

  async getMembers(projectId: string, teacherId: string): Promise<MemberDto[]> {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException('Проєкт не знайдено');
    this.assertOwner(project, teacherId);

    const memberships = await this.prisma.projectMembership.findMany({
      where: { projectId },
      include: { user: true },
      orderBy: { joinedAt: 'asc' },
    });

    return memberships.map((m) => ({
      userId: m.user.id,
      firstName: m.user.firstName,
      lastName: m.user.lastName,
      email: m.user.email,
      joinedAt: m.joinedAt.toISOString(),
    }));
  }

  private assertOwner(project: { createdById: string }, teacherId: string): void {
    if (project.createdById !== teacherId) {
      throw new ForbiddenException('Ви не є власником цього проєкту');
    }
  }

  private toProjectDto(project: {
    id: string;
    title: string;
    description?: string | null;
    startDate: Date;
    plannedEndDate: Date;
    createdById: string;
    createdAt: Date;
  }): ProjectDto {
    return {
      id: project.id,
      title: project.title,
      description: project.description,
      startDate: project.startDate.toISOString(),
      plannedEndDate: project.plannedEndDate.toISOString(),
      createdById: project.createdById,
      createdAt: project.createdAt.toISOString(),
    };
  }
}
