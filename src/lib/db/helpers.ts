import { z } from 'zod';

export function parseRow<T>(schema: z.ZodType<T>, data: unknown): T {
  return schema.parse(data);
}

export function parseRows<T>(schema: z.ZodType<T>, data: unknown): T[] {
  return z.array(schema).parse(data ?? []);
}

export function normalizeDbError(error: unknown): Error {
  if (error instanceof Error) return error;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const msg = String((error as { message: unknown }).message);
    return new Error(msg);
  }
  return new Error('Database request failed.');
}

export const pgTimeSchema = z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, 'Expected HH:MM time');
