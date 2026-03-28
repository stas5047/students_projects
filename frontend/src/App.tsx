import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from '@/components/layout/Header';
import { ProtectedRoute } from '@/router/index';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ProjectsPage from '@/pages/projects/ProjectsPage';
import ProjectNewPage from '@/pages/projects/ProjectNewPage';
import ProjectDetailPage from '@/pages/projects/ProjectDetailPage';
import TasksPage from '@/pages/tasks/TasksPage';
import SubmissionsPage from '@/pages/projects/SubmissionsPage';
import GradesPage from '@/pages/grades/GradesPage';
import AnalyticsPage from '@/pages/analytics/AnalyticsPage';

function AppRoutes() {
  const location = useLocation();
  return (
    <ErrorBoundary key={location.pathname}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/projects" element={<ProjectsPage />} />
          <Route
            path="/projects/new"
            element={<ProtectedRoute requiredRole="TEACHER" />}
          >
            <Route index element={<ProjectNewPage />} />
          </Route>
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/projects/:id/tasks" element={<TasksPage />} />
          <Route path="/projects/:id/analytics" element={<AnalyticsPage />} />
          <Route
            path="/projects/:id/submissions"
            element={<ProtectedRoute requiredRole="TEACHER" />}
          >
            <Route index element={<SubmissionsPage />} />
          </Route>
          <Route path="/grades" element={<GradesPage />} />
        </Route>

        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="*" element={<Navigate to="/projects" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <main className="pt-16">
        <AppRoutes />
      </main>
    </BrowserRouter>
  );
}
