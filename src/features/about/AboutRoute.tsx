import { AppLayout } from '../../app/AppLayout';
import { AppBar, Card, LinkButton, Skeleton } from '../../components/ui';
import { useAuth } from '../auth/authContext';
import { AboutPage } from './AboutPage';

export function AboutRoute() {
  const { user, loading, passwordRecovery } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg p-4 flex items-center justify-center">
        <Card className="w-full max-w-md space-y-3">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-24 w-full" />
        </Card>
      </div>
    );
  }

  if (user && !passwordRecovery) {
    return (
      <AppLayout>
        <AboutPage />
      </AppLayout>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      <AppBar
        title="LearnFlow"
        actions={
          <LinkButton to="/login" variant="primary" size="sm">
            Sign in
          </LinkButton>
        }
      />
      <main className="flex-1 w-full max-w-[960px] mx-auto px-4 py-6">
        <AboutPage showPageLinks={false} />
      </main>
    </div>
  );
}
