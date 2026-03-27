export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED';

export interface AnalyticsNodeDto {
  id: string;
  title: string;
  status: TaskStatus;
  weight: number;
  priority: number;
  estimatedHours: number;
  actualHours: number | null;
  es: number;
  ef: number;
  ls: number;
  lf: number;
  float: number;
  isCritical: boolean;
  dependsOn: string[];
}

export interface AnalyticsDto {
  nodes: AnalyticsNodeDto[];
  criticalPath: string[];
  criticalPathDurationHours: number;
  progress: number;
  velocity: number;
  forecastedEndDate: string;
  plannedEndDate: string;
  deviationHours: number;
  overdueTaskIds: string[];
}
