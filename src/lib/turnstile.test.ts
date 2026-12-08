import { describe, expect, it } from 'vitest';
import { resolveTurnstileConfig } from './turnstile';

describe('resolveTurnstileConfig', () => {
  it('returns disabled config when site key is missing or whitespace', () => {
    expect(resolveTurnstileConfig(undefined)).toEqual({ enabled: false, siteKey: null });
    expect(resolveTurnstileConfig('')).toEqual({ enabled: false, siteKey: null });
    expect(resolveTurnstileConfig('   ')).toEqual({ enabled: false, siteKey: null });
  });

  it('trims and enables config when site key is provided', () => {
    expect(resolveTurnstileConfig(' 0x4AAAAAAA_site_key ')).toEqual({
      enabled: true,
      siteKey: '0x4AAAAAAA_site_key',
    });
  });
});
