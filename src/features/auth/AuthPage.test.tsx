import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from './authContext';
import { AuthPage } from './AuthPage';

function renderAuthPage(overrides: Partial<AuthContextValue> = {}) {
  const value: AuthContextValue = {
    session: null,
    user: null,
    loading: false,
    configured: true,
    signIn: vi.fn().mockResolvedValue({ error: null }),
    signUp: vi.fn().mockResolvedValue({ error: null, needsEmailConfirmation: true }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    ...overrides,
  };

  render(
    <AuthContext.Provider value={value}>
      <MemoryRouter>
        <AuthPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  return value;
}

describe('AuthPage', () => {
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

    await waitFor(() => expect(signIn).toHaveBeenCalledWith('user@example.com', 'secret12'));
    expect(screen.getByRole('alert')).toHaveTextContent('Incorrect email or password.');
  });

  it('switches to Create account and shows email confirmation notice', async () => {
    const ctx = renderAuthPage();
    fireEvent.click(screen.getByRole('tab', { name: 'Create account' }));

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'new@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => expect(ctx.signUp).toHaveBeenCalledWith('new@example.com', 'secret12'));
    expect(screen.getByRole('status')).toHaveTextContent('Account created.');
  });
});
