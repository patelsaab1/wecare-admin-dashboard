import { Navigate } from 'react-router-dom';
import { getAccessToken, getStoredUser } from '@shared/authStorage.js';

export default function HomeRedirect() {
  const token = getAccessToken();
  const user = getStoredUser();

  if (!token) return <Navigate to="/login" replace />;
  if (user?.role === 'admin') return <Navigate to="/dashboard" replace />;
  return <Navigate to="/login" replace />;
}
