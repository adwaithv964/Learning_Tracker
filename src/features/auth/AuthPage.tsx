import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { z } from 'zod';
import { Button, Card, Input, Skeleton, Tabs, Toast } from '../../components/ui';
import { useAuth } from './authContext';

const credentialsSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export function AuthPage() {
  const { user, loading, configured, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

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

  if (user) {
    return <Navigate to="/today" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const parsed = credentialsSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Check your email and password.');
      return;
    }

    setSubmitting(true);
    const result =
      mode === 'signin'
        ? await signIn(parsed.data.email, parsed.data.password)
        : await signUp(parsed.data.email, parsed.data.password);
    setSubmitting(false);

    if (result.error) {
      setErrorMsg(result.error);
      return;
    }
    if (result.needsEmailConfirmation) {
      setInfoMsg('Account created. Check your inbox to confirm your email before signing in.');
    }
  };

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
          <Card className="space-y-4">
            <Tabs
              ariaLabel="Authentication mode"
              value={mode}
              onChange={(next) => {
                setMode(next);
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              items={[
                { id: 'signin', label: 'Sign in' },
                { id: 'signup', label: 'Create account' },
              ]}
            />
            {errorMsg ? <Toast tone="danger" message={errorMsg} /> : null}
            {infoMsg ? <Toast tone="success" message={infoMsg} /> : null}
            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
              <Input
                label="Password"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
              />
              <Button type="submit" fullWidth disabled={submitting}>
                {submitting
                  ? mode === 'signin'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'signin'
                    ? 'Sign in'
                    : 'Create account'}
              </Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
