import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import axios from 'axios';
import { getDependenciesApi } from '@/api/dependencies.api';
import { useDependencyStore } from '@/store/dependencyStore';
import type { TaskDto } from '@/api/tasks.api';

interface Props {
  projectId: string;
  tasks: TaskDto[];
}

export default function DependencyPanel({ projectId, tasks }: Props) {
  const queryClient = useQueryClient();
  const { createDependency, deleteDependency } = useDependencyStore();

  const [fromTaskId, setFromTaskId] = useState('');
  const [toTaskId, setToTaskId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: dependencies = [], isLoading } = useQuery({
    queryKey: ['projects', projectId, 'dependencies'],
    queryFn: () => getDependenciesApi(projectId),
    enabled: !!projectId,
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'dependencies'] });
    void queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'tasks'] });
  };

  const handleCreate = async () => {
    if (!fromTaskId || !toTaskId) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await createDependency(projectId, { fromTaskId, toTaskId });
      setFromTaskId('');
      setToTaskId('');
      invalidate();
    } catch (err) {
      const message =
        axios.isAxiosError(err)
          ? String(err.response?.data?.message ?? 'Помилка додавання залежності')
          : 'Помилка додавання залежності';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDependency(id);
      invalidate();
    } catch {
      // deletion errors are silent — the list will remain unchanged
    }
  };

  const fromOptions = tasks.filter((t) => t.id !== toTaskId);
  const toOptions = tasks.filter((t) => t.id !== fromTaskId);

  return (
    <div className="mt-8 border border-[#E5E7EB] rounded-lg p-5 bg-white">
      <h2 className="text-lg font-semibold text-[#111827] mb-4">Залежності завдань</h2>

      {/* Existing dependencies */}
      {isLoading ? (
        <p className="text-sm text-[#6B7280]">Завантаження...</p>
      ) : dependencies.length === 0 ? (
        <p className="text-sm text-[#6B7280] mb-4">Залежності ще не додані.</p>
      ) : (
        <ul className="space-y-2 mb-5">
          {dependencies.map((dep) => (
            <li
              key={dep.id}
              className="flex items-center justify-between text-sm text-[#111827] bg-[#F9FAFB] border border-[#E5E7EB] rounded-md px-3 py-2"
            >
              <span>
                <span className="font-medium">{dep.fromTaskTitle}</span>
                <span className="text-[#6B7280] mx-2">→</span>
                <span className="font-medium">{dep.toTaskTitle}</span>
              </span>
              <button
                onClick={() => void handleDelete(dep.id)}
                className="p-1 text-[#EF4444] hover:text-red-700 rounded"
                title="Видалити залежність"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Add dependency form */}
      <div className="border-t border-[#E5E7EB] pt-4">
        <p className="text-sm font-medium text-[#111827] mb-3">Додати залежність</p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-[#4B5563]">Від завдання</label>
            <select
              value={fromTaskId}
              onChange={(e) => setFromTaskId(e.target.value)}
              className="border border-[#D1D5DB] rounded-md text-sm px-3 py-2 text-[#111827] focus:outline-none focus:border-[#111827]"
            >
              <option value="">— оберіть —</option>
              {fromOptions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-[#4B5563]">До завдання</label>
            <select
              value={toTaskId}
              onChange={(e) => setToTaskId(e.target.value)}
              className="border border-[#D1D5DB] rounded-md text-sm px-3 py-2 text-[#111827] focus:outline-none focus:border-[#111827]"
            >
              <option value="">— оберіть —</option>
              {toOptions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => void handleCreate()}
            disabled={!fromTaskId || !toTaskId || isSubmitting}
            className="px-4 py-2 text-sm font-medium rounded-md bg-[#111827] text-white hover:bg-[#1F2937] disabled:opacity-50"
          >
            {isSubmitting ? 'Додавання...' : 'Додати'}
          </button>
        </div>

        {submitError && (
          <p className="mt-2 text-xs text-[#EF4444]">{submitError}</p>
        )}
      </div>
    </div>
  );
}
