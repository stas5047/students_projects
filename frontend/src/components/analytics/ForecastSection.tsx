import type { AnalyticsNodeDto } from '@/types/analytics';

interface ForecastSectionProps {
  velocity: number;
  forecastedEndDate: string;
  plannedEndDate: string;
  deviationHours: number;
  overdueTaskIds: string[];
  nodes: AnalyticsNodeDto[];
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function ForecastSection({
  velocity,
  forecastedEndDate,
  plannedEndDate,
  deviationHours,
  overdueTaskIds,
  nodes,
}: ForecastSectionProps) {
  const deviationDays = Math.ceil(Math.abs(deviationHours) / 24);
  const isLate = deviationHours > 0;
  const overdueTaskTitles = overdueTaskIds.map(
    (id) => nodes.find((n) => n.id === id)?.title ?? id,
  );

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-[#F9FAFB] rounded-md p-3">
          <p className="text-xs text-[#6B7280] mb-0.5">Коефіцієнт швидкості</p>
          <p className="text-sm font-semibold text-[#111827]">{velocity.toFixed(2)}</p>
        </div>

        <div className="bg-[#F9FAFB] rounded-md p-3">
          <p className="text-xs text-[#6B7280] mb-0.5">Запланована дата</p>
          <p className="text-sm font-semibold text-[#111827]">{formatDate(plannedEndDate)}</p>
        </div>

        <div className="bg-[#F9FAFB] rounded-md p-3">
          <p className="text-xs text-[#6B7280] mb-0.5">Прогнозована дата</p>
          <p className="text-sm font-semibold text-[#111827]">{formatDate(forecastedEndDate)}</p>
        </div>

        <div className="bg-[#F9FAFB] rounded-md p-3">
          <p className="text-xs text-[#6B7280] mb-0.5">Відхилення</p>
          {deviationHours === 0 ? (
            <p className="text-sm font-semibold text-[#22C55E]">В графіку</p>
          ) : isLate ? (
            <p className="text-sm font-semibold text-[#EF4444]">
              +{deviationDays} дн. (запізнення)
            </p>
          ) : (
            <p className="text-sm font-semibold text-[#22C55E]">
              -{deviationDays} дн. (випередження)
            </p>
          )}
        </div>
      </div>

      {overdueTaskIds.length > 0 && (
        <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
          <p className="text-sm font-medium text-[#EF4444] mb-2">
            Прострочені завдання ({overdueTaskIds.length}):
          </p>
          <ul className="space-y-1">
            {overdueTaskTitles.map((title, i) => (
              <li key={overdueTaskIds[i]} className="text-sm text-[#EF4444]">
                • {title}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
