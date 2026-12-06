import { z } from 'zod';
import { isoDateSchema, type IsoDate } from '../date';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows } from './helpers';

export const dailyPlanSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  plan_date: isoDateSchema,
  priorities: z.array(z.string()),
  energy: z.number().int().min(1).max(5).nullable(),
  focus: z.number().int().min(1).max(5).nullable(),
  learned: z.string().nullable(),
  own_words: z.string().nullable(),
  doubts: z.string().nullable(),
  reviewed_at: z.string().nullable(),
  updated_at: z.string(),
});

export type DailyPlan = z.infer<typeof dailyPlanSchema>;

export const upsertDailyPlanSchema = z.object({
  plan_date: isoDateSchema,
  priorities: z.array(z.string()).max(3).optional(),
  energy: z.number().int().min(1).max(5).nullable().optional(),
  focus: z.number().int().min(1).max(5).nullable().optional(),
  learned: z.string().nullable().optional(),
  own_words: z.string().nullable().optional(),
  doubts: z.string().nullable().optional(),
  reviewed_at: z.string().nullable().optional(),
});

export type UpsertDailyPlanInput = z.input<typeof upsertDailyPlanSchema>;

export async function getDailyPlan(userId: string, planDate: IsoDate): Promise<DailyPlan | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('daily_plans')
    .select('*')
    .eq('user_id', userId)
    .eq('plan_date', planDate)
    .maybeSingle();

  if (error) throw normalizeDbError(error);
  return data ? parseRow(dailyPlanSchema, data) : null;
}

export async function listDailyPlans(
  userId: string,
  fromDate: IsoDate,
  toDate: IsoDate,
): Promise<DailyPlan[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('daily_plans')
    .select('*')
    .eq('user_id', userId)
    .gte('plan_date', fromDate)
    .lte('plan_date', toDate)
    .order('plan_date', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(dailyPlanSchema, data);
}

export async function upsertDailyPlan(
  userId: string,
  input: UpsertDailyPlanInput,
): Promise<DailyPlan> {
  const payload = upsertDailyPlanSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('daily_plans')
    .upsert({ user_id: userId, ...payload }, { onConflict: 'user_id,plan_date' })
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(dailyPlanSchema, data);
}

export async function deleteDailyPlan(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('daily_plans').delete().eq('id', id);
  if (error) throw normalizeDbError(error);
}
