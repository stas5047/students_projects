import apiClient from '@/api/axios';
import type { CreateProjectInput, UpdateProjectInput } from '@students-projects/shared';

export interface ProjectDto {
  id: string;
  title: string;
  description?: string | null;
  startDate: string;
  plannedEndDate: string;
  createdById: string;
  createdAt: string;
}

export interface ProjectListItemDto extends ProjectDto {
  isMember: boolean;
}

export interface MemberDto {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  joinedAt: string;
}

export interface JoinResponse {
  membershipId: string;
  joinedAt: string;
}

export async function getProjectsApi(): Promise<ProjectListItemDto[]> {
  const response = await apiClient.get<ProjectListItemDto[]>('/projects');
  return response.data;
}

export async function getProjectApi(id: string): Promise<ProjectDto> {
  const response = await apiClient.get<ProjectDto>(`/projects/${id}`);
  return response.data;
}

export async function createProjectApi(data: CreateProjectInput): Promise<ProjectDto> {
  const response = await apiClient.post<ProjectDto>('/projects', data);
  return response.data;
}

export async function updateProjectApi(id: string, data: UpdateProjectInput): Promise<ProjectDto> {
  const response = await apiClient.patch<ProjectDto>(`/projects/${id}`, data);
  return response.data;
}

export async function deleteProjectApi(id: string): Promise<void> {
  await apiClient.delete(`/projects/${id}`);
}

export async function joinProjectApi(id: string): Promise<JoinResponse> {
  const response = await apiClient.post<JoinResponse>(`/projects/${id}/join`);
  return response.data;
}

export async function getMembersApi(id: string): Promise<MemberDto[]> {
  const response = await apiClient.get<MemberDto[]>(`/projects/${id}/members`);
  return response.data;
}
