import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useGradingStore } from '@/store/gradingStore';
import type { TaskSubmissionDto } from '@/types/grading';
import GradeModal from '@/components/grading/GradeModal';

export default function SubmissionsPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const [gradingSubmission, setGradingSubmission] = useState<
    TaskSubmissionDto | undefined
  >(undefined);

  const { data: submissions, isLoading, isError } = useQuery({
    queryKey: ['projects', projectId, 'submissions'],
    queryFn: () => useGradingStore.getState().getProjectSubmissions(projectId!),
    enabled: !!projectId,
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back link */}
      <div className="mb-4">
        <Link
          to={`/projects/${projectId}`}
          className="text-sm text-[#4B5563] hover:text-[#111827] transition-colors"
        >
          &#8592; Назад до проєкту
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-[#111827] mb-6">Роботи на перевірку</h1>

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
        <p className="text-sm text-[#EF4444]">Не вдалося завантажити роботи.</p>
      )}

      {/* Empty state */}
      {!isLoading && !isError && submissions?.length === 0 && (
        <p className="text-[#4B5563] text-center py-8">
          Нові роботи для перевірки відсутні
        </p>
      )}

      {/* Table */}
      {!isLoading && submissions && submissions.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-[#E5E7EB]">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="px-4 py-3 text-left font-medium text-[#111827]">
                  Студент
                </th>
                <th className="px-4 py-3 text-left font-medium text-[#111827]">
                  Завдання
                </th>
                <th className="px-4 py-3 text-left font-medium text-[#111827]">
                  Год.
                </th>
                <th className="px-4 py-3 text-left font-medium text-[#111827]">
                  Коментар
                </th>
                <th className="px-4 py-3 text-left font-medium text-[#111827]">
                  Дата подачі
                </th>
                <th className="px-4 py-3 text-left font-medium text-[#111827]">Дія</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((submission, index) => (
                <tr
                  key={submission.id}
                  className={
                    index % 2 === 0 ? 'bg-white' : 'bg-[#F9FAFB]'
                  }
                >
                  <td className="px-4 py-3 text-[#111827]">{submission.studentName}</td>
                  <td className="px-4 py-3 text-[#111827]">{submission.taskTitle}</td>
                  <td className="px-4 py-3 text-[#4B5563]">{submission.actualHours}</td>
                  <td className="px-4 py-3 text-[#4B5563] max-w-xs truncate">
                    {submission.comment ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-[#4B5563]">
                    {new Date(submission.submittedAt).toLocaleDateString('uk-UA')}
                  </td>
                  <td className="px-4 py-3">
                    {submission.isGraded ? (
                      <span className="text-[#22C55E] font-medium">Оцінено</span>
                    ) : (
                      <button
                        onClick={() => setGradingSubmission(submission)}
                        className="rounded px-3 py-1.5 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] transition-colors"
                      >
                        Оцінити
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Grade modal */}
      {gradingSubmission !== undefined && projectId && (
        <GradeModal
          submission={gradingSubmission}
          projectId={projectId}
          onClose={() => setGradingSubmission(undefined)}
        />
      )}
    </div>
  );
}
