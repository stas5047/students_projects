import { Module } from '@nestjs/common';
import { DependenciesModule } from '@backend/dependencies/dependencies.module';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  imports: [DependenciesModule],
  controllers: [TasksController],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
