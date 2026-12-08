import { z } from 'zod';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows } from './helpers';

export const pushSubscriptionSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  endpoint: z.string().url(),
  keys: z.record(z.string(), z.unknown()),
  created_at: z.string(),
  updated_at: z.string(),
});

export type PushSubscriptionRow = z.infer<typeof pushSubscriptionSchema>;

export const upsertPushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.record(z.string(), z.unknown()),
});

export type UpsertPushSubscriptionInput = z.input<typeof upsertPushSubscriptionSchema>;

export async function listPushSubscriptions(userId: string): Promise<PushSubscriptionRow[]> {
  const client = getSupabaseClient();
  const { data, error } = await client.from('push_subscriptions').select('*').eq('user_id', userId);

  if (error) throw normalizeDbError(error);
  return parseRows(pushSubscriptionSchema, data);
}

export async function upsertPushSubscription(
  userId: string,
  input: UpsertPushSubscriptionInput,
): Promise<PushSubscriptionRow> {
  const payload = upsertPushSubscriptionSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('push_subscriptions')
    .upsert({ user_id: userId, ...payload }, { onConflict: 'endpoint' })
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(pushSubscriptionSchema, data);
}

export async function deletePushSubscription(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('push_subscriptions').delete().eq('id', id);
  if (error) throw normalizeDbError(error);
}

export async function deletePushSubscriptionByEndpoint(
  userId: string,
  endpoint: string,
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('push_subscriptions')
    .delete()
    .eq('user_id', userId)
    .eq('endpoint', endpoint);
  if (error) throw normalizeDbError(error);
}
