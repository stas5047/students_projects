import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import type { TaskSubmissionDto } from '@/types/grading';
import { useGradingStore } from '@/store/gradingStore';

const schema = z.object({
  score: z.coerce.number().min(0, 'Мінімум 0').max(100, 'Максимум 100'),
  comment: z.string().max(1000, 'Максимум 1000 символів').optional(),
});

type FormInput = z.infer<typeof schema>;

interface Props {
  submission: TaskSubmissionDto;
  projectId: string;
  onClose: () => void;
}

export default function GradeModal({ submission, projectId, onClose }: Props) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormInput>({
    resolver: zodResolver(schema),
    defaultValues: { score: 0, comment: '' },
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
      useGradingStore.getState().gradeSubmission(submission.id, {
        score: data.score,
        comment: data.comment || undefined,
      }),
    onSuccess: () => {
      toast.success('Оцінку збережено');
      void queryClient.invalidateQueries({
        queryKey: ['projects', projectId, 'submissions'],
      });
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
          <h2 className="text-lg font-semibold text-[#111827]">Оцінити роботу</h2>
          <button
            onClick={onClose}
            className="p-1 text-[#4B5563] hover:text-[#111827] rounded"
            aria-label="Закрити"
          >
            <X size={18} />
          </button>
        </div>

        {/* Submission info */}
        <div className="bg-[#F9FAFB] rounded p-3 mb-4 flex flex-col gap-1 text-sm text-[#4B5563]">
          <p>
            <span className="font-medium text-[#111827]">Студент:</span>{' '}
            {submission.studentName}
          </p>
          <p>
            <span className="font-medium text-[#111827]">Завдання:</span>{' '}
            {submission.taskTitle}
          </p>
          <p>
            <span className="font-medium text-[#111827]">Витрачено годин:</span>{' '}
            {submission.actualHours}
          </p>
          {submission.comment && (
            <p>
              <span className="font-medium text-[#111827]">Коментар студента:</span>{' '}
              {submission.comment}
            </p>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="score"
              className="block text-sm font-medium text-[#111827] mb-1"
            >
              Оцінка (0–100)
            </label>
            <input
              id="score"
              type="number"
              min="0"
              max="100"
              step="1"
              {...register('score')}
              className="w-full border border-[#D1D5DB] rounded px-3 py-2 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#111827]"
            />
            {errors.score && (
              <p className="text-sm text-[#EF4444] mt-1">{errors.score.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="gradeComment"
              className="block text-sm font-medium text-[#111827] mb-1"
            >
              Коментар
            </label>
            <textarea
              id="gradeComment"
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
              {mutation.isPending ? 'Збереження...' : 'Зберегти оцінку'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
