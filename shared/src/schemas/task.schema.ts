import { z } from 'zod';

const taskStatusEnum = z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'BLOCKED']);

const taskBaseSchema = z.object({
  title: z.string().min(1, "Назва обов'язкова").max(255, 'Назва занадто довга'),
  description: z.string().max(2000, 'Опис занадто довгий').optional(),
  weight: z
    .number({ invalid_type_error: 'Вага повинна бути числом' })
    .min(0, 'Вага не може бути від\'ємною')
    .max(1, 'Вага повинна бути від 0 до 1'),
  priority: z
    .number({ invalid_type_error: 'Пріоритет повинен бути числом' })
    .int('Пріоритет повинен бути цілим числом')
    .min(1, 'Мінімальний пріоритет — 1')
    .max(5, 'Максимальний пріоритет — 5'),
  estimatedHours: z
    .number({ invalid_type_error: 'Кількість годин повинна бути числом' })
    .positive('Кількість годин повинна бути більше 0'),
});

export const createTaskSchema = taskBaseSchema;
export const updateTaskSchema = taskBaseSchema.partial();
export const updateTaskStatusSchema = z.object({
  status: taskStatusEnum,
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type UpdateTaskStatusInput = z.infer<typeof updateTaskStatusSchema>;
export type TaskStatus = z.infer<typeof taskStatusEnum>;
