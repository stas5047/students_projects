import apiClient from '@/api/axios';
import type { TaskSubmissionDto, GradeDto } from '@/types/grading';

export const submitTaskApi = (
  taskId: string,
  data: { actualHours: number; comment?: string },
): Promise<TaskSubmissionDto> =>
  apiClient.post<TaskSubmissionDto>(`/tasks/${taskId}/submit`, data).then((r) => r.data);

export const getProjectSubmissionsApi = (projectId: string): Promise<TaskSubmissionDto[]> =>
  apiClient.get<TaskSubmissionDto[]>(`/projects/${projectId}/submissions`).then((r) => r.data);

export const gradeSubmissionApi = (
  submissionId: string,
  data: { score: number; comment?: string },
): Promise<GradeDto> =>
  apiClient.post<GradeDto>(`/submissions/${submissionId}/grade`, data).then((r) => r.data);

export const getMyGradesApi = (): Promise<GradeDto[]> =>
  apiClient.get<GradeDto[]>('/users/me/grades').then((r) => r.data);
