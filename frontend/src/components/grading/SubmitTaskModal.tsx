import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import type { TaskDto } from '@/api/tasks.api';
import { useGradingStore } from '@/store/gradingStore';

const schema = z.object({
  actualHours: z.coerce.number().min(0.1, 'Мінімум 0.1 год'),
  comment: z.string().max(1000, 'Максимум 1000 символів').optional(),
});

type FormInput = z.infer<typeof schema>;

interface Props {
  task: TaskDto;
  projectId: string;
  onClose: () => void;
}

export default function SubmitTaskModal({ task, projectId, onClose }: Props) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormInput>({
    resolver: zodResolver(schema),
    defaultValues: { actualHours: task.estimatedHours, comment: '' },
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const mutation = useMutation({
    mutationFn: (data: FormInput) =>
      useGradingStore.getState().submitTask(task.id, {
        actualHours: data.actualHours,
        comment: data.comment || undefined,
      }),
    onSuccess: () => {
      toast.success('Роботу здано на перевірку');
      void queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'tasks'] });
      onClose();
    },
    onError: (err) => {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : 'Помилка. Спробуйте ще раз.';
      setError('root', { message: msg });
      toast.error(msg);
    },
  });

  const onSubmit = handleSubmit((data) => {
    mutation.mutate(data);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#111827]">
            Здати завдання на перевірку
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-[#4B5563] hover:text-[#111827] rounded"
            aria-label="Закрити"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-sm text-[#4B5563] mb-4 truncate">{task.title}</p>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="actualHours"
              className="block text-sm font-medium text-[#111827] mb-1"
            >
              Фактичні години
            </label>
            <input
              id="actualHours"
              type="number"
              step="0.1"
              min="0.1"
              {...register('actualHours')}
              className="w-full border border-[#D1D5DB] rounded px-3 py-2 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
            />
            {errors.actualHours && (
              <p className="text-sm text-[#EF4444] mt-1">{errors.actualHours.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="comment"
              className="block text-sm font-medium text-[#111827] mb-1"
            >
              Коментар
            </label>
            <textarea
              id="comment"
              rows={4}
              {...register('comment')}
              className="w-full border border-[#D1D5DB] rounded px-3 py-2 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827] resize-none"
            />
            {errors.comment && (
              <p className="text-sm text-[#EF4444] mt-1">{errors.comment.message}</p>
            )}
          </div>

          {errors.root && (
            <p className="text-sm text-[#EF4444] mt-1">{errors.root.message}</p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded px-4 py-2 text-sm font-medium text-[#111827] border border-[#D1D5DB] hover:bg-[#F9FAFB] transition-colors"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSubmitting || mutation.isPending}
              className="rounded px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] transition-colors disabled:opacity-50"
            >
              {mutation.isPending ? 'Збереження...' : 'Здати'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
