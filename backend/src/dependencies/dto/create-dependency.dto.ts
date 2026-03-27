import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDependencyDto {
  @ApiProperty({ example: 'uuid-of-from-task', description: 'ID завдання-попередника' })
  @IsUUID()
  fromTaskId!: string;

  @ApiProperty({ example: 'uuid-of-to-task', description: 'ID завдання-наступника' })
  @IsUUID()
  toTaskId!: string;
}
