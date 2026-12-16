import { z } from 'zod';
import {
  MAX_POMODORO_MINUTES,
  MIN_POMODORO_MINUTES,
} from '../logic/pomodoro';
import { todayCardLayoutItemSchema } from '../logic/todayLayout';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, pgTimeSchema } from './helpers';

export const userSettingsSchema = z.object({
  user_id: z.string().uuid(),
  theme: z.enum(['light', 'dark', 'system']),
  timezone: z.string().min(1),
  max_active: z.number().int().min(1).max(10),
  plan_reminder: pgTimeSchema.nullable(),
  review_reminder: pgTimeSchema.nullable(),
  daily_card_limit: z.number().int().min(1).max(200),
  pomodoro_minutes: z
    .number()
    .int()
    .min(MIN_POMODORO_MINUTES)
    .max(MAX_POMODORO_MINUTES)
    .optional(),
  today_layout: z.array(todayCardLayoutItemSchema).nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserSettings = z.infer<typeof userSettingsSchema>;

export const updateUserSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  timezone: z.string().min(1).optional(),
  max_active: z.number().int().min(1).max(10).optional(),
  plan_reminder: pgTimeSchema.nullable().optional(),
  review_reminder: pgTimeSchema.nullable().optional(),
  daily_card_limit: z.number().int().min(1).max(200).optional(),
  pomodoro_minutes: z
    .number()
    .int()
    .min(MIN_POMODORO_MINUTES)
    .max(MAX_POMODORO_MINUTES)
    .optional(),
  today_layout: z.array(todayCardLayoutItemSchema).nullable().optional(),
});

export type UpdateUserSettingsInput = z.infer<typeof updateUserSettingsSchema>;

export async function getUserSettings(userId: string): Promise<UserSettings | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw normalizeDbError(error);
  return data ? parseRow(userSettingsSchema, data) : null;
}

export async function ensureUserSettings(userId: string): Promise<UserSettings> {
  const existing = await getUserSettings(userId);
  if (existing) return existing;

  const client = getSupabaseClient();
  const { error: upsertError } = await client
    .from('user_settings')
    .upsert({ user_id: userId }, { onConflict: 'user_id', ignoreDuplicates: true });

  if (upsertError) throw normalizeDbError(upsertError);

  const { data: created, error: fetchError } = await client
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (fetchError) throw normalizeDbError(fetchError);
  return parseRow(userSettingsSchema, created);
}

export async function updateUserSettings(
  userId: string,
  input: UpdateUserSettingsInput,
): Promise<UserSettings> {
  const payload = updateUserSettingsSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('user_settings')
    .update(payload)
    .eq('user_id', userId)
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(userSettingsSchema, data);
}
