import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { forwardRef, useImperativeHandle } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from './authContext';
import { AuthPage } from './AuthPage';

const resetSpy = vi.fn();

vi.mock('@marsidev/react-turnstile', () => ({
  Turnstile: forwardRef(function MockTurnstile(
    props: {
      siteKey: string;
      onSuccess?: (token: string) => void;
      onExpire?: () => void;
      onError?: (code: string) => void;
    },
    ref,
  ) {
    useImperativeHandle(ref, () => ({ reset: resetSpy }));
    return (
      <div data-testid="turnstile-widget" data-sitekey={props.siteKey}>
        <button type="button" onClick={() => props.onSuccess?.('valid-captcha-token')}>
          Pass Turnstile
        </button>
        <button type="button" onClick={() => props.onExpire?.()}>
          Expire Turnstile
        </button>
        <button type="button" onClick={() => props.onError?.('110200')}>
          Error Turnstile
        </button>
      </div>
    );
  }),
}));

function renderAuthPage(
  overrides: Partial<AuthContextValue> = {},
  turnstileSiteKey: string | null = null,
) {
  const value: AuthContextValue = {
    session: null,
    user: null,
    loading: false,
    configured: true,
    passwordRecovery: false,
    signIn: vi.fn().mockResolvedValue({ error: null }),
    signUp: vi.fn().mockResolvedValue({ error: null, needsEmailConfirmation: true }),
    requestPasswordReset: vi.fn().mockResolvedValue({ error: null }),
    updatePassword: vi.fn().mockResolvedValue({ error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    ...overrides,
  };

  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter>
        <AuthPage turnstileSiteKey={turnstileSiteKey} />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  return value;
}

describe('AuthPage', () => {
  beforeEach(() => {
    resetSpy.mockClear();
  });

  it('shows setup notice when Supabase env vars are missing', () => {
    renderAuthPage({ configured: false });
    expect(screen.getByText('Supabase is not configured yet')).toBeInTheDocument();
  });

  it('validates email and password before calling signIn', async () => {
    const ctx = renderAuthPage();
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'bad-email' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a valid email address.');
    expect(ctx.signIn).not.toHaveBeenCalled();
  });

  it('calls signIn and displays auth errors', async () => {
    const signIn = vi.fn().mockResolvedValue({ error: 'Incorrect email or password.' });
    renderAuthPage({ signIn });

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() =>
      expect(signIn).toHaveBeenCalledWith('user@example.com', 'secret12', undefined),
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Incorrect email or password.');
  });

  it('switches to Create account and shows email confirmation notice', async () => {
    const ctx = renderAuthPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Create account' }));

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'new@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() =>
      expect(ctx.signUp).toHaveBeenCalledWith('new@example.com', 'secret12', undefined),
    );
    expect(screen.getByRole('status')).toHaveTextContent('Account created.');
  });

  it('blocks signIn when Turnstile is enabled and token is missing', async () => {
    const ctx = renderAuthPage({}, '0x4AAAAAAATestKey');
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Complete the security verification before continuing.',
    );
    expect(ctx.signIn).not.toHaveBeenCalled();
  });

  it('passes Turnstile token on signIn, resets widget after attempt, and prevents reuse', async () => {
    const signIn = vi.fn().mockResolvedValue({ error: 'Security check failed or expired.' });
    renderAuthPage({ signIn }, '0x4AAAAAAATestKey');

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Pass Turnstile' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() =>
      expect(signIn).toHaveBeenCalledWith('user@example.com', 'secret12', 'valid-captcha-token'),
    );
    expect(resetSpy).toHaveBeenCalledTimes(1);

    // Second submit without re-solving Turnstile must be blocked (no token reuse)
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Complete the security verification before continuing.',
    );
    expect(signIn).toHaveBeenCalledTimes(1);
  });

  it('clears token and blocks submit when Turnstile expires or errors', async () => {
    const ctx = renderAuthPage({}, '0x4AAAAAAATestKey');
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret12' } });

    fireEvent.click(screen.getByRole('button', { name: 'Pass Turnstile' }));
    fireEvent.click(screen.getByRole('button', { name: 'Expire Turnstile' }));
    expect(screen.getByText('Security check expired. Please verify again.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(ctx.signIn).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Pass Turnstile' }));
    fireEvent.click(screen.getByRole('button', { name: 'Error Turnstile' }));
    expect(screen.getByText('Security check could not load. Please retry.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(ctx.signIn).not.toHaveBeenCalled();
  });

  it('protects password reset requests with Turnstile and handles recovery completion', async () => {
    const ctx = renderAuthPage({}, '0x4AAAAAAATestKey');
    fireEvent.click(screen.getByRole('button', { name: 'Forgot password?' }));
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } });

    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));
    expect(ctx.requestPasswordReset).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Pass Turnstile' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send reset link' }));

    await waitFor(() =>
      expect(ctx.requestPasswordReset).toHaveBeenCalledWith(
        'user@example.com',
        'valid-captcha-token',
      ),
    );
    expect(await screen.findByRole('status')).toHaveTextContent('Password reset link sent');
  });

  it('renders password update form during recovery session', async () => {
    const updatePassword = vi.fn().mockResolvedValue({ error: null });
    renderAuthPage({
      user: { id: 'u1' } as NonNullable<AuthContextValue['user']>,
      passwordRecovery: true,
      updatePassword,
    });

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'newsecret1' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'newsecret1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));

    await waitFor(() => expect(updatePassword).toHaveBeenCalledWith('newsecret1'));
  });
});
