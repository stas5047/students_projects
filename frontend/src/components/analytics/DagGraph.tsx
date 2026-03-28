import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { AnalyticsNodeDto } from '@/types/analytics';
import DagNode, { type DagNodeType } from '@/components/analytics/DagNode';
import { computeDagLayout } from '@/utils/dag-layout';

interface DagGraphProps {
  nodes: AnalyticsNodeDto[];
  criticalPath: string[];
}

// nodeTypes must be defined outside the component for stable reference
const nodeTypes = { dagNode: DagNode };

export default function DagGraph({ nodes, criticalPath }: DagGraphProps) {
  const criticalSet = useMemo(() => new Set(criticalPath), [criticalPath]);

  const positions = useMemo(() => {
    if (nodes.length === 0) return new Map<string, { x: number; y: number }>();
    const layout = computeDagLayout(nodes);
    const map = new Map<string, { x: number; y: number }>();
    for (const item of layout) {
      map.set(item.id, { x: item.x, y: item.y });
    }
    return map;
  }, [nodes]);

  const rfNodes = useMemo<Node[]>(() => {
    return nodes.map((node) => {
      const pos = positions.get(node.id) ?? { x: 0, y: 0 };
      const typedNode: DagNodeType = {
        id: node.id,
        type: 'dagNode',
        position: pos,
        data: { node, isCritical: criticalSet.has(node.id) },
      };
      return typedNode as unknown as Node;
    });
  }, [nodes, positions, criticalSet]);

  const rfEdges = useMemo<Edge[]>(() => {
    const edges: Edge[] = [];
    for (const node of nodes) {
      for (const predId of node.dependsOn) {
        const isCriticalEdge = criticalSet.has(predId) && criticalSet.has(node.id);
        edges.push({
          id: `e-${predId}-${node.id}`,
          source: predId,
          target: node.id,
          type: 'smoothstep',
          markerEnd: { type: MarkerType.ArrowClosed },
          style: {
            stroke: isCriticalEdge ? '#F59E0B' : '#9CA3AF',
            strokeWidth: isCriticalEdge ? 2 : 1,
          },
          animated: false,
        });
      }
    }
    return edges;
  }, [nodes, criticalSet]);

  if (nodes.length === 0) {
    return (
      <div className="flex items-center justify-center h-32">
        <p className="text-sm text-[#4B5563]">Немає завдань</p>
      </div>
    );
  }

  return (
    <div style={{ height: 500 }}>
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
