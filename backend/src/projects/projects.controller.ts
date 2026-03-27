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
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import {
  ProjectsService,
  type JoinResponseDto,
  type MemberDto,
  type ProjectDto,
  type ProjectListItemDto,
} from './projects.service';

@ApiTags('projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @Roles('TEACHER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a project (Teacher only)' })
  async create(
    @Body() dto: CreateProjectDto,
    @Req() req: { user: RequestUser },
  ): Promise<ProjectDto> {
    return this.projectsService.create(dto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'List projects (role-differentiated)' })
  async findAll(@Req() req: { user: RequestUser }): Promise<ProjectListItemDto[]> {
    return this.projectsService.findAll(req.user.userId, req.user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get project details' })
  async findOne(@Param('id') id: string): Promise<ProjectDto> {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'Update project (Teacher/owner only)' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @Req() req: { user: RequestUser },
  ): Promise<ProjectDto> {
    return this.projectsService.update(id, dto, req.user.userId);
  }

  @Delete(':id')
  @Roles('TEACHER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete project (Teacher/owner only)' })
  async remove(
    @Param('id') id: string,
    @Req() req: { user: RequestUser },
  ): Promise<void> {
    return this.projectsService.remove(id, req.user.userId);
  }

  @Post(':id/join')
  @Roles('STUDENT')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Join a project (Student only)' })
  async join(
    @Param('id') id: string,
    @Req() req: { user: RequestUser },
  ): Promise<JoinResponseDto> {
    return this.projectsService.join(id, req.user.userId);
  }

  @Get(':id/members')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'List project members (Teacher/owner only)' })
  async getMembers(
    @Param('id') id: string,
    @Req() req: { user: RequestUser },
  ): Promise<MemberDto[]> {
    return this.projectsService.getMembers(id, req.user.userId);
  }
}
