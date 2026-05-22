import { useNavigate } from 'react-router-dom';
import LoginForm from '@shared/LoginForm.jsx';

export default function LoginPage() {
  const navigate = useNavigate();

  function handleSuccess(data) {
    if (data.user.role === 'admin') navigate('/dashboard');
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
