import { create } from 'zustand';
import { getAnalyticsApi } from '@/api/analytics.api';
import type { AnalyticsDto } from '@/types/analytics';

interface AnalyticsState {
  fetchAnalytics: (projectId: string) => Promise<AnalyticsDto>;
}

export const useAnalyticsStore = create<AnalyticsState>(() => ({
  fetchAnalytics: (projectId) => getAnalyticsApi(projectId),
}));
