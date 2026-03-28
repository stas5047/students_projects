import { useNavigate, Link } from 'react-router-dom';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { useProjectStore } from '@/store/projectStore';
import type { ProjectListItemDto } from '@/api/projects.api';

interface Props {
  project: ProjectListItemDto;
  role: 'STUDENT' | 'TEACHER';
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function ProjectCard({ project, role }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { deleteProject, joinProject } = useProjectStore();

  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(project.id),
    onSuccess: () => {
      toast.success('Проєкт видалено');
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: () => {
      toast.error('Помилка видалення проєкту');
    },
  });

  const joinMutation = useMutation({
    mutationFn: () => joinProject(project.id),
    onSuccess: () => {
      toast.success('Ви успішно приєдналися до проєкту');
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate(`/projects/${project.id}`);
    },
    onError: (err) => {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : 'Помилка приєднання';
      toast.error(msg);
    },
  });

  return (
    <div className="border border-[#E5E7EB] rounded-lg p-6 bg-white flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-[#111827] leading-tight">{project.title}</h3>
        {role === 'TEACHER' && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/projects/${project.id}`)}
              className="p-1.5 rounded hover:bg-gray-100 text-[#4B5563] transition-colors"
              title="Редагувати"
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirm('Видалити проєкт?')) deleteMutation.mutate();
              }}
              disabled={deleteMutation.isPending}
              className="p-1.5 rounded hover:bg-red-50 text-[#EF4444] transition-colors disabled:opacity-50"
              title="Видалити"
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>

      {project.description && (
        <p className="text-sm text-[#4B5563] line-clamp-2">{project.description}</p>
      )}

      <div className="text-xs text-[#4B5563] space-y-0.5">
        <div>Початок: {formatDate(project.startDate)}</div>
        <div>Завершення: {formatDate(project.plannedEndDate)}</div>
      </div>

      {role === 'STUDENT' && (
        <div className="mt-auto pt-2">
          {project.isMember ? (
            <Link
              to={`/projects/${project.id}`}
              className="inline-block text-xs font-medium text-[#22C55E] bg-green-50 border border-green-200 rounded px-3 py-1 hover:bg-green-100 transition-colors"
            >
              Перейти до проєкту →
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => joinMutation.mutate()}
              disabled={joinMutation.isPending}
              className="w-full bg-[#111827] text-white text-sm font-medium py-2 rounded-md hover:bg-[#1F2937] disabled:opacity-50 transition-colors"
            >
              {joinMutation.isPending ? 'Приєднання...' : 'Приєднатися'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
