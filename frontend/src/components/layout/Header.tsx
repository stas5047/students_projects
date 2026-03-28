import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

export default function Header() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header
      style={{ backgroundColor: '#111827' }}
      className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-6"
    >
      <Link to="/projects" className="text-white font-semibold text-lg hover:text-gray-300 transition-colors">
        Управління проєктами
      </Link>
      <nav className="ml-auto flex items-center gap-4">
        {user?.role === 'TEACHER' && (
          <NavLink
            to="/projects"
            className={({ isActive }) =>
              isActive
                ? 'text-white text-sm font-medium underline'
                : 'text-white text-sm hover:text-gray-300 transition-colors'
            }
          >
            Проєкти
          </NavLink>
        )}
        {user?.role === 'STUDENT' && (
          <NavLink
            to="/grades"
            className={({ isActive }) =>
              isActive
                ? 'text-white text-sm font-medium underline'
                : 'text-white text-sm hover:text-gray-300 transition-colors'
            }
          >
            Мої оцінки
          </NavLink>
        )}
        {user && (
          <button
            onClick={handleLogout}
            className="text-white text-sm hover:text-gray-300 transition-colors"
          >
            Вийти
          </button>
        )}
      </nav>
    </header>
  );
}
