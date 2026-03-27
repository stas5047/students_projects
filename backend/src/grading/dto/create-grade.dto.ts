import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateGradeDto {
  @ApiProperty({ description: 'Score from 0 to 100', example: 85 })
  @IsNumber()
  @Min(0)
  @Max(100)
  score!: number;

  @ApiPropertyOptional({ description: 'Optional grading comment', example: 'Good work but missing edge cases' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}
