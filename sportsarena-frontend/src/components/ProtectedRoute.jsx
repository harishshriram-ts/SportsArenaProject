import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Guards a group of routes.
 *  - Not signed in  -> /login (remembers where the visitor was heading).
 *  - Wrong role     -> sent to the home area for their own role.
 */
export default function ProtectedRoute({ roles }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location, reason: 'protected' }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={isAdmin ? '/admin' : '/'} replace />;
  }
  return <Outlet />;
}
