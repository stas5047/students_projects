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

// ── Seed entity IDs (fixed UUID v4 constants) ────────────────────────────────
// Users
const TEACHER_1 = 'a0000001-0000-4000-8000-000000000001';
const TEACHER_2 = 'a0000001-0000-4000-8000-000000000002';
const STUDENT_1 = 'a0000001-0000-4000-8000-000000000003';
const STUDENT_2 = 'a0000001-0000-4000-8000-000000000004';
const STUDENT_3 = 'a0000001-0000-4000-8000-000000000005';
const STUDENT_4 = 'a0000001-0000-4000-8000-000000000006';

// Projects
const PROJECT_1 = 'b0000002-0000-4000-8000-000000000001';
const PROJECT_2 = 'b0000002-0000-4000-8000-000000000002';
const PROJECT_3 = 'b0000002-0000-4000-8000-000000000003';

// Memberships
const MEM_1 = 'c0000003-0000-4000-8000-000000000001';
const MEM_2 = 'c0000003-0000-4000-8000-000000000002';
const MEM_3 = 'c0000003-0000-4000-8000-000000000003';
const MEM_4 = 'c0000003-0000-4000-8000-000000000004';
const MEM_5 = 'c0000003-0000-4000-8000-000000000005';

// Tasks — Project 1 (10 tasks)
const TASK_T1  = 'd0000004-0000-4000-8000-000000000001';
const TASK_T2  = 'd0000004-0000-4000-8000-000000000002';
const TASK_T3  = 'd0000004-0000-4000-8000-000000000003';
const TASK_T4  = 'd0000004-0000-4000-8000-000000000004';
const TASK_T5  = 'd0000004-0000-4000-8000-000000000005';
const TASK_T6  = 'd0000004-0000-4000-8000-000000000006';
const TASK_T7  = 'd0000004-0000-4000-8000-000000000007';
const TASK_T8  = 'd0000004-0000-4000-8000-000000000008';
const TASK_T9  = 'd0000004-0000-4000-8000-000000000009';
const TASK_T10 = 'd0000004-0000-4000-8000-00000000000a';

// Tasks — Project 2 (5 tasks)
const TASK_M1 = 'd0000004-0000-4000-8000-000000000011';
const TASK_M2 = 'd0000004-0000-4000-8000-000000000012';
const TASK_M3 = 'd0000004-0000-4000-8000-000000000013';
const TASK_M4 = 'd0000004-0000-4000-8000-000000000014';
const TASK_M5 = 'd0000004-0000-4000-8000-000000000015';

// Tasks — Project 3 (5 tasks)
const TASK_D1 = 'd0000004-0000-4000-8000-000000000021';
const TASK_D2 = 'd0000004-0000-4000-8000-000000000022';
const TASK_D3 = 'd0000004-0000-4000-8000-000000000023';
const TASK_D4 = 'd0000004-0000-4000-8000-000000000024';
const TASK_D5 = 'd0000004-0000-4000-8000-000000000025';

// Dependencies — Project 1 (13 deps)
const DEP_T1_T2  = 'e0000005-0000-4000-8000-000000000001';
const DEP_T1_T5  = 'e0000005-0000-4000-8000-000000000002';
const DEP_T1_T8  = 'e0000005-0000-4000-8000-000000000003';
const DEP_T2_T4  = 'e0000005-0000-4000-8000-000000000004';
const DEP_T3_T4  = 'e0000005-0000-4000-8000-000000000005';
const DEP_T3_T5  = 'e0000005-0000-4000-8000-000000000006';
const DEP_T3_T9  = 'e0000005-0000-4000-8000-000000000007';
const DEP_T4_T6  = 'e0000005-0000-4000-8000-000000000008';
const DEP_T4_T7  = 'e0000005-0000-4000-8000-000000000009';
const DEP_T5_T6  = 'e0000005-0000-4000-8000-00000000000a';
const DEP_T6_T10 = 'e0000005-0000-4000-8000-00000000000b';
const DEP_T7_T10 = 'e0000005-0000-4000-8000-00000000000c';
const DEP_T9_T10 = 'e0000005-0000-4000-8000-00000000000d';

// Dependencies — Projects 2 & 3 (7 deps)
const DEP_M1_M2 = 'e0000005-0000-4000-8000-000000000011';
const DEP_M2_M4 = 'e0000005-0000-4000-8000-000000000012';
const DEP_M3_M5 = 'e0000005-0000-4000-8000-000000000013';
const DEP_D1_D3 = 'e0000005-0000-4000-8000-000000000014';
const DEP_D2_D3 = 'e0000005-0000-4000-8000-000000000015';
const DEP_D3_D4 = 'e0000005-0000-4000-8000-000000000016';
const DEP_D1_D5 = 'e0000005-0000-4000-8000-000000000017';

// Submissions
const SUB_S1_T4 = 'f0000006-0000-4000-8000-000000000001';
const SUB_S2_T5 = 'f0000006-0000-4000-8000-000000000002';
const SUB_S1_T5 = 'f0000006-0000-4000-8000-000000000003';
const SUB_S2_T4 = 'f0000006-0000-4000-8000-000000000004';
const SUB_S1_D3 = 'f0000006-0000-4000-8000-000000000005';

// Grades
const GRADE_1 = 'a0000007-0000-4000-8000-000000000001';
const GRADE_2 = 'a0000007-0000-4000-8000-000000000002';
const GRADE_3 = 'a0000007-0000-4000-8000-000000000003';

async function main(): Promise<void> {
  console.log('[SEED] Starting database seed...');

  console.log('[SEED] Cleaning existing data...');
  const demoEmails = [
    'teacher1@demo.com', 'teacher2@demo.com',
    'student1@demo.com', 'student2@demo.com', 'student3@demo.com', 'student4@demo.com',
  ];
  const existingUsers = await prisma.user.findMany({ where: { email: { in: demoEmails } }, select: { id: true } });
  const existingUserIds = existingUsers.map((u) => u.id);
  // Delete projects first (no cascade from user→project), which cascades to tasks/deps/submissions/grades
  await prisma.project.deleteMany({ where: { createdById: { in: existingUserIds } } });
  // Delete users (cascades to memberships, submissions, grades)
  await prisma.user.deleteMany({ where: { email: { in: demoEmails } } });

  const passwordHash = await bcrypt.hash('Demo1234!', BCRYPT_ROUNDS);
  await prisma.user.createMany({
    data: [
      { id: TEACHER_1, firstName: 'Олена', lastName: 'Коваль', email: 'teacher1@demo.com', passwordHash, role: Role.TEACHER },
      { id: TEACHER_2, firstName: 'Михайло', lastName: 'Бондаренко', email: 'teacher2@demo.com', passwordHash, role: Role.TEACHER },
      { id: STUDENT_1, firstName: 'Андрій', lastName: 'Шевченко', email: 'student1@demo.com', passwordHash, role: Role.STUDENT },
      { id: STUDENT_2, firstName: 'Марія', lastName: 'Іваненко', email: 'student2@demo.com', passwordHash, role: Role.STUDENT },
      { id: STUDENT_3, firstName: 'Денис', lastName: 'Мельник', email: 'student3@demo.com', passwordHash, role: Role.STUDENT },
      { id: STUDENT_4, firstName: 'Аліна', lastName: 'Петренко', email: 'student4@demo.com', passwordHash, role: Role.STUDENT },
    ],
  });

  await prisma.project.createMany({
    data: [
      { id: PROJECT_1, title: 'Розробка веб-застосунку', description: 'Повнофункціональний веб-застосунок', createdById: TEACHER_1, startDate: new Date('2026-01-15'), plannedEndDate: new Date('2026-06-30') },
      { id: PROJECT_2, title: 'Мобільний додаток', description: 'Кросплатформний мобільний додаток', createdById: TEACHER_1, startDate: new Date('2026-02-01'), plannedEndDate: new Date('2026-07-31') },
      { id: PROJECT_3, title: 'Система аналізу даних', description: 'Система збору та аналізу даних', createdById: TEACHER_2, startDate: new Date('2025-09-01'), plannedEndDate: new Date('2026-01-31') },
    ],
  });

  await prisma.projectMembership.createMany({
    data: [
      { id: MEM_1, projectId: PROJECT_1, userId: STUDENT_1 },
      { id: MEM_2, projectId: PROJECT_1, userId: STUDENT_2 },
      { id: MEM_3, projectId: PROJECT_2, userId: STUDENT_3 },
      { id: MEM_4, projectId: PROJECT_2, userId: STUDENT_4 },
      { id: MEM_5, projectId: PROJECT_3, userId: STUDENT_1 },
    ],
  });

  await prisma.task.createMany({
    data: [
      { id: TASK_T1,  projectId: PROJECT_1, title: 'Аналіз вимог',                status: TaskStatus.DONE,        weight: 0.08, priority: 5, estimatedHours: 4,  actualHours: 6    },
      { id: TASK_T2,  projectId: PROJECT_1, title: 'Проєктування БД',              status: TaskStatus.DONE,        weight: 0.10, priority: 5, estimatedHours: 5,  actualHours: 8    },
      { id: TASK_T3,  projectId: PROJECT_1, title: 'Налаштування середовища',      status: TaskStatus.DONE,        weight: 0.07, priority: 3, estimatedHours: 3,  actualHours: 4    },
      { id: TASK_T4,  projectId: PROJECT_1, title: 'Розробка серверної частини',   status: TaskStatus.IN_PROGRESS, weight: 0.15, priority: 5, estimatedHours: 8,  actualHours: null },
      { id: TASK_T5,  projectId: PROJECT_1, title: 'Розробка клієнтської частини', status: TaskStatus.IN_PROGRESS, weight: 0.12, priority: 3, estimatedHours: 10, actualHours: null },
      { id: TASK_T6,  projectId: PROJECT_1, title: 'Інтеграція компонентів',       status: TaskStatus.BLOCKED,     weight: 0.12, priority: 5, estimatedHours: 6,  actualHours: null },
      { id: TASK_T7,  projectId: PROJECT_1, title: 'Тестування API',               status: TaskStatus.BLOCKED,     weight: 0.10, priority: 3, estimatedHours: 5,  actualHours: null },
      { id: TASK_T8,  projectId: PROJECT_1, title: 'Написання документації',       status: TaskStatus.TODO,        weight: 0.08, priority: 1, estimatedHours: 4,  actualHours: null },
      { id: TASK_T9,  projectId: PROJECT_1, title: 'Налаштування CI/CD',           status: TaskStatus.TODO,        weight: 0.10, priority: 3, estimatedHours: 5,  actualHours: null },
      { id: TASK_T10, projectId: PROJECT_1, title: 'Деплой застосунку',            status: TaskStatus.BLOCKED,     weight: 0.08, priority: 5, estimatedHours: 4,  actualHours: null },
      { id: TASK_M1,  projectId: PROJECT_2, title: 'Макет дизайну',                status: TaskStatus.DONE,        weight: 0.20, priority: 3, estimatedHours: 5,  actualHours: 6    },
      { id: TASK_M2,  projectId: PROJECT_2, title: 'Розробка навігації',           status: TaskStatus.IN_PROGRESS, weight: 0.25, priority: 5, estimatedHours: 8,  actualHours: null },
      { id: TASK_M3,  projectId: PROJECT_2, title: 'Розробка екранів',             status: TaskStatus.DONE,        weight: 0.20, priority: 5, estimatedHours: 6,  actualHours: 7    },
      { id: TASK_M4,  projectId: PROJECT_2, title: 'Тестування',                   status: TaskStatus.BLOCKED,     weight: 0.20, priority: 3, estimatedHours: 6,  actualHours: null },
      { id: TASK_M5,  projectId: PROJECT_2, title: 'Публікація',                   status: TaskStatus.TODO,        weight: 0.15, priority: 5, estimatedHours: 3,  actualHours: null },
      { id: TASK_D1,  projectId: PROJECT_3, title: 'Збір даних',                   status: TaskStatus.DONE,        weight: 0.20, priority: 5, estimatedHours: 4,  actualHours: 5    },
      { id: TASK_D2,  projectId: PROJECT_3, title: 'Очищення даних',               status: TaskStatus.DONE,        weight: 0.20, priority: 5, estimatedHours: 6,  actualHours: 8    },
      { id: TASK_D3,  projectId: PROJECT_3, title: 'Аналіз даних',                 status: TaskStatus.IN_PROGRESS, weight: 0.25, priority: 5, estimatedHours: 10, actualHours: null },
      { id: TASK_D4,  projectId: PROJECT_3, title: 'Візуалізація результатів',     status: TaskStatus.BLOCKED,     weight: 0.20, priority: 3, estimatedHours: 8,  actualHours: null },
      { id: TASK_D5,  projectId: PROJECT_3, title: 'Звіт',                         status: TaskStatus.TODO,        weight: 0.15, priority: 1, estimatedHours: 5,  actualHours: null },
    ],
  });

  await prisma.taskDependency.createMany({
    data: [
      { id: DEP_T1_T2,  fromTaskId: TASK_T1,  toTaskId: TASK_T2  },
      { id: DEP_T1_T5,  fromTaskId: TASK_T1,  toTaskId: TASK_T5  },
      { id: DEP_T1_T8,  fromTaskId: TASK_T1,  toTaskId: TASK_T8  },
      { id: DEP_T2_T4,  fromTaskId: TASK_T2,  toTaskId: TASK_T4  },
      { id: DEP_T3_T4,  fromTaskId: TASK_T3,  toTaskId: TASK_T4  },
      { id: DEP_T3_T5,  fromTaskId: TASK_T3,  toTaskId: TASK_T5  },
      { id: DEP_T3_T9,  fromTaskId: TASK_T3,  toTaskId: TASK_T9  },
      { id: DEP_T4_T6,  fromTaskId: TASK_T4,  toTaskId: TASK_T6  },
      { id: DEP_T4_T7,  fromTaskId: TASK_T4,  toTaskId: TASK_T7  },
      { id: DEP_T5_T6,  fromTaskId: TASK_T5,  toTaskId: TASK_T6  },
      { id: DEP_T6_T10, fromTaskId: TASK_T6,  toTaskId: TASK_T10 },
      { id: DEP_T7_T10, fromTaskId: TASK_T7,  toTaskId: TASK_T10 },
      { id: DEP_T9_T10, fromTaskId: TASK_T9,  toTaskId: TASK_T10 },
      { id: DEP_M1_M2,  fromTaskId: TASK_M1,  toTaskId: TASK_M2  },
      { id: DEP_M2_M4,  fromTaskId: TASK_M2,  toTaskId: TASK_M4  },
      { id: DEP_M3_M5,  fromTaskId: TASK_M3,  toTaskId: TASK_M5  },
      { id: DEP_D1_D3,  fromTaskId: TASK_D1,  toTaskId: TASK_D3  },
      { id: DEP_D2_D3,  fromTaskId: TASK_D2,  toTaskId: TASK_D3  },
      { id: DEP_D3_D4,  fromTaskId: TASK_D3,  toTaskId: TASK_D4  },
      { id: DEP_D1_D5,  fromTaskId: TASK_D1,  toTaskId: TASK_D5  },
    ],
  });

  await prisma.taskSubmission.createMany({
    data: [
      { id: SUB_S1_T4, taskId: TASK_T4, studentId: STUDENT_1, actualHours: 0,  comment: 'Завершив початковий варіант серверної частини', isGraded: false },
      { id: SUB_S2_T5, taskId: TASK_T5, studentId: STUDENT_2, actualHours: 0,  comment: 'Реалізувала основні компоненти інтерфейсу',      isGraded: false },
      { id: SUB_S1_T5, taskId: TASK_T5, studentId: STUDENT_1, actualHours: 11, comment: 'Виконав розробку клієнтської частини',            isGraded: true  },
      { id: SUB_S2_T4, taskId: TASK_T4, studentId: STUDENT_2, actualHours: 9,  comment: 'Реалізувала REST API ендпоінти',                  isGraded: true  },
      { id: SUB_S1_D3, taskId: TASK_D3, studentId: STUDENT_1, actualHours: 12, comment: 'Провів детальний аналіз датасету',                isGraded: true  },
    ],
  });

  await prisma.grade.createMany({
    data: [
      { id: GRADE_1, taskSubmissionId: SUB_S1_T5, teacherId: TEACHER_1, score: 95, comment: 'Відмінна робота!' },
      { id: GRADE_2, taskSubmissionId: SUB_S2_T4, teacherId: TEACHER_1, score: 85, comment: 'Добра робота, є що покращити' },
      { id: GRADE_3, taskSubmissionId: SUB_S1_D3, teacherId: TEACHER_2, score: 70, comment: 'Потрібно більше деталізації' },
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
