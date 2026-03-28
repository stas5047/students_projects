import { useState } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { AnalyticsNodeDto, TaskStatus } from '@/types/analytics';

interface DagNodeData extends Record<string, unknown> {
  node: AnalyticsNodeDto;
  isCritical: boolean;
}

export type DagNodeType = {
  id: string;
  type: 'dagNode';
  data: DagNodeData;
  position: { x: number; y: number };
};

const STATUS_BORDER: Record<TaskStatus, string> = {
  TODO: '#D1D5DB',
  IN_PROGRESS: '#3B82F6',
  DONE: '#22C55E',
  BLOCKED: '#EF4444',
};

const STATUS_LABEL: Record<TaskStatus, string> = {
  TODO: 'Очікує',
  IN_PROGRESS: 'В процесі',
  DONE: 'Виконано',
  BLOCKED: 'Заблоковано',
};

const STATUS_TEXT: Record<TaskStatus, string> = {
  TODO: '#6B7280',
  IN_PROGRESS: '#3B82F6',
  DONE: '#22C55E',
  BLOCKED: '#EF4444',
};

export default function DagNode({ data }: NodeProps) {
  const { node, isCritical } = data as DagNodeData;
  const [hovered, setHovered] = useState(false);
  const borderColor = isCritical ? '#F59E0B' : STATUS_BORDER[node.status];

  return (
    <div
      className="relative group"
      style={{ width: 180, zIndex: hovered ? 9999 : undefined }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Handle type="target" position={Position.Left} />

      <div
        className="bg-white rounded-lg p-3 shadow-sm cursor-default"
        style={{ border: `2px solid ${borderColor}`, minHeight: 80 }}
      >
        <p
          className="text-xs font-semibold text-[#111827] mb-1 leading-tight"
          style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          title={node.title}
        >
          {node.title}
        </p>

        <span
          className="inline-block text-xs font-medium px-1.5 py-0.5 rounded-full border mb-1.5"
          style={{
            color: STATUS_TEXT[node.status],
            borderColor: STATUS_BORDER[node.status],
            backgroundColor: 'transparent',
          }}
        >
          {STATUS_LABEL[node.status]}
        </span>

        <div className="flex justify-between text-xs text-[#6B7280]">
          <span>{node.estimatedHours}г</span>
          <span>w={node.weight.toFixed(2)}</span>
        </div>
      </div>

      {/* Hover tooltip */}
      <div
        className="
          absolute bottom-full left-1/2 -translate-x-1/2 mb-2
          z-50 w-48
          invisible opacity-0 group-hover:visible group-hover:opacity-100
          transition-opacity duration-150
          bg-[#1F2937] text-white text-xs rounded-md px-3 py-2 shadow-lg
          pointer-events-none
        "
      >
        <p className="font-semibold mb-1 truncate">{node.title}</p>
        <p>Статус: {STATUS_LABEL[node.status]}</p>
        <p>Вага: {node.weight.toFixed(2)}</p>
        <p>Пріоритет: {node.priority}</p>
        <p>ES: {node.es.toFixed(1)}</p>
        <p>EF: {node.ef.toFixed(1)}</p>
        <p>Float: {node.float.toFixed(1)}</p>
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1F2937]" />
      </div>

      <Handle type="source" position={Position.Right} />
    </div>
  );
}
