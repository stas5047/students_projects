import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@backend/prisma/prisma.module';
import { HealthController } from '@backend/health/health.controller';
import { AuthModule } from '@backend/auth/auth.module';
import { UsersModule } from '@backend/users/users.module';
import { ProjectsModule } from '@backend/projects/projects.module';
import { TasksModule } from '@backend/tasks/tasks.module';
import { DependenciesModule } from '@backend/dependencies/dependencies.module';
import { AnalyticsModule } from '@backend/analytics/analytics.module';
import { GradingModule } from '@backend/grading/grading.module';
import { JwtAuthGuard } from '@backend/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@backend/auth/guards/roles.guard';
import { HttpExceptionFilter } from '@backend/common/filters/http-exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    TasksModule,
    DependenciesModule,
    AnalyticsModule,
    GradingModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {}
