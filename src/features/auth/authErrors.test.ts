import { describe, expect, it } from 'vitest';
import { mapAuthError } from './authErrors';

describe('mapAuthError', () => {
  it('maps rate limit errors to a friendly cooldown message', () => {
    expect(mapAuthError({ status: 429, message: 'Too many requests' })).toContain(
      'Too many attempts',
    );
    expect(mapAuthError({ code: 'over_email_send_rate_limit' })).toContain('Too many attempts');
  });

  it('maps invalid credentials', () => {
    expect(mapAuthError({ message: 'Invalid login credentials' })).toBe(
      'Incorrect email or password.',
    );
  });

  it('maps unconfirmed email errors with dev note', () => {
    expect(mapAuthError({ code: 'email_not_confirmed' })).toContain('Confirm email');
  });

  it('maps already-registered and weak password errors', () => {
    expect(mapAuthError({ code: 'user_already_exists' })).toContain('already exists');
    expect(mapAuthError({ code: 'weak_password' })).toContain('at least 6 characters');
  });

  it('maps invalid or expired captcha errors cleanly', () => {
    expect(mapAuthError({ code: 'captcha_failed' })).toContain('Security check failed');
    expect(mapAuthError({ message: 'captcha verification process failed' })).toContain(
      'Security check failed',
    );
  });

  it('maps network errors and unknown values safely', () => {
    expect(mapAuthError({ message: 'Failed to fetch' })).toContain('internet connection');
    expect(mapAuthError(null)).toBe('Authentication failed. Please try again.');
  });
});
