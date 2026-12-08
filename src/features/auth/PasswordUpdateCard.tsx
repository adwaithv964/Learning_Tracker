import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button, Card, Input, Toast } from '../../components/ui';

const newPasswordSchema = z
  .object({
    password: z.string().min(6, 'Password must be at least 6 characters.'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

interface PasswordUpdateCardProps {
  onUpdatePassword: (newPassword: string) => Promise<{ error: string | null }>;
}

export function PasswordUpdateCard({ onUpdatePassword }: PasswordUpdateCardProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    const parsed = newPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Enter a valid password.');
      return;
    }

    setSubmitting(true);
    const result = await onUpdatePassword(parsed.data.password);
    setSubmitting(false);
    if (result.error) setErrorMsg(result.error);
  };

  return (
    <Card className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-text">Set a new password</h2>
        <p className="text-xs text-text-muted">Enter a new password for your LearnFlow account.</p>
      </div>
      {errorMsg ? <Toast tone="danger" message={errorMsg} /> : null}
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          required
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Repeat your new password"
          required
        />
        <Button type="submit" fullWidth disabled={submitting}>
          {submitting ? 'Updating password...' : 'Update password'}
        </Button>
      </form>
    </Card>
  );
}
