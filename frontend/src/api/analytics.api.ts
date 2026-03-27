import apiClient from '@/api/axios';
import type { AnalyticsDto } from '@/types/analytics';

export async function getAnalyticsApi(projectId: string): Promise<AnalyticsDto> {
  const response = await apiClient.get<AnalyticsDto>(`/projects/${projectId}/analytics`);
  return response.data;
}
