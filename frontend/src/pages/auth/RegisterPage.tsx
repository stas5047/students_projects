import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { registerSchema } from '@students-projects/shared';
import type { RegisterInput } from '@students-projects/shared';
import { useAuthStore } from '@/store/authStore';
import { getProjectsApi } from '@/api/projects.api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const registerUser = useAuthStore((s) => s.register);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'STUDENT' },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: RegisterInput) => {
    try {
      await registerUser(data);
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
          : 'Помилка реєстрації. Спробуйте ще раз.';
      setError('root', { message });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-md bg-white rounded-lg border border-[#E5E7EB] shadow-sm p-8">
        <h1 className="text-2xl font-bold text-[#111827] mb-6">Реєстрація</h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {errors.root && (
            <p className="text-sm text-[#EF4444] border border-[#EF4444] rounded-md px-3 py-2">
              {errors.root.message}
            </p>
          )}

          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">
              Ім'я
            </label>
            <input
              type="text"
              {...register('firstName')}
              className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
            />
            {errors.firstName && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.firstName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">
              Прізвище
            </label>
            <input
              type="text"
              {...register('lastName')}
              className="w-full border border-[#D1D5DB] rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#111827]"
            />
            {errors.lastName && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.lastName.message}</p>
            )}
          </div>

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
              placeholder="Мінімум 8 символів"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111827] mb-1">
              Роль
            </label>
            <div className="flex">
              <button
                type="button"
                onClick={() => setValue('role', 'STUDENT')}
                className={`flex-1 py-2 text-sm font-medium rounded-l-md border transition-colors ${
                  selectedRole === 'STUDENT'
                    ? 'bg-[#111827] text-white border-[#111827]'
                    : 'bg-white text-[#111827] border-[#D1D5DB] hover:bg-[#F9FAFB]'
                }`}
              >
                Студент
              </button>
              <button
                type="button"
                onClick={() => setValue('role', 'TEACHER')}
                className={`flex-1 py-2 text-sm font-medium rounded-r-md border-t border-b border-r transition-colors ${
                  selectedRole === 'TEACHER'
                    ? 'bg-[#111827] text-white border-[#111827]'
                    : 'bg-white text-[#111827] border-[#D1D5DB] hover:bg-[#F9FAFB]'
                }`}
              >
                Викладач
              </button>
            </div>
            {errors.role && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.role.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#111827] text-white text-sm font-medium py-2.5 rounded-md hover:bg-[#1F2937] disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Завантаження...' : 'Зареєструватися'}
          </button>
        </form>

        <p className="mt-4 text-sm text-center text-[#4B5563]">
          Вже є акаунт?{' '}
          <Link to="/login" className="text-[#111827] font-medium hover:underline">
            Увійти
          </Link>
        </p>
      </div>
    </div>
  );
}
