import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAnalyticsStore } from '@/store/analyticsStore';
import { getProjectApi } from '@/api/projects.api';
import DagGraph from '@/components/analytics/DagGraph';
import ProgressSection from '@/components/analytics/ProgressSection';
import CriticalPathTable from '@/components/analytics/CriticalPathTable';
import ForecastSection from '@/components/analytics/ForecastSection';

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-lg p-6 mb-6">
      <h2 className="text-base font-semibold text-[#111827] mb-4">{title}</h2>
      {children}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-lg p-6 mb-6 animate-pulse">
      <div className="h-4 bg-[#F3F4F6] rounded w-1/3 mb-4" />
      <div className="h-32 bg-[#F3F4F6] rounded" />
    </div>
  );
}

export default function AnalyticsPage() {
  const { id: projectId } = useParams<{ id: string }>();

  const { data: project } = useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => getProjectApi(projectId!),
    enabled: !!projectId,
  });

  const {
    data: analytics,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['projects', projectId, 'analytics'],
    queryFn: () => useAnalyticsStore.getState().fetchAnalytics(projectId!),
    enabled: !!projectId,
    staleTime: 30_000,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="mb-4 text-sm text-[#4B5563]">
        <Link to="/projects" className="hover:text-[#111827]">Проєкти</Link>
        <span className="mx-2">/</span>
        <Link to={`/projects/${projectId}`} className="hover:text-[#111827]">
          {project?.title ?? '...'}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[#111827]">Аналітика</span>
      </nav>

      <h1 className="text-2xl font-bold text-[#111827] mb-6">Аналітика проєкту</h1>

      {isLoading && (
        <>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </>
      )}

      {isError && (
        <p className="text-sm text-[#EF4444]">Не вдалося завантажити аналітику.</p>
      )}

      {!isLoading && !isError && analytics && analytics.nodes.length === 0 && (
        <div className="text-center py-16">
          <p className="text-[#4B5563]">Немає завдань для аналізу.</p>
        </div>
      )}

      {!isLoading && !isError && analytics && analytics.nodes.length > 0 && (
        <>
          <SectionCard title="Граф залежностей">
            <DagGraph nodes={analytics.nodes} criticalPath={analytics.criticalPath} />
          </SectionCard>

          <SectionCard title="Прогрес виконання">
            <ProgressSection nodes={analytics.nodes} progress={analytics.progress} />
          </SectionCard>

          <SectionCard title="Критичний шлях">
            <CriticalPathTable
              nodes={analytics.nodes}
              criticalPath={analytics.criticalPath}
              durationHours={analytics.criticalPathDurationHours}
            />
          </SectionCard>

          <SectionCard title="Прогноз">
            <ForecastSection
              velocity={analytics.velocity}
              forecastedEndDate={analytics.forecastedEndDate}
              plannedEndDate={analytics.plannedEndDate}
              deviationHours={analytics.deviationHours}
              overdueTaskIds={analytics.overdueTaskIds}
              nodes={analytics.nodes}
            />
          </SectionCard>
        </>
      )}
    </div>
  );
}
