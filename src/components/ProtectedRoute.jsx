import { Navigate } from 'react-router-dom';
import { getAccessToken, getStoredUser } from '@shared/authStorage.js';

export default function ProtectedRoute({ children, requireRole = 'admin' }) {
  const token = getAccessToken();
  const user = getStoredUser();
  if (!token) return <Navigate to="/login" replace />;
  if (user?.role !== requireRole) return <Navigate to="/login" replace />;
  return children;
}
