import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '@backend/auth/decorators/roles.decorator';
import type { RequestUser } from '@backend/auth/strategies/jwt.strategy';
import { CreateDependencyDto } from './dto/create-dependency.dto';
import { DependenciesService } from './dependencies.service';
import type { DependencyDto } from './dto/dependency.dto';

@ApiTags('dependencies')
@ApiBearerAuth()
@Controller()
export class DependenciesController {
  constructor(private readonly dependenciesService: DependenciesService) {}

  @Post('projects/:projectId/dependencies')
  @Roles('TEACHER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add a task dependency (Teacher/owner only)' })
  async create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateDependencyDto,
    @Req() req: { user: RequestUser },
  ): Promise<DependencyDto> {
    return this.dependenciesService.addDependency(projectId, dto, req.user.userId);
  }

  @Get('projects/:projectId/dependencies')
  @ApiOperation({ summary: 'List all dependencies in a project (both roles)' })
  async findAll(
    @Param('projectId') projectId: string,
    @Req() req: { user: RequestUser },
  ): Promise<DependencyDto[]> {
    return this.dependenciesService.findAllForProject(projectId, req.user.userId, req.user.role);
  }

  @Delete('dependencies/:id')
  @Roles('TEACHER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a task dependency (Teacher/owner only)' })
  async remove(
    @Param('id') id: string,
    @Req() req: { user: RequestUser },
  ): Promise<void> {
    return this.dependenciesService.removeDependency(id, req.user.userId);
  }
}
