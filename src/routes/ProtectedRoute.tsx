import { Navigate, Outlet } from 'react-router';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { UserRole, useApp } from '../contexts/AppContext';

interface ProtectedRouteProps {
  requiredRole: Exclude<UserRole, null>;
  redirectTo?: string;
}

export function ProtectedRoute({ requiredRole, redirectTo = '/login' }: ProtectedRouteProps) {
  const { userRole, status } = useApp();
  const { t } = useTranslation();

  if (status === 'checking') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background text-muted-foreground"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium">{t('Checking your session...')}</p>
      </div>
    );
  }

  const isAllowed = status === 'authenticated' && userRole === requiredRole;

  if (!isAllowed) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
