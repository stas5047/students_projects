import { computeCpm, CpmInput } from './cpm.helpers';

describe('computeCpm', () => {
  // =========================================================================
  // 1. Single isolated node
  // =========================================================================
  it('single isolated node: correct ES/EF/LS/LF, float=0, isCritical=true', () => {
    const input: CpmInput = {
      nodes: [{ id: 'A', estimatedHours: 5 }],
      edges: [],
    };

    const result = computeCpm(input);

    expect(result.hasCycle).toBe(false);
    expect(result.criticalPath).toEqual(['A']);
    expect(result.criticalPathDurationHours).toBe(5);

    const a = result.taskResults.get('A')!;
    expect(a.es).toBe(0);
    expect(a.ef).toBe(5);
    expect(a.ls).toBe(0);
    expect(a.lf).toBe(5);
    expect(a.float).toBe(0);
    expect(a.isCritical).toBe(true);
  });

  // =========================================================================
  // 2. Linear chain A(3h) → B(4h) → C(2h)
  // =========================================================================
  it('linear chain A→B→C: all nodes on critical path, duration=9', () => {
    const input: CpmInput = {
      nodes: [
        { id: 'A', estimatedHours: 3 },
        { id: 'B', estimatedHours: 4 },
        { id: 'C', estimatedHours: 2 },
      ],
      edges: [
        { fromTaskId: 'A', toTaskId: 'B' },
        { fromTaskId: 'B', toTaskId: 'C' },
      ],
    };

    const result = computeCpm(input);

    expect(result.hasCycle).toBe(false);
    expect(result.criticalPathDurationHours).toBe(9);
    expect(result.criticalPath).toEqual(['A', 'B', 'C']);

    const a = result.taskResults.get('A')!;
    expect(a.es).toBe(0);
    expect(a.ef).toBe(3);
    expect(a.ls).toBe(0);
    expect(a.lf).toBe(3);
    expect(a.float).toBe(0);
    expect(a.isCritical).toBe(true);

    const b = result.taskResults.get('B')!;
    expect(b.es).toBe(3);
    expect(b.ef).toBe(7);
    expect(b.ls).toBe(3);
    expect(b.lf).toBe(7);
    expect(b.float).toBe(0);
    expect(b.isCritical).toBe(true);

    const c = result.taskResults.get('C')!;
    expect(c.es).toBe(7);
    expect(c.ef).toBe(9);
    expect(c.ls).toBe(7);
    expect(c.lf).toBe(9);
    expect(c.float).toBe(0);
    expect(c.isCritical).toBe(true);
  });

  // =========================================================================
  // 3. Diamond: A(2h)→B(3h), A→C(1h), B→D(2h), C→D
  // =========================================================================
  it('diamond: critical path is A→B→D, C has float=2', () => {
    const input: CpmInput = {
      nodes: [
        { id: 'A', estimatedHours: 2 },
        { id: 'B', estimatedHours: 3 },
        { id: 'C', estimatedHours: 1 },
        { id: 'D', estimatedHours: 2 },
      ],
      edges: [
        { fromTaskId: 'A', toTaskId: 'B' },
        { fromTaskId: 'A', toTaskId: 'C' },
        { fromTaskId: 'B', toTaskId: 'D' },
        { fromTaskId: 'C', toTaskId: 'D' },
      ],
    };

    const result = computeCpm(input);

    expect(result.hasCycle).toBe(false);
    expect(result.criticalPath).toEqual(['A', 'B', 'D']);
    expect(result.criticalPathDurationHours).toBe(7);

    const a = result.taskResults.get('A')!;
    expect(a.es).toBe(0);
    expect(a.ef).toBe(2);
    expect(a.ls).toBe(0);
    expect(a.lf).toBe(2);
    expect(a.float).toBe(0);
    expect(a.isCritical).toBe(true);

    const b = result.taskResults.get('B')!;
    expect(b.es).toBe(2);
    expect(b.ef).toBe(5);
    expect(b.ls).toBe(2);
    expect(b.lf).toBe(5);
    expect(b.float).toBe(0);
    expect(b.isCritical).toBe(true);

    const c = result.taskResults.get('C')!;
    expect(c.es).toBe(2);
    expect(c.ef).toBe(3);
    expect(c.ls).toBe(4);
    expect(c.lf).toBe(5);
    expect(c.float).toBe(2);
    expect(c.isCritical).toBe(false);

    const d = result.taskResults.get('D')!;
    expect(d.es).toBe(5);
    expect(d.ef).toBe(7);
    expect(d.ls).toBe(5);
    expect(d.lf).toBe(7);
    expect(d.float).toBe(0);
    expect(d.isCritical).toBe(true);
  });

  // =========================================================================
  // 4. Cycle detection: A→B→C→A
  // =========================================================================
  it('cycle: hasCycle=true, taskResults is empty Map', () => {
    const input: CpmInput = {
      nodes: [
        { id: 'A', estimatedHours: 1 },
        { id: 'B', estimatedHours: 1 },
        { id: 'C', estimatedHours: 1 },
      ],
      edges: [
        { fromTaskId: 'A', toTaskId: 'B' },
        { fromTaskId: 'B', toTaskId: 'C' },
        { fromTaskId: 'C', toTaskId: 'A' },
      ],
    };

    const result = computeCpm(input);

    expect(result.hasCycle).toBe(true);
    expect(result.taskResults.size).toBe(0);
    expect(result.criticalPath).toEqual([]);
    expect(result.criticalPathDurationHours).toBe(0);
  });
});
