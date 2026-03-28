import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { getProjectsApi } from '@/api/projects.api';
import { useAuthStore } from '@/store/authStore';
import ProjectCard from '@/components/projects/ProjectCard';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const { data: projects, isLoading, isError } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjectsApi,
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border border-[#E5E7EB] rounded-lg p-6 animate-pulse">
              <div className="h-5 bg-gray-200 rounded mb-3 w-3/4" />
              <div className="h-3 bg-gray-100 rounded mb-1 w-full" />
              <div className="h-3 bg-gray-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-8">
        <p className="text-sm text-[#EF4444]">Помилка завантаження проєктів. Спробуйте ще раз.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#111827]">Проєкти</h1>
        {user?.role === 'TEACHER' && (
          <button
            type="button"
            onClick={() => navigate('/projects/new')}
            className="flex items-center gap-2 bg-[#111827] text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-[#1F2937] transition-colors"
          >
            <Plus size={16} />
            Створити проєкт
          </button>
        )}
      </div>

      {(() => {
        const displayedProjects =
          user?.role === 'STUDENT' && projects?.some((p) => p.isMember)
            ? projects.filter((p) => p.isMember)
            : projects;

        return displayedProjects && displayedProjects.length === 0 ? (
          <div className="text-center py-16 text-[#4B5563]">
            <p className="text-base font-medium mb-1">
              {user?.role === 'TEACHER' ? 'У вас ще немає проєктів' : 'Доступних проєктів ще немає'}
            </p>
            {user?.role === 'TEACHER' && (
              <p className="text-sm">Натисніть «Створити проєкт», щоб розпочати</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedProjects?.map((project) => (
              <ProjectCard key={project.id} project={project} role={user?.role ?? 'STUDENT'} />
            ))}
          </div>
        );
      })()}
    </div>
  );
}
