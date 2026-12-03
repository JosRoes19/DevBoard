import { Navigate, useNavigate } from 'react-router-dom';
import { AuthCard, type AuthMode } from '@/components/organisms/AuthCard';
import { AuthLayout } from '@/components/templates/AuthLayout';
import { useAuthStore } from '@/store/auth.store';

interface AuthPageProps {
  initialMode?: AuthMode;
}

export function AuthPage({ initialMode = 'login' }: AuthPageProps) {
  const navigate = useNavigate();
  const { isAuthenticated, login, register, isLoading, error, clearError } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/projects" replace />;
  }

  const handleModeChange = (nextMode: AuthMode) => {
    navigate(nextMode === 'login' ? '/login' : '/register');
  };

  const handleLogin = async (values: { email: string; password: string }) => {
    try {
      await login(values);
      navigate('/projects', { replace: true });
    } catch {
      // Error state is handled by the store and displayed in AuthCard
    }
  };

  const handleRegister = async (values: {
    name: string;
    email: string;
    password: string;
  }) => {
    try {
      await register(values);
      navigate('/projects', { replace: true });
    } catch {
      // Error state is handled by the store and displayed in AuthCard
    }
  };

  return (
    <AuthLayout>
      <AuthCard
        mode={initialMode}
        onModeChange={handleModeChange}
        onLogin={handleLogin}
        onRegister={handleRegister}
        isLoading={isLoading}
        serverError={error}
        onClearServerError={clearError}
      />
    </AuthLayout>
  );
}
