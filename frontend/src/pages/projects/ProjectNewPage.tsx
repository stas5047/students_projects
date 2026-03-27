import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useProjectStore } from '@/store/projectStore';
import ProjectForm from '@/components/projects/ProjectForm';
import type { CreateProjectInput } from '@students-projects/shared';

export default function ProjectNewPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const createProject = useProjectStore((s) => s.createProject);

  const mutation = useMutation({
    mutationFn: (data: CreateProjectInput) => createProject(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
    },
  });

  const handleSubmit = async (data: CreateProjectInput) => {
    await mutation.mutateAsync(data);
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-[#111827] mb-6">Новий проєкт</h1>

      {mutation.isError && (
        <div className="mb-4 text-sm text-[#EF4444] bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {axios.isAxiosError(mutation.error) && mutation.error.response?.data?.message
            ? String(mutation.error.response.data.message)
            : 'Помилка створення проєкту'}
        </div>
      )}

      <div className="bg-white border border-[#E5E7EB] rounded-lg p-6">
        <ProjectForm
          onSubmit={handleSubmit}
          isSubmitting={mutation.isPending}
          submitLabel="Створити проєкт"
        />
      </div>
    </div>
  );
}
