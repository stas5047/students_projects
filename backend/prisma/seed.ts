// ⚠️  DESTRUCTIVE — deletes all seed data before inserting. Dev/demo only.
// Usage: npx prisma db seed
import { PrismaClient } from '../src/generated/prisma/client';
import { Role, TaskStatus } from '../src/generated/prisma/enums';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env['DATABASE_URL'] as string }),
});
const BCRYPT_ROUNDS = 10;

async function main(): Promise<void> {
  console.log('[SEED] Starting database seed...');

  console.log('[SEED] Cleaning existing data...');
  await prisma.grade.deleteMany({ where: { id: { startsWith: 'seed-' } } });
  await prisma.taskSubmission.deleteMany({ where: { id: { startsWith: 'seed-' } } });
  await prisma.taskDependency.deleteMany({ where: { id: { startsWith: 'seed-' } } });
  await prisma.projectMembership.deleteMany({ where: { id: { startsWith: 'seed-' } } });
  await prisma.task.deleteMany({ where: { id: { startsWith: 'seed-' } } });
  await prisma.project.deleteMany({ where: { id: { startsWith: 'seed-' } } });
  await prisma.user.deleteMany({ where: { id: { startsWith: 'seed-' } } });

  const passwordHash = await bcrypt.hash('Demo1234!', BCRYPT_ROUNDS);
  await prisma.user.createMany({
    data: [
      { id: 'seed-user-teacher-1', firstName: 'Олена', lastName: 'Коваль', email: 'teacher1@demo.com', passwordHash, role: Role.TEACHER },
      { id: 'seed-user-teacher-2', firstName: 'Михайло', lastName: 'Бондаренко', email: 'teacher2@demo.com', passwordHash, role: Role.TEACHER },
      { id: 'seed-user-student-1', firstName: 'Андрій', lastName: 'Шевченко', email: 'student1@demo.com', passwordHash, role: Role.STUDENT },
      { id: 'seed-user-student-2', firstName: 'Марія', lastName: 'Іваненко', email: 'student2@demo.com', passwordHash, role: Role.STUDENT },
      { id: 'seed-user-student-3', firstName: 'Денис', lastName: 'Мельник', email: 'student3@demo.com', passwordHash, role: Role.STUDENT },
      { id: 'seed-user-student-4', firstName: 'Аліна', lastName: 'Петренко', email: 'student4@demo.com', passwordHash, role: Role.STUDENT },
    ],
  });

  await prisma.project.createMany({
    data: [
      { id: 'seed-project-1', title: 'Розробка веб-застосунку', description: 'Повнофункціональний веб-застосунок', createdById: 'seed-user-teacher-1', startDate: new Date('2026-01-15'), plannedEndDate: new Date('2026-06-30') },
      { id: 'seed-project-2', title: 'Мобільний додаток', description: 'Кросплатформний мобільний додаток', createdById: 'seed-user-teacher-1', startDate: new Date('2026-02-01'), plannedEndDate: new Date('2026-07-31') },
      { id: 'seed-project-3', title: 'Система аналізу даних', description: 'Система збору та аналізу даних', createdById: 'seed-user-teacher-2', startDate: new Date('2025-09-01'), plannedEndDate: new Date('2026-01-31') },
    ],
  });

  await prisma.projectMembership.createMany({
    data: [
      { id: 'seed-mem-p1-s1', projectId: 'seed-project-1', userId: 'seed-user-student-1' },
      { id: 'seed-mem-p1-s2', projectId: 'seed-project-1', userId: 'seed-user-student-2' },
      { id: 'seed-mem-p2-s3', projectId: 'seed-project-2', userId: 'seed-user-student-3' },
      { id: 'seed-mem-p2-s4', projectId: 'seed-project-2', userId: 'seed-user-student-4' },
      { id: 'seed-mem-p3-s1', projectId: 'seed-project-3', userId: 'seed-user-student-1' },
    ],
  });

  await prisma.task.createMany({
    data: [
      { id: 'seed-task-t1', projectId: 'seed-project-1', title: 'Аналіз вимог', status: TaskStatus.DONE, weight: 0.08, priority: 5, estimatedHours: 4, actualHours: 6 },
      { id: 'seed-task-t2', projectId: 'seed-project-1', title: 'Проєктування БД', status: TaskStatus.DONE, weight: 0.10, priority: 5, estimatedHours: 5, actualHours: 8 },
      { id: 'seed-task-t3', projectId: 'seed-project-1', title: 'Налаштування середовища', status: TaskStatus.DONE, weight: 0.07, priority: 3, estimatedHours: 3, actualHours: 4 },
      { id: 'seed-task-t4', projectId: 'seed-project-1', title: 'Розробка серверної частини', status: TaskStatus.IN_PROGRESS, weight: 0.15, priority: 5, estimatedHours: 8, actualHours: null },
      { id: 'seed-task-t5', projectId: 'seed-project-1', title: 'Розробка клієнтської частини', status: TaskStatus.IN_PROGRESS, weight: 0.12, priority: 3, estimatedHours: 10, actualHours: null },
      { id: 'seed-task-t6', projectId: 'seed-project-1', title: 'Інтеграція компонентів', status: TaskStatus.BLOCKED, weight: 0.12, priority: 5, estimatedHours: 6, actualHours: null },
      { id: 'seed-task-t7', projectId: 'seed-project-1', title: 'Тестування API', status: TaskStatus.BLOCKED, weight: 0.10, priority: 3, estimatedHours: 5, actualHours: null },
      { id: 'seed-task-t8', projectId: 'seed-project-1', title: 'Написання документації', status: TaskStatus.TODO, weight: 0.08, priority: 1, estimatedHours: 4, actualHours: null },
      { id: 'seed-task-t9', projectId: 'seed-project-1', title: 'Налаштування CI/CD', status: TaskStatus.TODO, weight: 0.10, priority: 3, estimatedHours: 5, actualHours: null },
      { id: 'seed-task-t10', projectId: 'seed-project-1', title: 'Деплой застосунку', status: TaskStatus.BLOCKED, weight: 0.08, priority: 5, estimatedHours: 4, actualHours: null },
      { id: 'seed-task-m1', projectId: 'seed-project-2', title: 'Макет дизайну', status: TaskStatus.DONE, weight: 0.20, priority: 3, estimatedHours: 5, actualHours: 6 },
      { id: 'seed-task-m2', projectId: 'seed-project-2', title: 'Розробка навігації', status: TaskStatus.IN_PROGRESS, weight: 0.25, priority: 5, estimatedHours: 8, actualHours: null },
      { id: 'seed-task-m3', projectId: 'seed-project-2', title: 'Розробка екранів', status: TaskStatus.DONE, weight: 0.20, priority: 5, estimatedHours: 6, actualHours: 7 },
      { id: 'seed-task-m4', projectId: 'seed-project-2', title: 'Тестування', status: TaskStatus.BLOCKED, weight: 0.20, priority: 3, estimatedHours: 6, actualHours: null },
      { id: 'seed-task-m5', projectId: 'seed-project-2', title: 'Публікація', status: TaskStatus.TODO, weight: 0.15, priority: 5, estimatedHours: 3, actualHours: null },
      { id: 'seed-task-d1', projectId: 'seed-project-3', title: 'Збір даних', status: TaskStatus.DONE, weight: 0.20, priority: 5, estimatedHours: 4, actualHours: 5 },
      { id: 'seed-task-d2', projectId: 'seed-project-3', title: 'Очищення даних', status: TaskStatus.DONE, weight: 0.20, priority: 5, estimatedHours: 6, actualHours: 8 },
      { id: 'seed-task-d3', projectId: 'seed-project-3', title: 'Аналіз даних', status: TaskStatus.IN_PROGRESS, weight: 0.25, priority: 5, estimatedHours: 10, actualHours: null },
      { id: 'seed-task-d4', projectId: 'seed-project-3', title: 'Візуалізація результатів', status: TaskStatus.BLOCKED, weight: 0.20, priority: 3, estimatedHours: 8, actualHours: null },
      { id: 'seed-task-d5', projectId: 'seed-project-3', title: 'Звіт', status: TaskStatus.TODO, weight: 0.15, priority: 1, estimatedHours: 5, actualHours: null },
    ],
  });

  await prisma.taskDependency.createMany({
    data: [
      { id: 'seed-dep-t1-t2', fromTaskId: 'seed-task-t1', toTaskId: 'seed-task-t2' },
      { id: 'seed-dep-t1-t5', fromTaskId: 'seed-task-t1', toTaskId: 'seed-task-t5' },
      { id: 'seed-dep-t1-t8', fromTaskId: 'seed-task-t1', toTaskId: 'seed-task-t8' },
      { id: 'seed-dep-t2-t4', fromTaskId: 'seed-task-t2', toTaskId: 'seed-task-t4' },
      { id: 'seed-dep-t3-t4', fromTaskId: 'seed-task-t3', toTaskId: 'seed-task-t4' },
      { id: 'seed-dep-t3-t5', fromTaskId: 'seed-task-t3', toTaskId: 'seed-task-t5' },
      { id: 'seed-dep-t3-t9', fromTaskId: 'seed-task-t3', toTaskId: 'seed-task-t9' },
      { id: 'seed-dep-t4-t6', fromTaskId: 'seed-task-t4', toTaskId: 'seed-task-t6' },
      { id: 'seed-dep-t4-t7', fromTaskId: 'seed-task-t4', toTaskId: 'seed-task-t7' },
      { id: 'seed-dep-t5-t6', fromTaskId: 'seed-task-t5', toTaskId: 'seed-task-t6' },
      { id: 'seed-dep-t6-t10', fromTaskId: 'seed-task-t6', toTaskId: 'seed-task-t10' },
      { id: 'seed-dep-t7-t10', fromTaskId: 'seed-task-t7', toTaskId: 'seed-task-t10' },
      { id: 'seed-dep-t9-t10', fromTaskId: 'seed-task-t9', toTaskId: 'seed-task-t10' },
      { id: 'seed-dep-m1-m2', fromTaskId: 'seed-task-m1', toTaskId: 'seed-task-m2' },
      { id: 'seed-dep-m2-m4', fromTaskId: 'seed-task-m2', toTaskId: 'seed-task-m4' },
      { id: 'seed-dep-m3-m5', fromTaskId: 'seed-task-m3', toTaskId: 'seed-task-m5' },
      { id: 'seed-dep-d1-d3', fromTaskId: 'seed-task-d1', toTaskId: 'seed-task-d3' },
      { id: 'seed-dep-d2-d3', fromTaskId: 'seed-task-d2', toTaskId: 'seed-task-d3' },
      { id: 'seed-dep-d3-d4', fromTaskId: 'seed-task-d3', toTaskId: 'seed-task-d4' },
      { id: 'seed-dep-d1-d5', fromTaskId: 'seed-task-d1', toTaskId: 'seed-task-d5' },
    ],
  });

  await prisma.taskSubmission.createMany({
    data: [
      { id: 'seed-sub-s1-t4', taskId: 'seed-task-t4', studentId: 'seed-user-student-1', actualHours: 0, comment: 'Завершив початковий варіант серверної частини', isGraded: false },
      { id: 'seed-sub-s2-t5', taskId: 'seed-task-t5', studentId: 'seed-user-student-2', actualHours: 0, comment: 'Реалізувала основні компоненти інтерфейсу', isGraded: false },
      { id: 'seed-sub-s1-t5', taskId: 'seed-task-t5', studentId: 'seed-user-student-1', actualHours: 11, comment: 'Виконав розробку клієнтської частини', isGraded: true },
      { id: 'seed-sub-s2-t4', taskId: 'seed-task-t4', studentId: 'seed-user-student-2', actualHours: 9, comment: 'Реалізувала REST API ендпоінти', isGraded: true },
      { id: 'seed-sub-s1-d3', taskId: 'seed-task-d3', studentId: 'seed-user-student-1', actualHours: 12, comment: 'Провів детальний аналіз датасету', isGraded: true },
    ],
  });

  await prisma.grade.createMany({
    data: [
      { id: 'seed-grade-1', taskSubmissionId: 'seed-sub-s1-t5', teacherId: 'seed-user-teacher-1', score: 95, comment: 'Відмінна робота!' },
      { id: 'seed-grade-2', taskSubmissionId: 'seed-sub-s2-t4', teacherId: 'seed-user-teacher-1', score: 85, comment: 'Добра робота, є що покращити' },
      { id: 'seed-grade-3', taskSubmissionId: 'seed-sub-s1-d3', teacherId: 'seed-user-teacher-2', score: 70, comment: 'Потрібно більше деталізації' },
    ],
  });

  console.log('[SEED] ----------------------------------------');
  console.log('[SEED] Seed completed successfully.');
  console.log('[SEED]   Users:        6');
  console.log('[SEED]   Projects:     3');
  console.log('[SEED]   Tasks:        20');
  console.log('[SEED]   Dependencies: 20');
  console.log('[SEED]   Submissions:  5');
  console.log('[SEED]   Grades:       3');
  console.log('[SEED] Demo accounts (password: Demo1234!):');
  console.log('[SEED]   teacher1@demo.com  (TEACHER)');
  console.log('[SEED]   teacher2@demo.com  (TEACHER)');
  console.log('[SEED]   student1@demo.com  (STUDENT)');
  console.log('[SEED]   student2@demo.com  (STUDENT)');
  console.log('[SEED]   student3@demo.com  (STUDENT)');
  console.log('[SEED]   student4@demo.com  (STUDENT)');
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    void prisma.$disconnect();
    process.exit(1);
  });
