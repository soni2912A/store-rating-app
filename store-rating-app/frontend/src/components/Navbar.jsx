import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleLabels = {
  system_admin: 'Admin',
  normal_user: 'User',
  store_owner: 'Store Owner'
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40 h-16 flex items-center px-6">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gray-900 flex items-center justify-center shadow-sm">
            <span className="text-orange-400 font-bold text-base">S</span>
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-900">
            Store<span className="text-orange-500">Rate</span>
          </span>
        </Link>

        {user && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1.5">
              <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-xs font-bold text-white">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-800 leading-none">{user.name}</p>
                <p className="text-[10px] text-orange-500 font-medium mt-0.5">{roleLabels[user.role]}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 text-sm font-medium px-4 py-2 rounded-full transition-all duration-200"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
