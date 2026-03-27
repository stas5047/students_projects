import apiClient from '@/api/axios';
import type { CreateTaskInput, UpdateTaskInput, UpdateTaskStatusInput } from '@students-projects/shared';

export interface TaskDto {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED';
  weight: number;
  priority: number;
  estimatedHours: number;
  actualHours: number | null;
  createdAt: string;
  updatedAt: string;
  blockedBy: string[];
}

export async function getTasksApi(projectId: string): Promise<TaskDto[]> {
  const response = await apiClient.get<TaskDto[]>(`/projects/${projectId}/tasks`);
  return response.data;
}

export async function createTaskApi(projectId: string, data: CreateTaskInput): Promise<TaskDto> {
  const response = await apiClient.post<TaskDto>(`/projects/${projectId}/tasks`, data);
  return response.data;
}

export async function updateTaskApi(id: string, data: UpdateTaskInput): Promise<TaskDto> {
  const response = await apiClient.patch<TaskDto>(`/tasks/${id}`, data);
  return response.data;
}

export async function deleteTaskApi(id: string): Promise<void> {
  await apiClient.delete(`/tasks/${id}`);
}

export async function updateTaskStatusApi(id: string, data: UpdateTaskStatusInput): Promise<TaskDto> {
  const response = await apiClient.patch<TaskDto>(`/tasks/${id}/status`, data);
  return response.data;
}
