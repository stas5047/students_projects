import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { createTaskSchema, updateTaskSchema, type CreateTaskInput } from '@students-projects/shared';
import { useTaskStore } from '@/store/taskStore';
import { getTasksApi, type TaskDto } from '@/api/tasks.api';
import WeightHint from './WeightHint';

interface Props {
  projectId: string;
  task?: TaskDto;
  onClose: () => void;
}

export default function TaskModal({ projectId, task, onClose }: Props) {
  const isEdit = !!task;
  const queryClient = useQueryClient();
  const { createTask, updateTask } = useTaskStore();

  const { data: allTasks = [] } = useQuery({
    queryKey: ['projects', projectId, 'tasks'],
    queryFn: () => getTasksApi(projectId),
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(isEdit ? updateTaskSchema : createTaskSchema),
    defaultValues: task
      ? {
          title: task.title,
          description: task.description ?? undefined,
          weight: task.weight,
          priority: task.priority,
          estimatedHours: task.estimatedHours,
        }
      : undefined,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const watchedWeight = watch('weight');
  const otherTasksSum = allTasks
    .filter((t) => !isEdit || t.id !== task!.id)
    .reduce((sum, t) => sum + t.weight, 0);

  const mutation = useMutation({
    mutationFn: (data: CreateTaskInput) =>
      isEdit ? updateTask(task!.id, data) : createTask(projectId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'tasks'] });
      toast.success(isEdit ? 'Завдання оновлено' : 'Завдання створено');
      reset();
      onClose();
    },
    onError: (err) => {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : 'Сталася помилка. Спробуйте ще раз.';
      setError('root', { message: msg });
      toast.error(msg);
    },
  });

  const onSubmit = (data: CreateTaskInput) => mutation.mutate(data);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-[#111827]">
            {isEdit ? 'Редагувати завдання' : 'Нове завдання'}
          </h2>
          <button onClick={onClose} className="text-[#6B7280] hover:text-[#111827]">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">Назва</label>
            <input
              {...register('title')}
              className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
              placeholder="Назва завдання"
            />
            {errors.title && <p className="mt-1 text-xs text-[#EF4444]">{errors.title.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">
              Опис <span className="text-[#6B7280] font-normal">(необов'язково)</span>
            </label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827] resize-none"
              placeholder="Детальний опис завдання"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.description.message}</p>
            )}
          </div>

          {/* Weight + Priority row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-1">Вага (0–1)</label>
              <input
                {...register('weight', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="0"
                max="1"
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
                placeholder="0.25"
              />
              {errors.weight && (
                <p className="mt-1 text-xs text-[#EF4444]">{errors.weight.message}</p>
              )}
              <WeightHint
                currentWeight={isNaN(watchedWeight) ? 0 : (watchedWeight ?? 0)}
                otherTasksSum={otherTasksSum}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-1">Пріоритет</label>
              <select
                {...register('priority', { valueAsNumber: true })}
                className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
              >
                <option value={1}>1 — Низький</option>
                <option value={2}>2</option>
                <option value={3}>3 — Середній</option>
                <option value={4}>4</option>
                <option value={5}>5 — Високий</option>
              </select>
              {errors.priority && (
                <p className="mt-1 text-xs text-[#EF4444]">{errors.priority.message}</p>
              )}
            </div>
          </div>

          {/* Estimated Hours */}
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">
              Оціночний час (год)
            </label>
            <input
              {...register('estimatedHours', { valueAsNumber: true })}
              type="number"
              step="0.5"
              min="0.5"
              className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
              placeholder="4"
            />
            {errors.estimatedHours && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.estimatedHours.message}</p>
            )}
          </div>

          {/* Root error */}
          {errors.root && (
            <p className="text-sm text-[#EF4444]">{errors.root.message}</p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm font-medium border border-[#D1D5DB] rounded-md text-[#111827] hover:bg-[#F9FAFB]"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSubmitting || mutation.isPending}
              className="flex-1 px-4 py-2 text-sm font-medium rounded-md bg-[#111827] text-white hover:bg-[#1F2937] disabled:opacity-50"
            >
              {mutation.isPending ? 'Збереження...' : isEdit ? 'Зберегти' : 'Створити'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
