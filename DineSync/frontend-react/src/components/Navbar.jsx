import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../utils/helpers';
import ThemeToggle from './ThemeToggle';

// Top navigation bar. What it shows depends on whether a user is logged in.
const Navbar = () => {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // NavLink gives us "isActive" so the current page can be highlighted
  const linkClass = ({ isActive }) =>
    `text-sm font-medium ${isActive ? 'text-orange-600' : 'text-slate-600 hover:text-orange-600'}`;

  return (
    <nav className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-xl font-extrabold text-slate-900">
          🍽️ Dine<span className="text-orange-500">Sync</span>
        </Link>

        <div className="flex flex-wrap items-center gap-4">
          <NavLink to="/" end className={linkClass}>
            Restaurants
          </NavLink>

          <ThemeToggle />

          {isLoggedIn && user ? (
            <>
              <NavLink to={dashboardPath(user.role)} className={linkClass}>
                Dashboard
              </NavLink>
              <span className="hidden text-sm text-slate-500 sm:inline">
                Hi, {user.name} ({user.role})
              </span>
              <button onClick={handleLogout} className="btn btn-outline">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
