import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import type { TaskDto } from '@/api/tasks.api';
import { useTaskStore } from '@/store/taskStore';
import StatusBadge from './StatusBadge';
import BlockedTooltip from './BlockedTooltip';

interface Props {
  task: TaskDto;
  role: 'STUDENT' | 'TEACHER';
  onEdit?: (task: TaskDto) => void;
  onSubmitForReview?: (task: TaskDto) => void;
}

export default function TaskCard({ task, role, onEdit, onSubmitForReview }: Props) {
  const queryClient = useQueryClient();
  const { deleteTask, updateTaskStatus } = useTaskStore();

  const invalidateTasks = () => {
    void queryClient.invalidateQueries({ queryKey: ['projects', task.projectId, 'tasks'] });
  };

  const deleteMutation = useMutation({
    mutationFn: () => deleteTask(task.id),
    onSuccess: () => {
      toast.success('Завдання видалено');
      invalidateTasks();
    },
    onError: () => {
      toast.error('Помилка видалення завдання');
    },
  });

  const statusMutation = useMutation({
    mutationFn: (status: 'IN_PROGRESS' | 'DONE') =>
      updateTaskStatus(task.id, { status }),
    onSuccess: () => {
      toast.success('Статус завдання оновлено');
      invalidateTasks();
    },
    onError: (err) => {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : 'Помилка зміни статусу';
      toast.error(msg);
    },
  });

  const handleDelete = () => {
    if (window.confirm(`Видалити завдання "${task.title}"?`)) {
      deleteMutation.mutate();
    }
  };

  return (
    <div className="border border-[#E5E7EB] rounded-lg p-4 bg-white flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[#111827] truncate">{task.title}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {task.status === 'BLOCKED' && task.blockedBy.length > 0 ? (
            <BlockedTooltip blockedBy={task.blockedBy}>
              <StatusBadge status={task.status} />
            </BlockedTooltip>
          ) : (
            <StatusBadge status={task.status} />
          )}
          {role === 'TEACHER' && (
            <>
              <button
                onClick={() => onEdit?.(task)}
                className="p-1 text-[#4B5563] hover:text-[#111827] rounded"
                title="Редагувати"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="p-1 text-[#EF4444] hover:text-red-700 rounded disabled:opacity-50"
                title="Видалити"
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-[#4B5563] line-clamp-2">{task.description}</p>
      )}

      {/* Metadata */}
      <div className="flex flex-wrap gap-3 text-xs text-[#6B7280]">
        <span>Вага: {task.weight}</span>
        <span>Пріоритет: {task.priority}</span>
        <span>Оцінка: {task.estimatedHours} год</span>
      </div>

      {/* Student action buttons */}
      {role === 'STUDENT' && task.status !== 'BLOCKED' && (
        <div className="mt-auto pt-1">
          {task.status === 'TODO' && (
            <button
              onClick={() => statusMutation.mutate('IN_PROGRESS')}
              disabled={statusMutation.isPending}
              className="w-full text-sm font-medium px-4 py-2 rounded-md bg-[#111827] text-white hover:bg-[#1F2937] disabled:opacity-50"
            >
              {statusMutation.isPending ? 'Оновлення...' : 'Розпочати'}
            </button>
          )}
          {task.status === 'IN_PROGRESS' && (
            <div className="flex flex-col gap-2">
              {onSubmitForReview && (
                <button
                  className="w-full rounded px-3 py-1.5 text-sm font-medium text-white bg-[#3B82F6] hover:bg-blue-600 transition-colors"
                  onClick={() => onSubmitForReview(task)}
                >
                  Здати на перевірку
                </button>
              )}
              <button
                onClick={() => statusMutation.mutate('DONE')}
                disabled={statusMutation.isPending}
                className="w-full text-sm font-medium px-4 py-2 rounded-md bg-[#22C55E] text-white hover:bg-green-600 disabled:opacity-50"
              >
                {statusMutation.isPending ? 'Оновлення...' : 'Позначити як виконане'}
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
