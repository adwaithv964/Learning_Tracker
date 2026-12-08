import type { TurnstileInstance } from '@marsidev/react-turnstile';
import { useRef, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button, Card, Input, Tabs, Toast } from '../../components/ui';
import type { AuthActionResult } from './authContext';
import { TurnstileField } from './TurnstileField';

const emailSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

const credentialsSchema = emailSchema.extend({
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type AuthMode = 'signin' | 'signup' | 'reset';

interface AuthFormCardProps {
  turnstileSiteKey: string | null;
  signIn: (email: string, password: string, captchaToken?: string) => Promise<AuthActionResult>;
  signUp: (email: string, password: string, captchaToken?: string) => Promise<AuthActionResult>;
  requestPasswordReset?: (email: string, captchaToken?: string) => Promise<AuthActionResult>;
}

export function AuthFormCard({
  turnstileSiteKey,
  signIn,
  signUp,
  requestPasswordReset,
}: AuthFormCardProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaMsg, setCaptchaMsg] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance | undefined>(undefined);

  const resetCaptcha = () => {
    setCaptchaToken(null);
    turnstileRef.current?.reset();
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setInfoMsg(null);
    setCaptchaMsg(null);
    resetCaptcha();
  };

  const submitForm = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    const schema = mode === 'reset' ? emailSchema : credentialsSchema;
    const parsed = schema.safeParse(mode === 'reset' ? { email } : { email, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Check your email and password.');
      return;
    }
    if (turnstileSiteKey && !captchaToken) {
      setErrorMsg('Complete the security verification before continuing.');
      return;
    }

    setSubmitting(true);
    const token = captchaToken ?? undefined;
    const result =
      mode === 'reset'
        ? requestPasswordReset
          ? await requestPasswordReset(parsed.data.email, token)
          : { error: 'Password reset is unavailable.' }
        : mode === 'signin'
          ? await signIn(parsed.data.email, password, token)
          : await signUp(parsed.data.email, password, token);
    setSubmitting(false);
    resetCaptcha();

    if (result.error) return setErrorMsg(result.error);
    if (mode === 'reset') {
      return setInfoMsg('Password reset link sent if an account exists for that email.');
    }
    if (result.needsEmailConfirmation) {
      setInfoMsg('Account created. Check your inbox to confirm your email before signing in.');
    }
  };

  const submitLabel =
    mode === 'signin'
      ? submitting
        ? 'Signing in...'
        : 'Sign in'
      : mode === 'signup'
        ? submitting
          ? 'Creating account...'
          : 'Create account'
        : submitting
          ? 'Sending reset link...'
          : 'Send reset link';

  return (
    <Card className="space-y-4">
      <Tabs
        ariaLabel="Authentication mode"
        value={mode === 'signup' ? 'signup' : 'signin'}
        onChange={(next) => switchMode(next)}
        items={[
          { id: 'signin', label: 'Sign in' },
          { id: 'signup', label: 'Create account' },
        ]}
      />
      {errorMsg ? <Toast tone="danger" message={errorMsg} /> : null}
      {infoMsg ? <Toast tone="success" message={infoMsg} /> : null}
      <form onSubmit={submitForm} className="space-y-3" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />
        {mode !== 'reset' ? (
          <Input
            label="Password"
            type="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            required
          />
        ) : null}
        <TurnstileField
          siteKey={turnstileSiteKey}
          turnstileRef={turnstileRef}
          onTokenChange={(token) => {
            setCaptchaToken(token);
            if (token) setErrorMsg(null);
          }}
          statusMessage={captchaMsg}
          onStatusChange={setCaptchaMsg}
        />
        <Button type="submit" fullWidth disabled={submitting}>
          {submitLabel}
        </Button>
        {mode === 'signin' || mode === 'reset' ? (
          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => switchMode(mode === 'signin' ? 'reset' : 'signin')}
            >
              {mode === 'signin' ? 'Forgot password?' : 'Back to sign in'}
            </Button>
          </div>
        ) : null}
      </form>
    </Card>
  );
}
