import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createProjectSchema } from '@students-projects/shared';
import type { CreateProjectInput, UpdateProjectInput } from '@students-projects/shared';

interface Props {
  defaultValues?: UpdateProjectInput;
  onSubmit: (data: CreateProjectInput) => Promise<void>;
  isSubmitting: boolean;
  submitLabel?: string;
}

function toDateInputValue(iso?: string): string {
  if (!iso) return '';
  return iso.split('T')[0] ?? '';
}

function toIsoString(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00.000Z').toISOString();
}

export default function ProjectForm({
  defaultValues,
  onSubmit,
  isSubmitting,
  submitLabel = 'Зберегти',
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      title: defaultValues?.title ?? '',
      description: defaultValues?.description ?? '',
      startDate: defaultValues?.startDate
        ? toIsoString(toDateInputValue(defaultValues.startDate))
        : '',
      plannedEndDate: defaultValues?.plannedEndDate
        ? toIsoString(toDateInputValue(defaultValues.plannedEndDate))
        : '',
    },
  });

  const handleFormSubmit = handleSubmit(async (data) => {
    await onSubmit(data);
  });

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-[#111827] mb-1">Назва</label>
        <input
          type="text"
          {...register('title')}
          className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
        />
        {errors.title && <p className="mt-1 text-xs text-[#EF4444]">{errors.title.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-[#111827] mb-1">
          Опис <span className="text-[#4B5563] font-normal">(необов'язково)</span>
        </label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827] resize-none"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-[#EF4444]">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[#111827] mb-1">Дата початку</label>
          <input
            type="date"
            {...register('startDate', {
              setValueAs: (v: string) => (v ? toIsoString(v) : ''),
            })}
            defaultValue={
              defaultValues?.startDate ? toDateInputValue(defaultValues.startDate) : ''
            }
            className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
          />
          {errors.startDate && (
            <p className="mt-1 text-xs text-[#EF4444]">{errors.startDate.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#111827] mb-1">
            Планова дата завершення
          </label>
          <input
            type="date"
            {...register('plannedEndDate', {
              setValueAs: (v: string) => (v ? toIsoString(v) : ''),
            })}
            defaultValue={
              defaultValues?.plannedEndDate ? toDateInputValue(defaultValues.plannedEndDate) : ''
            }
            className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
          />
          {errors.plannedEndDate && (
            <p className="mt-1 text-xs text-[#EF4444]">{errors.plannedEndDate.message}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-[#111827] text-white text-sm font-medium py-2.5 rounded-md hover:bg-[#1F2937] disabled:opacity-50 transition-colors"
      >
        {isSubmitting ? 'Збереження...' : submitLabel}
      </button>
    </form>
  );
}
