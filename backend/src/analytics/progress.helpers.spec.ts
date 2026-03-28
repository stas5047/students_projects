import {
  computeProgress,
  computeVelocity,
  computeForecast,
  detectOverdueTasks,
  ProgressTask,
} from './progress.helpers';
import type { CpmResult, CpmTaskResult } from './cpm.helpers';

// ---------------------------------------------------------------------------
// Helper: build a minimal CpmResult from a { id → ef } map
// ---------------------------------------------------------------------------

function makeCpmResult(efMap: Record<string, number>): CpmResult {
  const taskResults = new Map<string, CpmTaskResult>();
  for (const [id, ef] of Object.entries(efMap)) {
    taskResults.set(id, { es: 0, ef, ls: 0, lf: ef, float: 0, isCritical: true });
  }
  return {
    taskResults,
    hasCycle: false,
    sortedIds: Object.keys(efMap),
    criticalPath: Object.keys(efMap),
    criticalPathDurationHours: Math.max(0, ...Object.values(efMap)),
  };
}

// ---------------------------------------------------------------------------
// computeProgress
// ---------------------------------------------------------------------------

describe('computeProgress', () => {
  it('all DONE tasks with weights summing to 1 → progress = 1.0', () => {
    const tasks: ProgressTask[] = [
      { id: 'A', status: 'DONE', weight: 0.4, estimatedHours: 2, actualHours: 2 },
      { id: 'B', status: 'DONE', weight: 0.6, estimatedHours: 3, actualHours: 3 },
    ];
    expect(computeProgress(tasks)).toBeCloseTo(1.0, 9);
  });

  it('no DONE tasks → progress = 0', () => {
    const tasks: ProgressTask[] = [
      { id: 'A', status: 'TODO', weight: 0.5, estimatedHours: 2, actualHours: null },
      { id: 'B', status: 'TODO', weight: 0.5, estimatedHours: 2, actualHours: null },
    ];
    expect(computeProgress(tasks)).toBe(0);
  });

  it('1 DONE (0.6) + 1 IN_PROGRESS (0.4) → progress = 0.8', () => {
    const tasks: ProgressTask[] = [
      { id: 'A', status: 'DONE', weight: 0.6, estimatedHours: 2, actualHours: 2 },
      { id: 'B', status: 'IN_PROGRESS', weight: 0.4, estimatedHours: 3, actualHours: null },
    ];
    expect(computeProgress(tasks)).toBeCloseTo(0.8, 9);
  });

  it('all weights zero (3 tasks): 1 DONE → uniform weight → progress ≈ 0.333', () => {
    const tasks: ProgressTask[] = [
      { id: 'A', status: 'DONE', weight: 0, estimatedHours: 2, actualHours: 2 },
      { id: 'B', status: 'TODO', weight: 0, estimatedHours: 2, actualHours: null },
      { id: 'C', status: 'TODO', weight: 0, estimatedHours: 2, actualHours: null },
    ];
    expect(computeProgress(tasks)).toBeCloseTo(1 / 3, 5);
  });
});

// ---------------------------------------------------------------------------
// computeVelocity
// ---------------------------------------------------------------------------

describe('computeVelocity', () => {
  it('no DONE tasks → velocity = 1.0', () => {
    const tasks: ProgressTask[] = [
      { id: 'A', status: 'TODO', weight: 1, estimatedHours: 4, actualHours: null },
    ];
    expect(computeVelocity(tasks)).toBe(1.0);
  });

  it('actual > estimated: velocity = 6/4 = 1.5', () => {
    const tasks: ProgressTask[] = [
      { id: 'A', status: 'DONE', weight: 1, estimatedHours: 4, actualHours: 6 },
    ];
    expect(computeVelocity(tasks)).toBeCloseTo(1.5, 9);
  });

  it('actual < estimated: velocity = 2/4 = 0.5', () => {
    const tasks: ProgressTask[] = [
      { id: 'A', status: 'DONE', weight: 1, estimatedHours: 4, actualHours: 2 },
    ];
    expect(computeVelocity(tasks)).toBeCloseTo(0.5, 9);
  });
});

// ---------------------------------------------------------------------------
// detectOverdueTasks
// ---------------------------------------------------------------------------

describe('detectOverdueTasks', () => {
  it('plannedEndDate in the past → all non-DONE tasks returned', () => {
    const now = new Date();
    const plannedEndDate = new Date(now.getTime() - 24 * 3600 * 1000); // yesterday
    const tasks: ProgressTask[] = [
      { id: 'task1', status: 'IN_PROGRESS', weight: 0.5, estimatedHours: 4, actualHours: null },
      { id: 'task2', status: 'BLOCKED', weight: 0.5, estimatedHours: 4, actualHours: null },
    ];

    const result = detectOverdueTasks(tasks, plannedEndDate, now);
    expect(result).toContain('task1');
    expect(result).toContain('task2');
  });

  it('plannedEndDate in the future → empty array (no overdue tasks)', () => {
    const now = new Date();
    const plannedEndDate = new Date(now.getTime() + 30 * 24 * 3600 * 1000); // 30 days ahead
    const tasks: ProgressTask[] = [
      { id: 'task1', status: 'IN_PROGRESS', weight: 1, estimatedHours: 4, actualHours: null },
    ];

    const result = detectOverdueTasks(tasks, plannedEndDate, now);
    expect(result).toHaveLength(0);
  });

  it('DONE tasks never returned even when plannedEndDate is in the past', () => {
    const now = new Date();
    const plannedEndDate = new Date(now.getTime() - 24 * 3600 * 1000); // yesterday
    const tasks: ProgressTask[] = [
      { id: 'task1', status: 'DONE', weight: 1, estimatedHours: 4, actualHours: 4 },
    ];

    const result = detectOverdueTasks(tasks, plannedEndDate, now);
    expect(result).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// computeForecast
// ---------------------------------------------------------------------------

describe('computeForecast', () => {
  it('velocity=0.5 produces forecast 2x further than velocity=1.0 for same remaining EF', () => {
    const now = new Date(0); // epoch for determinism
    const cpm = makeCpmResult({ task1: 10 });
    const tasks: ProgressTask[] = [
      { id: 'task1', status: 'IN_PROGRESS', weight: 1, estimatedHours: 10, actualHours: null },
    ];

    const forecast1 = computeForecast(tasks, cpm, 1.0, now);
    const forecast05 = computeForecast(tasks, cpm, 0.5, now);

    const diff1 = forecast1.getTime() - now.getTime();
    const diff05 = forecast05.getTime() - now.getTime();

    expect(diff05).toBeCloseTo(diff1 * 2, 0);
  });
});
