import apiClient from '@/api/axios';
import type { CreateDependencyInput } from '@students-projects/shared';

export interface DependencyDto {
  id: string;
  fromTaskId: string;
  fromTaskTitle: string;
  toTaskId: string;
  toTaskTitle: string;
}

export async function getDependenciesApi(projectId: string): Promise<DependencyDto[]> {
  const response = await apiClient.get<DependencyDto[]>(`/projects/${projectId}/dependencies`);
  return response.data;
}

export async function createDependencyApi(
  projectId: string,
  data: CreateDependencyInput,
): Promise<DependencyDto> {
  const response = await apiClient.post<DependencyDto>(
    `/projects/${projectId}/dependencies`,
    data,
  );
  return response.data;
}

export async function deleteDependencyApi(id: string): Promise<void> {
  await apiClient.delete(`/dependencies/${id}`);
}
