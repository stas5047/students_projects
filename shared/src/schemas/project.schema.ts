import { z } from 'zod';

const projectBaseSchema = z.object({
  title: z.string().min(1, "Назва обов'язкова").max(255, 'Назва занадто довга'),
  description: z.string().max(2000, 'Опис занадто довгий').optional(),
  startDate: z.string().datetime({ message: 'Невірний формат дати початку' }),
  plannedEndDate: z.string().datetime({ message: 'Невірний формат дати завершення' }),
});

export const createProjectSchema = projectBaseSchema
  .refine(
    (data) => new Date(data.plannedEndDate) > new Date(data.startDate),
    {
      message: 'Дата завершення повинна бути пізніше дати початку',
      path: ['plannedEndDate'],
    },
  )
  .refine(
    (data) => new Date(data.plannedEndDate) >= new Date(new Date().toDateString()),
    {
      message: 'Дата завершення повинна бути у майбутньому',
      path: ['plannedEndDate'],
    },
  );

export const updateProjectSchema = projectBaseSchema.partial();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
