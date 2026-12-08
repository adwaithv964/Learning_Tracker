import { createContext, useContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';

export interface AuthActionResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
}

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  configured: boolean;
  passwordRecovery?: boolean;
  signIn: (email: string, password: string, captchaToken?: string) => Promise<AuthActionResult>;
  signUp: (email: string, password: string, captchaToken?: string) => Promise<AuthActionResult>;
  requestPasswordReset?: (email: string, captchaToken?: string) => Promise<AuthActionResult>;
  updatePassword?: (newPassword: string) => Promise<AuthActionResult>;
  signOut: () => Promise<AuthActionResult>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
