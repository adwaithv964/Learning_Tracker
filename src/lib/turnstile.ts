import { z } from 'zod';

const turnstileEnvSchema = z.object({
  VITE_TURNSTILE_SITE_KEY: z.string().trim().min(1),
});

export interface TurnstileConfig {
  enabled: boolean;
  siteKey: string | null;
}

export function resolveTurnstileConfig(rawSiteKey: unknown): TurnstileConfig {
  const parsed = turnstileEnvSchema.safeParse({ VITE_TURNSTILE_SITE_KEY: rawSiteKey });
  return parsed.success
    ? { enabled: true, siteKey: parsed.data.VITE_TURNSTILE_SITE_KEY }
    : { enabled: false, siteKey: null };
}

export const turnstileConfig = resolveTurnstileConfig(import.meta.env.VITE_TURNSTILE_SITE_KEY);
