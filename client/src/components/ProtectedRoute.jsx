import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { homeFor } from '../lib/options.js';
import Loading from './Loading.jsx';

// Sends people away from pages that aren't for their role. This is only for
// convenience: the real protection is on the server, in middleware/auth.js.
export default function ProtectedRoute({ role, children }) {
  const { user, ready } = useAuth();
  const { pathname } = useLocation();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />;
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return children;
}
