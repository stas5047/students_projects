import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '@backend/auth/decorators/roles.decorator';
import type { RequestUser } from '@backend/auth/strategies/jwt.strategy';
import { SubmitTaskDto } from './dto/submit-task.dto';
import { CreateGradeDto } from './dto/create-grade.dto';
import type { GradeDto } from './dto/grade.dto';
import type { TaskSubmissionDto } from './dto/task-submission.dto';
import { GradingService } from './grading.service';

@ApiTags('grading')
@ApiBearerAuth()
@Controller()
export class GradingController {
  constructor(private readonly gradingService: GradingService) {}

  @Post('tasks/:id/submit')
  @Roles('STUDENT')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit task for review (Student only)' })
  @ApiResponse({ status: 201, description: 'Submission created successfully' })
  @ApiResponse({ status: 403, description: 'Not a project member' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  @ApiResponse({ status: 409, description: 'Already submitted' })
  async submit(
    @Param('id') id: string,
    @Body() dto: SubmitTaskDto,
    @Req() req: { user: RequestUser },
  ): Promise<TaskSubmissionDto> {
    return this.gradingService.submitTask(id, dto, req.user.userId);
  }

  @Get('projects/:projectId/submissions')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'List ungraded submissions for a project (Teacher only)' })
  @ApiResponse({ status: 200, description: 'List of ungraded task submissions' })
  @ApiResponse({ status: 403, description: 'Not the project owner' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async getProjectSubmissions(
    @Param('projectId') projectId: string,
    @Req() req: { user: RequestUser },
  ): Promise<TaskSubmissionDto[]> {
    return this.gradingService.getProjectSubmissions(projectId, req.user.userId);
  }

  @Post('submissions/:id/grade')
  @Roles('TEACHER')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Grade a task submission (Teacher only)' })
  @ApiResponse({ status: 201, description: 'Grade created successfully' })
  @ApiResponse({ status: 403, description: 'Not the project owner' })
  @ApiResponse({ status: 404, description: 'Submission not found' })
  @ApiResponse({ status: 409, description: 'Submission already graded' })
  async gradeSubmission(
    @Param('id') id: string,
    @Body() dto: CreateGradeDto,
    @Req() req: { user: RequestUser },
  ): Promise<GradeDto> {
    return this.gradingService.gradeSubmission(id, dto, req.user.userId);
  }

  @Get('users/me/grades')
  @Roles('STUDENT')
  @ApiOperation({ summary: 'Get my grades (Student only)' })
  @ApiResponse({ status: 200, description: 'List of grades for the authenticated student' })
  async getMyGrades(
    @Req() req: { user: RequestUser },
  ): Promise<GradeDto[]> {
    return this.gradingService.getMyGrades(req.user.userId);
  }
}
