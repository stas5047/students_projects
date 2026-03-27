import type { AnalyticsNodeDto } from '@/types/analytics';

interface LayoutNode {
  id: string;
  x: number;
  y: number;
}

const H_SPACING = 220;
const V_SPACING = 110;

export function computeDagLayout(nodes: AnalyticsNodeDto[]): LayoutNode[] {
  if (nodes.length === 0) return [];

  // 1. Build successor map and predecessor counts
  const successors = new Map<string, string[]>();
  const predecessorCount = new Map<string, number>();

  for (const node of nodes) {
    if (!successors.has(node.id)) successors.set(node.id, []);
    predecessorCount.set(node.id, (predecessorCount.get(node.id) ?? 0) + node.dependsOn.length);
    for (const predId of node.dependsOn) {
      const succs = successors.get(predId) ?? [];
      succs.push(node.id);
      successors.set(predId, succs);
    }
  }

  // 2. BFS layer assignment from source nodes
  const layer = new Map<string, number>();
  const queue: string[] = [];
  const inDegree = new Map<string, number>(predecessorCount);

  for (const node of nodes) {
    if ((inDegree.get(node.id) ?? 0) === 0) {
      queue.push(node.id);
      layer.set(node.id, 0);
    }
  }

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentLayer = layer.get(current) ?? 0;
    for (const succ of successors.get(current) ?? []) {
      const newLayer = currentLayer + 1;
      if ((layer.get(succ) ?? -1) < newLayer) {
        layer.set(succ, newLayer);
      }
      const newInDegree = (inDegree.get(succ) ?? 1) - 1;
      inDegree.set(succ, newInDegree);
      if (newInDegree === 0) queue.push(succ);
    }
  }

  // 3. Group nodes by layer, sort within layer by priority desc
  const byLayer = new Map<number, AnalyticsNodeDto[]>();
  for (const node of nodes) {
    const l = layer.get(node.id) ?? 0;
    const arr = byLayer.get(l) ?? [];
    arr.push(node);
    byLayer.set(l, arr);
  }
  for (const arr of byLayer.values()) {
    arr.sort((a, b) => b.priority - a.priority);
  }

  // 4. Compute positions
  const result: LayoutNode[] = [];
  for (const [l, layerNodes] of byLayer.entries()) {
    layerNodes.forEach((node, i) => {
      result.push({ id: node.id, x: l * H_SPACING, y: i * V_SPACING });
    });
  }
  return result;
}
