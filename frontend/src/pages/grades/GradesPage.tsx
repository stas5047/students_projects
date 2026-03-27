import { useQuery } from '@tanstack/react-query';
import { useGradingStore } from '@/store/gradingStore';

export default function GradesPage() {
  const { data: grades, isLoading, isError } = useQuery({
    queryKey: ['grades', 'mine'],
    queryFn: () => useGradingStore.getState().getMyGrades(),
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-[#111827] mb-6">Мої оцінки</h1>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="border border-[#E5E7EB] rounded-lg p-4 bg-white animate-pulse"
            >
              <div className="h-4 bg-[#F3F4F6] rounded w-1/2 mb-2" />
              <div className="h-3 bg-[#F3F4F6] rounded w-1/3" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <p className="text-sm text-[#EF4444]">Не вдалося завантажити оцінки.</p>
      )}

      {/* Empty state */}
      {!isLoading && !isError && grades?.length === 0 && (
        <p className="text-[#4B5563] text-center py-8">Оцінок ще немає</p>
      )}

      {/* Table */}
      {!isLoading && grades && grades.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-[#E5E7EB]">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="px-4 py-3 text-left font-medium text-[#111827]">
                  Завдання
                </th>
                <th className="px-4 py-3 text-left font-medium text-[#111827]">
                  Оцінка
                </th>
                <th className="px-4 py-3 text-left font-medium text-[#111827]">
                  Коментар
                </th>
                <th className="px-4 py-3 text-left font-medium text-[#111827]">
                  Дата оцінювання
                </th>
              </tr>
            </thead>
            <tbody>
              {grades.map((grade, index) => (
                <tr
                  key={grade.id}
                  className={index % 2 !== 0 ? 'bg-[#F9FAFB]' : 'bg-white'}
                >
                  <td className="px-4 py-3 text-[#111827]">{grade.taskTitle}</td>
                  <td className="px-4 py-3 font-medium text-[#111827]">
                    {grade.score.toFixed(1)} / 100
                  </td>
                  <td className="px-4 py-3 text-[#4B5563] max-w-xs truncate">
                    {grade.comment ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-[#4B5563]">
                    {new Date(grade.gradedAt).toLocaleDateString('uk-UA')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
