import { Link, Navigate } from 'react-router-dom';
import { Card, Skeleton } from '../../components/ui';
import { turnstileConfig } from '../../lib/turnstile';
import { useAuth } from './authContext';
import { AuthFormCard } from './AuthFormCard';
import { PasswordUpdateCard } from './PasswordUpdateCard';

interface AuthPageProps {
  turnstileSiteKey?: string | null;
}

export function AuthPage({ turnstileSiteKey = turnstileConfig.siteKey }: AuthPageProps = {}) {
  const {
    user,
    loading,
    configured,
    passwordRecovery,
    signIn,
    signUp,
    requestPasswordReset,
    updatePassword,
  } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-4">
        <Card className="w-full max-w-sm space-y-3">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </Card>
      </div>
    );
  }

  if (passwordRecovery && updatePassword) {
    return (
      <div className="min-h-screen bg-bg text-text flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-4">
          <h1 className="text-xl font-semibold text-text">LearnFlow</h1>
          <PasswordUpdateCard onUpdatePassword={updatePassword} />
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/today" replace />;
  }

  return (
    <div className="min-h-screen bg-bg text-text flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-4">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-text">LearnFlow</h1>
          <p className="text-sm text-text-muted">Sign in to sync your study plan across devices.</p>
        </div>

        {!configured ? (
          <Card className="space-y-2">
            <p className="text-sm font-medium text-text">Supabase is not configured yet</p>
            <p className="text-xs text-text-muted leading-relaxed">
              Copy{' '}
              <code className="font-mono bg-bg px-1 py-0.5 rounded border border-border">
                .env.example
              </code>{' '}
              to{' '}
              <code className="font-mono bg-bg px-1 py-0.5 rounded border border-border">
                .env.local
              </code>
              , add{' '}
              <code className="font-mono bg-bg px-1 py-0.5 rounded border border-border">
                VITE_SUPABASE_URL
              </code>{' '}
              and{' '}
              <code className="font-mono bg-bg px-1 py-0.5 rounded border border-border">
                VITE_SUPABASE_ANON_KEY
              </code>
              , and run{' '}
              <code className="font-mono bg-bg px-1 py-0.5 rounded border border-border">
                supabase/migrations/001_init.sql
              </code>{' '}
              in the Supabase SQL Editor.
            </p>
          </Card>
        ) : (
          <AuthFormCard
            turnstileSiteKey={turnstileSiteKey}
            signIn={signIn}
            signUp={signUp}
            requestPasswordReset={requestPasswordReset}
          />
        )}

        <p className="text-center text-xs text-text-muted">
          New to LearnFlow?{' '}
          <Link
            to="/about"
            className="text-accent font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            Read what it is &amp; how to use
          </Link>
        </p>
      </div>
    </div>
  );
}
