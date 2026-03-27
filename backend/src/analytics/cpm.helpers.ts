// Pure TypeScript CPM (Critical Path Method) helpers — no NestJS dependencies.

export interface CpmNode {
  id: string;
  estimatedHours: number;
}

export interface CpmEdge {
  fromTaskId: string;
  toTaskId: string;
}

export interface CpmInput {
  nodes: CpmNode[];
  edges: CpmEdge[];
}

export interface CpmTaskResult {
  es: number;
  ef: number;
  ls: number;
  lf: number;
  float: number;
  isCritical: boolean;
}

export interface CpmResult {
  taskResults: Map<string, CpmTaskResult>;
  hasCycle: boolean;
  sortedIds: string[];
  criticalPath: string[];
  criticalPathDurationHours: number;
}

// ---------------------------------------------------------------------------
// Kahn's topological sort
// ---------------------------------------------------------------------------

export function kahnTopologicalSort(
  input: CpmInput,
): { sorted: string[]; hasCycle: boolean } {
  const inDegree = new Map<string, number>();
  const adjacency = new Map<string, string[]>();

  for (const node of input.nodes) {
    inDegree.set(node.id, 0);
    adjacency.set(node.id, []);
  }

  for (const edge of input.edges) {
    adjacency.get(edge.fromTaskId)?.push(edge.toTaskId);
    inDegree.set(edge.toTaskId, (inDegree.get(edge.toTaskId) ?? 0) + 1);
  }

  const queue: string[] = [];
  for (const [id, deg] of inDegree) {
    if (deg === 0) queue.push(id);
  }

  const sorted: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    sorted.push(current);
    for (const successor of adjacency.get(current) ?? []) {
      const newDeg = (inDegree.get(successor) ?? 1) - 1;
      inDegree.set(successor, newDeg);
      if (newDeg === 0) queue.push(successor);
    }
  }

  return { sorted, hasCycle: sorted.length !== input.nodes.length };
}

// ---------------------------------------------------------------------------
// Forward pass — computes ES and EF
// ---------------------------------------------------------------------------

export function forwardPass(
  sorted: string[],
  nodeMap: Map<string, CpmNode>,
  edges: CpmEdge[],
): Map<string, { es: number; ef: number }> {
  const predecessorMap = new Map<string, string[]>();
  for (const edge of edges) {
    if (!predecessorMap.has(edge.toTaskId)) predecessorMap.set(edge.toTaskId, []);
    predecessorMap.get(edge.toTaskId)!.push(edge.fromTaskId);
  }

  const result = new Map<string, { es: number; ef: number }>();

  for (const id of sorted) {
    const node = nodeMap.get(id)!;
    const preds = predecessorMap.get(id) ?? [];
    let es = 0;
    if (preds.length > 0) {
      es = Math.max(...preds.map((p) => result.get(p)?.ef ?? 0));
    }
    result.set(id, { es, ef: es + node.estimatedHours });
  }

  return result;
}

// ---------------------------------------------------------------------------
// Backward pass — computes LS and LF
// ---------------------------------------------------------------------------

export function backwardPass(
  sorted: string[],
  nodeMap: Map<string, CpmNode>,
  edges: CpmEdge[],
  forwardMap: Map<string, { es: number; ef: number }>,
): Map<string, { ls: number; lf: number }> {
  const successorMap = new Map<string, string[]>();
  for (const edge of edges) {
    if (!successorMap.has(edge.fromTaskId)) successorMap.set(edge.fromTaskId, []);
    successorMap.get(edge.fromTaskId)!.push(edge.toTaskId);
  }

  const result = new Map<string, { ls: number; lf: number }>();

  for (const id of [...sorted].reverse()) {
    const node = nodeMap.get(id)!;
    const succs = successorMap.get(id) ?? [];
    let lf: number;
    if (succs.length === 0) {
      lf = forwardMap.get(id)!.ef;
    } else {
      lf = Math.min(...succs.map((s) => result.get(s)?.ls ?? Infinity));
    }
    result.set(id, { lf, ls: lf - node.estimatedHours });
  }

  return result;
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

export function computeCpm(input: CpmInput): CpmResult {
  const { sorted, hasCycle } = kahnTopologicalSort(input);

  if (hasCycle) {
    return {
      taskResults: new Map(),
      hasCycle: true,
      sortedIds: [],
      criticalPath: [],
      criticalPathDurationHours: 0,
    };
  }

  const nodeMap = new Map<string, CpmNode>(input.nodes.map((n) => [n.id, n]));
  const forwardMap = forwardPass(sorted, nodeMap, input.edges);
  const backwardMap = backwardPass(sorted, nodeMap, input.edges, forwardMap);

  const taskResults = new Map<string, CpmTaskResult>();
  for (const id of sorted) {
    const fwd = forwardMap.get(id)!;
    const bwd = backwardMap.get(id)!;
    const float = bwd.ls - fwd.es;
    taskResults.set(id, {
      es: fwd.es,
      ef: fwd.ef,
      ls: bwd.ls,
      lf: bwd.lf,
      float,
      isCritical: float === 0,
    });
  }

  const criticalPath = sorted.filter((id) => taskResults.get(id)!.isCritical);

  const criticalPathDurationHours =
    criticalPath.length > 0
      ? Math.max(...criticalPath.map((id) => taskResults.get(id)!.ef))
      : 0;

  return {
    taskResults,
    hasCycle: false,
    sortedIds: sorted,
    criticalPath,
    criticalPathDurationHours,
  };
}
