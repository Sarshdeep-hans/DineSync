import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../utils/helpers';

// Protected route: only lets logged-in users with an allowed role through.
// Usage: <Route element={<ProtectedRoute roles={['owner']} />}> ...child routes... </Route>
const ProtectedRoute = ({ roles }) => {
  const { user, isLoggedIn } = useAuth();
  const location = useLocation();

  // Not logged in -> send to login, and remember where they wanted to go
  if (!isLoggedIn || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Logged in but wrong role -> send to their own dashboard
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={dashboardPath(user.role)} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
