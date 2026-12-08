import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { queryClient } from '../../app/queryClient';
import { ensureUserSettings } from '../../lib/db/userSettings';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { AuthContext, type AuthActionResult } from './authContext';
import { mapAuthError } from './authErrors';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const ensuredUserIdRef = useRef<string | null>(null);

  const syncUserSettings = useCallback(async (nextSession: Session | null) => {
    const userId = nextSession?.user.id ?? null;
    if (!userId) {
      ensuredUserIdRef.current = null;
      return;
    }
    if (ensuredUserIdRef.current === userId) return;
    ensuredUserIdRef.current = userId;
    try {
      await ensureUserSettings(userId);
    } catch {
      ensuredUserIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setLoading(false);
      void syncUserSettings(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true);
      } else if (event === 'SIGNED_OUT') {
        setPasswordRecovery(false);
      }
      void syncUserSettings(nextSession);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [syncUserSettings]);

  const signIn = useCallback(
    async (email: string, password: string, captchaToken?: string): Promise<AuthActionResult> => {
      if (!supabase) return { error: 'Supabase is not configured.' };
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: captchaToken ? { captchaToken } : undefined,
      });
      if (error) return { error: mapAuthError(error) };
      if (data.session) await syncUserSettings(data.session);
      return { error: null };
    },
    [syncUserSettings],
  );

  const signUp = useCallback(
    async (email: string, password: string, captchaToken?: string): Promise<AuthActionResult> => {
      if (!supabase) return { error: 'Supabase is not configured.' };
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          ...(captchaToken ? { captchaToken } : {}),
        },
      });
      if (error) return { error: mapAuthError(error) };
      if (data.session) {
        await syncUserSettings(data.session);
        return { error: null, needsEmailConfirmation: false };
      }
      return { error: null, needsEmailConfirmation: true };
    },
    [syncUserSettings],
  );

  const requestPasswordReset = useCallback(
    async (email: string, captchaToken?: string): Promise<AuthActionResult> => {
      if (!supabase) return { error: 'Supabase is not configured.' };
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
        ...(captchaToken ? { captchaToken } : {}),
      });
      if (error) return { error: mapAuthError(error) };
      return { error: null };
    },
    [],
  );

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { error: mapAuthError(error) };
    setPasswordRecovery(false);
    return { error: null };
  }, []);

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) return { error: null };
    const { error } = await supabase.auth.signOut();
    if (error) return { error: mapAuthError(error) };
    setPasswordRecovery(false);
    ensuredUserIdRef.current = null;
    queryClient.clear();
    return { error: null };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        configured: isSupabaseConfigured,
        passwordRecovery,
        signIn,
        signUp,
        requestPasswordReset,
        updatePassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
