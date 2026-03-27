import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { getTasksApi, type TaskDto } from '@/api/tasks.api';
import { getProjectApi } from '@/api/projects.api';
import TaskCard from '@/components/tasks/TaskCard';
import TaskModal from '@/components/tasks/TaskModal';
import DependencyPanel from '@/components/tasks/DependencyPanel';
import SubmitTaskModal from '@/components/grading/SubmitTaskModal';

export default function TasksPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const [modalTask, setModalTask] = useState<TaskDto | null | undefined>(undefined);
  const [submittingTask, setSubmittingTask] = useState<TaskDto | undefined>(undefined);
  // undefined = modal closed, null = create mode, TaskDto = edit mode

  const { data: project } = useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => getProjectApi(projectId!),
    enabled: !!projectId,
  });

  const {
    data: tasks,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['projects', projectId, 'tasks'],
    queryFn: () => getTasksApi(projectId!),
    enabled: !!projectId,
  });

  const role = user?.role as 'STUDENT' | 'TEACHER' | undefined;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="mb-4 text-sm text-[#4B5563]">
        <Link to="/projects" className="hover:text-[#111827]">Проєкти</Link>
        <span className="mx-2">/</span>
        <Link to={`/projects/${projectId}`} className="hover:text-[#111827]">
          {project?.title ?? '...'}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[#111827]">Завдання</span>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">Завдання проєкту</h1>
        {role === 'TEACHER' && (
          <div className="flex items-center gap-3">
            <Link
              to={`/projects/${projectId}/submissions`}
              className="rounded px-4 py-2 text-sm font-medium text-[#111827] border border-[#D1D5DB] hover:bg-[#F9FAFB] transition-colors"
            >
              Здані роботи
            </Link>
            <button
              onClick={() => setModalTask(null)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-[#111827] text-white hover:bg-[#1F2937]"
            >
              <Plus size={16} />
              Додати завдання
            </button>
          </div>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="border border-[#E5E7EB] rounded-lg p-4 bg-white animate-pulse">
              <div className="h-4 bg-[#F3F4F6] rounded w-3/4 mb-3" />
              <div className="h-3 bg-[#F3F4F6] rounded w-1/2 mb-2" />
              <div className="h-3 bg-[#F3F4F6] rounded w-2/3" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <p className="text-sm text-[#EF4444]">Не вдалося завантажити завдання.</p>
      )}

      {/* Empty state */}
      {!isLoading && !isError && tasks?.length === 0 && (
        <div className="text-center py-16">
          <p className="text-[#4B5563] mb-2">Завдань ще немає.</p>
          {role === 'TEACHER' && (
            <p className="text-sm text-[#6B7280]">
              Натисніть «Додати завдання», щоб створити перше.
            </p>
          )}
        </div>
      )}

      {/* Task grid */}
      {!isLoading && tasks && tasks.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              role={role ?? 'STUDENT'}
              onEdit={(t) => setModalTask(t)}
              onSubmitForReview={setSubmittingTask}
            />
          ))}
        </div>
      )}

      {/* Dependency management (Teacher only) */}
      {role === 'TEACHER' && projectId && tasks && (
        <DependencyPanel projectId={projectId} tasks={tasks} />
      )}

      {/* Submit for review modal */}
      {submittingTask !== undefined && projectId && (
        <SubmitTaskModal
          task={submittingTask}
          projectId={projectId}
          onClose={() => setSubmittingTask(undefined)}
        />
      )}

      {/* Modal */}
      {modalTask !== undefined && projectId && (
        <TaskModal
          key={modalTask?.id ?? 'create'}
          projectId={projectId}
          task={modalTask ?? undefined}
          onClose={() => setModalTask(undefined)}
        />
      )}
    </div>
  );
}
