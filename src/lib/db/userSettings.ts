import { z } from 'zod';
import { getSupabaseClient } from '../supabase';

export const userSettingsSchema = z.object({
  user_id: z.string().uuid(),
  theme: z.enum(['light', 'dark', 'system']),
  timezone: z.string().min(1),
  max_active: z.number().int().min(1),
  plan_reminder: z.string().nullable(),
  review_reminder: z.string().nullable(),
  daily_card_limit: z.number().int().min(1),
  created_at: z.string(),
  updated_at: z.string(),
});

export type UserSettings = z.infer<typeof userSettingsSchema>;

export async function ensureUserSettings(userId: string): Promise<UserSettings> {
  const client = getSupabaseClient();

  const { data: existing, error: selectError } = await client
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (selectError) {
    throw selectError;
  }

  if (existing) {
    return userSettingsSchema.parse(existing);
  }

  const { error: upsertError } = await client
    .from('user_settings')
    .upsert({ user_id: userId }, { onConflict: 'user_id', ignoreDuplicates: true });

  if (upsertError) {
    throw upsertError;
  }

  const { data: created, error: fetchError } = await client
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (fetchError) {
    throw fetchError;
  }

  return userSettingsSchema.parse(created);
}
