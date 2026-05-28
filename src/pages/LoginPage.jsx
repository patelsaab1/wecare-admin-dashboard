import { Navigate, useNavigate } from 'react-router-dom';
import LoginForm from '@shared/LoginForm.jsx';
import { getAccessToken, getStoredUser } from '@shared/authStorage.js';

export default function LoginPage() {
  const navigate = useNavigate();
  const token = getAccessToken();
  const user = getStoredUser();

  if (token && user?.role === 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  function handleSuccess(data) {
    if (data.user.role === 'admin') navigate('/dashboard', { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-secondary via-background to-accent/30 p-6">
      <LoginForm
        title="Admin login"
        subtitle="Platform operations, verification, and analytics."
        expectedRole="admin"
        onSuccess={handleSuccess}
      />
    </div>
  );
}
