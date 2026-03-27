import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '@backend/auth/decorators/roles.decorator';
import type { RequestUser } from '@backend/auth/strategies/jwt.strategy';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { TasksService, type TaskDto } from './tasks.service';

@ApiTags('tasks')
@ApiBearerAuth()
@Controller()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post('projects/:projectId/tasks')
  @Roles('TEACHER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a task in a project (Teacher only)' })
  async create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateTaskDto,
    @Req() req: { user: RequestUser },
  ): Promise<TaskDto> {
    return this.tasksService.create(projectId, dto, req.user.userId);
  }

  @Get('projects/:projectId/tasks')
  @ApiOperation({ summary: 'List all tasks in a project (both roles)' })
  async findAll(
    @Param('projectId') projectId: string,
    @Req() req: { user: RequestUser },
  ): Promise<TaskDto[]> {
    return this.tasksService.findAll(projectId, req.user.userId, req.user.role);
  }

  // NOTE: /tasks/:id/status MUST appear before /tasks/:id to avoid route shadowing
  @Patch('tasks/:id/status')
  @Roles('STUDENT')
  @ApiOperation({ summary: 'Advance task status (Student only)' })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateTaskStatusDto,
    @Req() req: { user: RequestUser },
  ): Promise<TaskDto> {
    return this.tasksService.updateStatus(id, dto.status, req.user.userId);
  }

  @Patch('tasks/:id')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'Update task fields (Teacher/owner only)' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @Req() req: { user: RequestUser },
  ): Promise<TaskDto> {
    return this.tasksService.update(id, dto, req.user.userId);
  }

  @Delete('tasks/:id')
  @Roles('TEACHER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a task (Teacher/owner only)' })
  async remove(
    @Param('id') id: string,
    @Req() req: { user: RequestUser },
  ): Promise<void> {
    return this.tasksService.remove(id, req.user.userId);
  }
}
