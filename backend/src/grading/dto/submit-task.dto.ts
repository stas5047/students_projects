import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class SubmitTaskDto {
  @ApiProperty({ description: 'Actual hours spent on the task', example: 3.5 })
  @IsNumber()
  @Min(0.1)
  @Max(10000)
  actualHours!: number;

  @ApiPropertyOptional({ description: 'Optional comment for the submission', example: 'Completed all requirements' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}
