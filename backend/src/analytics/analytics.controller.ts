import { Controller, Get, Param, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { AnalyticsResponseDto } from './dto/analytics-response.dto';
import type { RequestUser } from '@backend/auth/strategies/jwt.strategy';

@ApiTags('analytics')
@ApiBearerAuth()
@Controller('projects')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get(':id/analytics')
  @ApiOperation({ summary: 'Get project analytics (CPM, progress, forecast)' })
  @ApiResponse({ status: 200, type: AnalyticsResponseDto })
  @ApiResponse({ status: 403, description: 'Not a member or owner' })
  @ApiResponse({ status: 404, description: 'Project not found' })
  async getAnalytics(
    @Param('id') id: string,
    @Req() req: { user: RequestUser },
  ): Promise<AnalyticsResponseDto> {
    return this.analyticsService.getAnalytics(id, req.user.userId, req.user.role);
  }
}
