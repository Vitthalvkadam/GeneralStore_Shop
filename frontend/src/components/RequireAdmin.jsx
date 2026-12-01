import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Route guard: only a logged-in shopkeeper may see children. (The server enforces this too.) */
export default function RequireAdmin({ children }) {
  const { isAdmin, checking } = useAuth();
  if (checking) return <p className="text-center font-display text-xl">Checking login…</p>;
  return isAdmin ? children : <Navigate to="/admin/login" replace />;
}
