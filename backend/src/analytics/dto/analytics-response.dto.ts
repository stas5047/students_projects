import { ApiProperty } from '@nestjs/swagger';

export class TaskAnalyticsNodeDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty({ description: 'TODO | IN_PROGRESS | DONE | BLOCKED' })
  status!: string;

  @ApiProperty()
  weight!: number;

  @ApiProperty()
  priority!: number;

  @ApiProperty()
  estimatedHours!: number;

  @ApiProperty({ nullable: true, required: false })
  actualHours!: number | null;

  @ApiProperty({ description: 'Early Start (hours from project start)' })
  es!: number;

  @ApiProperty({ description: 'Early Finish (hours from project start)' })
  ef!: number;

  @ApiProperty({ description: 'Late Start (hours from project start)' })
  ls!: number;

  @ApiProperty({ description: 'Late Finish (hours from project start)' })
  lf!: number;

  @ApiProperty({ description: 'Slack / float = LS - ES' })
  float!: number;

  @ApiProperty()
  isCritical!: boolean;

  @ApiProperty({ type: [String], description: 'Predecessor task IDs' })
  dependsOn!: string[];
}

export class AnalyticsResponseDto {
  @ApiProperty({ type: [TaskAnalyticsNodeDto] })
  nodes!: TaskAnalyticsNodeDto[];

  @ApiProperty({ type: [String], description: 'Task IDs with float=0 in topological order' })
  criticalPath!: string[];

  @ApiProperty()
  criticalPathDurationHours!: number;

  @ApiProperty({ description: 'Weighted progress 0.0–1.0' })
  progress!: number;

  @ApiProperty({ description: 'actual/estimated ratio; 1.0 if no DONE tasks' })
  velocity!: number;

  @ApiProperty({ description: 'ISO-8601 forecasted end date' })
  forecastedEndDate!: string;

  @ApiProperty({ description: 'ISO-8601 planned end date from project' })
  plannedEndDate!: string;

  @ApiProperty({ description: 'Positive = late, in hours' })
  deviationHours!: number;

  @ApiProperty({ type: [String] })
  overdueTaskIds!: string[];
}
