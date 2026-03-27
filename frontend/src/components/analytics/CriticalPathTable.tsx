import type { AnalyticsNodeDto } from '@/types/analytics';

interface CriticalPathTableProps {
  nodes: AnalyticsNodeDto[];
  criticalPath: string[];
  durationHours: number;
}

export default function CriticalPathTable({
  nodes,
  criticalPath,
  durationHours,
}: CriticalPathTableProps) {
  if (criticalPath.length === 0) {
    return (
      <p className="text-sm text-[#4B5563]">Критичний шлях не визначено</p>
    );
  }

  const criticalNodes = nodes
    .filter((n) => criticalPath.includes(n.id))
    .sort((a, b) => criticalPath.indexOf(a.id) - criticalPath.indexOf(b.id));

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
            <th className="text-left py-2 px-3 font-medium text-[#374151]">№</th>
            <th className="text-left py-2 px-3 font-medium text-[#374151]">Назва завдання</th>
            <th className="text-right py-2 px-3 font-medium text-[#374151]">ES (год)</th>
            <th className="text-right py-2 px-3 font-medium text-[#374151]">EF (год)</th>
            <th className="text-right py-2 px-3 font-medium text-[#374151]">LS (год)</th>
            <th className="text-right py-2 px-3 font-medium text-[#374151]">LF (год)</th>
            <th className="text-right py-2 px-3 font-medium text-[#374151]">Float (год)</th>
          </tr>
        </thead>
        <tbody>
          {criticalNodes.map((node, index) => (
            <tr
              key={node.id}
              className={index % 2 === 0 ? 'bg-white' : 'bg-[#F9FAFB]'}
            >
              <td className="py-2 px-3 text-[#6B7280]">{index + 1}</td>
              <td className="py-2 px-3 font-medium text-[#F59E0B]">{node.title}</td>
              <td className="py-2 px-3 text-right text-[#374151]">{node.es.toFixed(1)}</td>
              <td className="py-2 px-3 text-right text-[#374151]">{node.ef.toFixed(1)}</td>
              <td className="py-2 px-3 text-right text-[#374151]">{node.ls.toFixed(1)}</td>
              <td className="py-2 px-3 text-right text-[#374151]">{node.lf.toFixed(1)}</td>
              <td className="py-2 px-3 text-right text-[#374151]">{node.float.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-[#E5E7EB] bg-[#F9FAFB]">
            <td
              colSpan={7}
              className="py-2 px-3 text-sm font-medium text-[#374151]"
            >
              Тривалість критичного шляху:{' '}
              <span className="text-[#111827]">{durationHours.toFixed(1)} год.</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
