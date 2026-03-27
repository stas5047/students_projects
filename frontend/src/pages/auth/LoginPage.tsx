import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { loginSchema } from '@students-projects/shared';
import type { LoginInput } from '@students-projects/shared';
import { useAuthStore } from '@/store/authStore';
import { getProjectsApi } from '@/api/projects.api';

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      await login(data);
      const user = useAuthStore.getState().user;
      if (user?.role === 'STUDENT') {
        const projects = await getProjectsApi();
        const active = projects.find((p) => p.isMember);
        navigate(active ? `/projects/${active.id}` : '/projects', { replace: true });
      } else {
        navigate('/projects', { replace: true });
      }
    } catch (err) {
      const message =
        axios.isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : 'Помилка входу. Спробуйте ще раз.';
      setError('root', { message });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-md bg-white rounded-lg border border-[#E5E7EB] shadow-sm p-8">
        <h1 className="text-2xl font-bold text-[#111827] mb-6">Вхід</h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {errors.root && (
            <p className="text-sm text-[#EF4444] border border-[#EF4444] rounded-md px-3 py-2">
              {errors.root.message}
            </p>
          )}

          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">
              Email
            </label>
            <input
              type="email"
              {...register('email')}
              className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">
              Пароль
            </label>
            <input
              type="password"
              {...register('password')}
              className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#111827] text-white text-sm font-medium py-2.5 rounded-md hover:bg-[#1F2937] disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Завантаження...' : 'Увійти'}
          </button>
        </form>

        <p className="mt-4 text-sm text-center text-[#4B5563]">
          Немає акаунту?{' '}
          <Link to="/register" className="text-[#111827] font-medium hover:underline">
            Зареєструватися
          </Link>
        </p>
      </div>
    </div>
  );
}
