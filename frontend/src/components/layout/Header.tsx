import { useNavigate } from 'react-router-dom';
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
      <span className="text-white font-semibold text-lg">
        Управління проєктами
      </span>
      <nav className="ml-auto flex items-center gap-4">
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
