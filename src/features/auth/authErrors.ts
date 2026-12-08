interface ErrorLike {
  message?: string;
  code?: string;
  status?: number;
}

export function mapAuthError(error: unknown): string {
  const err = (typeof error === 'object' && error !== null ? error : {}) as ErrorLike;
  const code = (err.code ?? '').toLowerCase();
  const msg = (err.message ?? '').toLowerCase();

  if (
    err.status === 429 ||
    code.includes('rate_limit') ||
    msg.includes('rate limit') ||
    msg.includes('too many requests')
  ) {
    return 'Too many attempts right now. Please wait a minute before trying again.';
  }

  if (code === 'invalid_credentials' || msg.includes('invalid login credentials')) {
    return 'Incorrect email or password.';
  }

  if (code === 'email_not_confirmed' || msg.includes('email not confirmed')) {
    return 'Please confirm your email before signing in (or disable Confirm email in Supabase dev settings).';
  }

  if (code === 'user_already_exists' || msg.includes('already registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }

  if (code === 'weak_password' || msg.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.';
  }

  if (code.includes('captcha') || msg.includes('captcha') || msg.includes('turnstile')) {
    return 'Security check failed or expired. Complete verification and try again.';
  }

  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return 'Could not reach Supabase. Check your internet connection and try again.';
  }

  return err.message && err.message.trim().length > 0
    ? err.message
    : 'Authentication failed. Please try again.';
}
