import { BarChart, Bar, XAxis, YAxis, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { AnalyticsNodeDto } from '@/types/analytics';

interface ProgressSectionProps {
  nodes: AnalyticsNodeDto[];
  progress: number;
}

export default function ProgressSection({ nodes, progress }: ProgressSectionProps) {
  const counts = { TODO: 0, IN_PROGRESS: 0, DONE: 0, BLOCKED: 0 };
  nodes.forEach((n) => counts[n.status]++);

  const chartData = [
    { name: 'Очікує', count: counts.TODO, fill: '#6B7280' },
    { name: 'В процесі', count: counts.IN_PROGRESS, fill: '#3B82F6' },
    { name: 'Виконано', count: counts.DONE, fill: '#22C55E' },
    { name: 'Заблоковано', count: counts.BLOCKED, fill: '#EF4444' },
  ];

  const percent = Math.round(progress * 100);

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-[#374151]">Загальний прогрес</span>
          <span className="text-sm font-semibold text-[#111827]">{percent}%</span>
        </div>
        <div className="w-full h-3 bg-[#F3F4F6] rounded-full overflow-hidden">
          <div
            className="h-3 rounded-full bg-[#22C55E] transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Bar chart by status */}
      <ResponsiveContainer width="100%" height={160}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ left: 0, right: 20, top: 0, bottom: 0 }}
        >
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={90} />
          <Tooltip />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
