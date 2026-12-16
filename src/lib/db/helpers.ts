import { z } from 'zod';

export function parseRow<T>(schema: z.ZodType<T>, data: unknown): T {
  return schema.parse(data);
}

export function parseRows<T>(schema: z.ZodType<T>, data: unknown): T[] {
  return z.array(schema).parse(data ?? []);
}

export function normalizeDbError(error: unknown): Error {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : 'Database request failed.';

  if (
    rawMessage.includes('schema cache') &&
    (rawMessage.includes('pomodoro_minutes') ||
      rawMessage.includes('today_layout') ||
      rawMessage.includes('source'))
  ) {
    return new Error(
      'Database update needed: run supabase/migrations/003_quick_capture.sql in Supabase SQL Editor.',
    );
  }

  return error instanceof Error ? error : new Error(rawMessage);
}

export const pgTimeSchema = z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Expected HH:MM time');
