import { z } from 'zod';
import { isoDateSchema, type IsoDate } from '../date';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows } from './helpers';

export const reviewResultSchema = z.enum(['got_it', 'again']);
export type ReviewResult = z.infer<typeof reviewResultSchema>;

export const reviewLogSchema = z.object({
  id: z.string().uuid(),
  card_id: z.string().uuid(),
  user_id: z.string().uuid(),
  reviewed_on: isoDateSchema,
  result: reviewResultSchema,
  stage_before: z.number().int().min(0).max(5),
  stage_after: z.number().int().min(0).max(5),
  created_at: z.string(),
});

export type ReviewLog = z.infer<typeof reviewLogSchema>;

export const createReviewLogSchema = z.object({
  card_id: z.string().uuid(),
  reviewed_on: isoDateSchema,
  result: reviewResultSchema,
  stage_before: z.number().int().min(0).max(5),
  stage_after: z.number().int().min(0).max(5),
});

export type CreateReviewLogInput = z.input<typeof createReviewLogSchema>;

export async function listReviewLogsInRange(
  userId: string,
  fromDate: IsoDate,
  toDate: IsoDate,
): Promise<ReviewLog[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('review_logs')
    .select('*')
    .eq('user_id', userId)
    .gte('reviewed_on', fromDate)
    .lte('reviewed_on', toDate)
    .order('reviewed_on', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(reviewLogSchema, data);
}

export async function createReviewLog(
  userId: string,
  input: CreateReviewLogInput,
): Promise<ReviewLog> {
  const payload = createReviewLogSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('review_logs')
    .insert({ user_id: userId, ...payload })
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(reviewLogSchema, data);
}
