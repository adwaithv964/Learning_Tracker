import { z } from 'zod';
import { isoDateSchema, type IsoDate } from '../date';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRows } from './helpers';

export const dailyStatSchema = z.object({
  user_id: z.string().uuid(),
  day: isoDateSchema,
  minutes: z.number().int().min(0),
  tasks_done: z.number().int().min(0),
  tasks_total: z.number().int().min(0),
  quick_done: z.number().int().min(0).default(0),
});

export type DailyStat = z.infer<typeof dailyStatSchema>;

export async function listDailyStats(
  userId: string,
  fromDate: IsoDate,
  toDate: IsoDate,
): Promise<DailyStat[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('v_daily_stats')
    .select('*')
    .eq('user_id', userId)
    .gte('day', fromDate)
    .lte('day', toDate)
    .order('day', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(dailyStatSchema, data);
}
