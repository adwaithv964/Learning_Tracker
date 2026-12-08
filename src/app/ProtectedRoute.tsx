import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Card, Skeleton } from '../components/ui';
import { useAuth } from '../features/auth/authContext';

export function ProtectedRoute() {
  const { user, loading, passwordRecovery } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg p-4 flex items-center justify-center">
        <Card className="w-full max-w-md space-y-3">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </Card>
      </div>
    );
  }

  if (!user || passwordRecovery) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
