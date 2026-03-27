import { z } from 'zod';

export const createDependencySchema = z
  .object({
    fromTaskId: z.string().uuid('Невірний формат ID завдання'),
    toTaskId: z.string().uuid('Невірний формат ID завдання'),
  })
  .refine((data) => data.fromTaskId !== data.toTaskId, {
    message: 'Завдання не може залежати від самого себе',
    path: ['toTaskId'],
  });

export type CreateDependencyInput = z.infer<typeof createDependencySchema>;
