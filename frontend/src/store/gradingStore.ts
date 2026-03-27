import { create } from 'zustand';
import {
  submitTaskApi,
  gradeSubmissionApi,
  getProjectSubmissionsApi,
  getMyGradesApi,
} from '@/api/grading.api';
import type { TaskSubmissionDto, GradeDto } from '@/types/grading';

interface GradingState {
  submitTask: (
    taskId: string,
    data: { actualHours: number; comment?: string },
  ) => Promise<TaskSubmissionDto>;
  gradeSubmission: (
    submissionId: string,
    data: { score: number; comment?: string },
  ) => Promise<GradeDto>;
  getProjectSubmissions: (projectId: string) => Promise<TaskSubmissionDto[]>;
  getMyGrades: () => Promise<GradeDto[]>;
}

export const useGradingStore = create<GradingState>(() => ({
  submitTask: (taskId, data) => submitTaskApi(taskId, data),
  gradeSubmission: (submissionId, data) => gradeSubmissionApi(submissionId, data),
  getProjectSubmissions: (projectId) => getProjectSubmissionsApi(projectId),
  getMyGrades: () => getMyGradesApi(),
}));
