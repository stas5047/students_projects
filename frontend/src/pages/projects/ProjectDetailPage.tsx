import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'sonner';
import { getProjectApi, getMembersApi } from '@/api/projects.api';
import { useAuthStore } from '@/store/authStore';
import { useProjectStore } from '@/store/projectStore';
import ProjectForm from '@/components/projects/ProjectForm';
import MembersTable from '@/components/projects/MembersTable';
import type { CreateProjectInput } from '@students-projects/shared';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const { updateProject, deleteProject } = useProjectStore();
  const [isEditing, setIsEditing] = useState(false);

  const { data: project, isLoading } = useQuery({
    queryKey: ['projects', id],
    queryFn: () => getProjectApi(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (project && user?.role === 'TEACHER' && project.createdById !== user.id) {
      navigate('/projects', { replace: true });
    }
  }, [project, user, navigate]);

  const { data: members } = useQuery({
    queryKey: ['projects', id, 'members'],
    queryFn: () => getMembersApi(id!),
    enabled: !!id && user?.role === 'TEACHER',
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateProjectInput) => updateProject(id!, data),
    onSuccess: () => {
      toast.success('Проєкт оновлено');
      void queryClient.invalidateQueries({ queryKey: ['projects', id] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsEditing(false);
    },
    onError: (err) => {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : 'Помилка оновлення';
      toast.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(id!),
    onSuccess: () => {
      toast.success('Проєкт видалено');
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
    },
    onError: () => {
      toast.error('Помилка видалення проєкту');
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/2" />
          <div className="h-4 bg-gray-100 rounded w-full" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <p className="text-sm text-[#EF4444]">Проєкт не знайдено</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center gap-2 text-sm text-[#4B5563]">
        <Link to="/projects" className="hover:text-[#111827] transition-colors">
          Проєкти
        </Link>
        <span>/</span>
        <span className="text-[#111827] font-medium">{project.title}</span>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-lg p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-2xl font-bold text-[#111827]">{project.title}</h1>
          {user?.role === 'TEACHER' && (
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="text-sm font-medium px-4 py-2 border border-[#D1D5DB] rounded-md hover:bg-gray-50 transition-colors"
              >
                {isEditing ? 'Скасувати' : 'Редагувати'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Видалити проєкт? Всі пов'язані дані будуть видалені.`)) {
                    deleteMutation.mutate();
                  }
                }}
                disabled={deleteMutation.isPending}
                className="text-sm font-medium px-4 py-2 bg-[#EF4444] text-white rounded-md hover:bg-red-600 disabled:opacity-50 transition-colors"
              >
                Видалити
              </button>
            </div>
          )}
        </div>

        {project.description && (
          <p className="text-sm text-[#4B5563] mb-4">{project.description}</p>
        )}

        <div className="flex gap-6 text-sm text-[#4B5563]">
          <span>Початок: <span className="text-[#111827]">{formatDate(project.startDate)}</span></span>
          <span>Завершення: <span className="text-[#111827]">{formatDate(project.plannedEndDate)}</span></span>
        </div>

        {isEditing && (
          <div className="mt-6 pt-6 border-t border-[#E5E7EB]">
            <h2 className="text-lg font-semibold text-[#111827] mb-4">Редагувати проєкт</h2>
            <ProjectForm
              defaultValues={{ ...project, description: project.description ?? undefined }}
              onSubmit={async (data) => { await updateMutation.mutateAsync(data); }}
              isSubmitting={updateMutation.isPending}
              submitLabel="Зберегти зміни"
            />
          </div>
        )}
      </div>

      {user?.role === 'TEACHER' && members && (
        <div className="bg-white border border-[#E5E7EB] rounded-lg p-6">
          <h2 className="text-lg font-semibold text-[#111827] mb-4">
            Учасники ({members.length})
          </h2>
          <MembersTable members={members} />
        </div>
      )}

      {user?.role === 'TEACHER' && (
        <div className="bg-white border border-[#E5E7EB] rounded-lg p-6 flex flex-wrap gap-3">
          <Link
            to={`/projects/${id}/tasks`}
            className="inline-block bg-[#111827] text-white text-sm font-medium px-6 py-2.5 rounded-md hover:bg-[#1F2937] transition-colors"
          >
            Керувати завданнями
          </Link>
          <Link
            to={`/projects/${id}/analytics`}
            className="inline-block border border-[#D1D5DB] text-[#111827] text-sm font-medium px-6 py-2.5 rounded-md hover:bg-[#F9FAFB] transition-colors"
          >
            Аналітика
          </Link>
        </div>
      )}

      {user?.role === 'STUDENT' && (
        <div className="bg-white border border-[#E5E7EB] rounded-lg p-6 flex flex-wrap gap-3">
          <Link
            to={`/projects/${id}/tasks`}
            className="inline-block bg-[#111827] text-white text-sm font-medium px-6 py-2.5 rounded-md hover:bg-[#1F2937] transition-colors"
          >
            Перейти до завдань
          </Link>
          <Link
            to={`/projects/${id}/analytics`}
            className="inline-block border border-[#D1D5DB] text-[#111827] text-sm font-medium px-6 py-2.5 rounded-md hover:bg-[#F9FAFB] transition-colors"
          >
            Аналітика
          </Link>
        </div>
      )}
    </div>
  );
}
