import { z } from 'zod';
import { isoDateSchema, type IsoDate } from '../date';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows } from './helpers';

export const habitLogSchema = z.object({
  habit_id: z.string().uuid(),
  user_id: z.string().uuid(),
  log_date: isoDateSchema,
  done: z.boolean(),
  updated_at: z.string(),
});

export type HabitLog = z.infer<typeof habitLogSchema>;

export const upsertHabitLogSchema = z.object({
  habit_id: z.string().uuid(),
  log_date: isoDateSchema,
  done: z.boolean(),
});

export type UpsertHabitLogInput = z.input<typeof upsertHabitLogSchema>;

export async function listHabitLogsInRange(
  userId: string,
  fromDate: IsoDate,
  toDate: IsoDate,
): Promise<HabitLog[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('habit_logs')
    .select('*')
    .eq('user_id', userId)
    .gte('log_date', fromDate)
    .lte('log_date', toDate)
    .order('log_date', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(habitLogSchema, data);
}

export async function upsertHabitLog(
  userId: string,
  input: UpsertHabitLogInput,
): Promise<HabitLog> {
  const payload = upsertHabitLogSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('habit_logs')
    .upsert({ user_id: userId, ...payload }, { onConflict: 'habit_id,log_date' })
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(habitLogSchema, data);
}

export async function deleteHabitLog(habitId: string, logDate: IsoDate): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('habit_logs')
    .delete()
    .eq('habit_id', habitId)
    .eq('log_date', logDate);

  if (error) throw normalizeDbError(error);
}
