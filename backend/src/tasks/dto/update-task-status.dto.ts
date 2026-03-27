import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

// Matches the TaskStatus enum in schema.prisma
export const TaskStatusValues = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
  BLOCKED: 'BLOCKED',
} as const;

export type TaskStatusType = (typeof TaskStatusValues)[keyof typeof TaskStatusValues];

export class UpdateTaskStatusDto {
  @ApiProperty({ enum: Object.values(TaskStatusValues), example: 'IN_PROGRESS' })
  @IsEnum(TaskStatusValues)
  status!: TaskStatusType;
}
