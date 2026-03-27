// Pure TypeScript progress / forecast helpers — no NestJS dependencies.

import type { CpmResult } from './cpm.helpers';

export interface ProgressTask {
  id: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED';
  weight: number;
  estimatedHours: number;
  actualHours: number | null;
}

export interface ProgressMetricsResult {
  progress: number;
  velocity: number;
  forecastedEndDate: Date;
  deviationHours: number;
  overdueTaskIds: string[];
}

// ---------------------------------------------------------------------------
// computeProgress
// ---------------------------------------------------------------------------

export function computeProgress(tasks: ProgressTask[]): number {
  if (tasks.length === 0) return 0;

  const totalWeight = tasks.reduce((sum, t) => sum + t.weight, 0);
  const useUniform = totalWeight === 0;
  const uniformWeight = 1 / tasks.length;

  let progress = 0;
  for (const task of tasks) {
    const w = useUniform ? uniformWeight : task.weight;
    if (task.status === 'DONE') {
      progress += w;
    } else if (task.status === 'IN_PROGRESS') {
      progress += 0.5 * w;
    }
  }

  return Math.min(1, Math.max(0, progress));
}

// ---------------------------------------------------------------------------
// computeVelocity
// ---------------------------------------------------------------------------

export function computeVelocity(tasks: ProgressTask[]): number {
  const doneTasks = tasks.filter(
    (t) => t.status === 'DONE' && t.actualHours !== null && t.actualHours > 0,
  );

  if (doneTasks.length === 0) return 1.0;

  const numerator = doneTasks.reduce((sum, t) => sum + (t.actualHours ?? 0), 0);
  const denominator = doneTasks.reduce((sum, t) => sum + t.estimatedHours, 0);

  if (denominator === 0) return 1.0;

  return numerator / denominator;
}

// ---------------------------------------------------------------------------
// computeForecast
// ---------------------------------------------------------------------------

export function computeForecast(
  tasks: ProgressTask[],
  cpmResult: CpmResult,
  velocity: number,
  now: Date,
): Date {
  if (cpmResult.hasCycle) return now;

  const nonDoneIds = tasks
    .filter((t) => t.status !== 'DONE')
    .map((t) => t.id);

  if (nonDoneIds.length === 0) return now;

  let maxEf = 0;
  for (const id of nonDoneIds) {
    const entry = cpmResult.taskResults.get(id);
    if (entry && entry.ef > maxEf) {
      maxEf = entry.ef;
    }
  }

  if (maxEf === 0) return now;

  const safeVelocity = velocity > 0 ? velocity : 1.0;
  const remainingAdjusted = maxEf / safeVelocity;
  return new Date(now.getTime() + remainingAdjusted * 3600 * 1000);
}

// ---------------------------------------------------------------------------
// detectOverdueTasks
// ---------------------------------------------------------------------------

export function detectOverdueTasks(
  tasks: ProgressTask[],
  cpmResult: CpmResult,
  startDate: Date,
  now: Date,
): string[] {
  const overdue: string[] = [];

  for (const task of tasks) {
    if (task.status === 'DONE') continue;

    const entry = cpmResult.taskResults.get(task.id);
    if (!entry) continue;

    const absoluteDeadline = new Date(startDate.getTime() + entry.ef * 3600 * 1000);
    if (absoluteDeadline < now) {
      overdue.push(task.id);
    }
  }

  return overdue;
}

// ---------------------------------------------------------------------------
// computeProgressMetrics
// ---------------------------------------------------------------------------

export function computeProgressMetrics(
  tasks: ProgressTask[],
  cpmResult: CpmResult,
  startDate: Date,
  plannedEndDate: Date,
  now: Date,
): ProgressMetricsResult {
  const progress = computeProgress(tasks);
  const velocity = computeVelocity(tasks);
  const forecastedEndDate = computeForecast(tasks, cpmResult, velocity, now);
  const overdueTaskIds = detectOverdueTasks(tasks, cpmResult, startDate, now);
  const deviationHours =
    (forecastedEndDate.getTime() - plannedEndDate.getTime()) / 3_600_000;

  return { progress, velocity, forecastedEndDate, deviationHours, overdueTaskIds };
}
