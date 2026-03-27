import type { TaskDto } from '@/api/tasks.api';

type Status = TaskDto['status'];

const STATUS_CONFIG: Record<Status, { label: string; bg: string; text: string; border: string }> = {
  TODO:        { label: 'Очікує',       bg: '#F3F4F6', text: '#6B7280', border: '#D1D5DB' },
  IN_PROGRESS: { label: 'В процесі',    bg: '#EFF6FF', text: '#3B82F6', border: '#BFDBFE' },
  DONE:        { label: 'Виконано',     bg: '#F0FDF4', text: '#22C55E', border: '#BBF7D0' },
  BLOCKED:     { label: 'Заблоковано',  bg: '#FEF2F2', text: '#EF4444', border: '#FECACA' },
};

interface Props {
  status: Status;
}

export default function StatusBadge({ status }: Props) {
  const { label, bg, text, border } = STATUS_CONFIG[status];
  return (
    <span
      style={{ backgroundColor: bg, color: text, borderColor: border }}
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border"
    >
      {label}
    </span>
  );
}
