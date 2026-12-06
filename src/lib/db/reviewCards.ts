import { z } from 'zod';
import { isoDateSchema, type IsoDate } from '../date';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows } from './helpers';

export const reviewCardSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  resource_id: z.string().uuid().nullable(),
  front: z.string().min(1),
  back: z.string().min(1),
  stage: z.number().int().min(0).max(5),
  due_date: isoDateSchema,
  last_reviewed: isoDateSchema.nullable(),
  source_plan_date: isoDateSchema.nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type ReviewCard = z.infer<typeof reviewCardSchema>;

export const createReviewCardSchema = z.object({
  resource_id: z.string().uuid().nullable().optional(),
  front: z.string().trim().min(1),
  back: z.string().trim().min(1),
  stage: z.number().int().min(0).max(5).default(0),
  due_date: isoDateSchema,
  source_plan_date: isoDateSchema.nullable().optional(),
});

export type CreateReviewCardInput = z.input<typeof createReviewCardSchema>;

export const updateReviewCardSchema = createReviewCardSchema.partial().extend({
  last_reviewed: isoDateSchema.nullable().optional(),
});

export type UpdateReviewCardInput = z.input<typeof updateReviewCardSchema>;

export async function listDueCards(
  userId: string,
  today: IsoDate,
  limit = 20,
): Promise<ReviewCard[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('review_cards')
    .select('*')
    .eq('user_id', userId)
    .lte('due_date', today)
    .lt('stage', 5)
    .order('due_date', { ascending: true })
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error) throw normalizeDbError(error);
  return parseRows(reviewCardSchema, data);
}

export async function listAllCards(userId: string): Promise<ReviewCard[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('review_cards')
    .select('*')
    .eq('user_id', userId)
    .order('due_date', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(reviewCardSchema, data);
}

export async function createReviewCards(
  userId: string,
  inputs: CreateReviewCardInput[],
): Promise<ReviewCard[]> {
  const rows = inputs.map((item) => ({ user_id: userId, ...createReviewCardSchema.parse(item) }));
  if (rows.length === 0) return [];
  const client = getSupabaseClient();
  const { data, error } = await client.from('review_cards').insert(rows).select('*');

  if (error) throw normalizeDbError(error);
  return parseRows(reviewCardSchema, data);
}

export async function updateReviewCard(
  id: string,
  input: UpdateReviewCardInput,
): Promise<ReviewCard> {
  const payload = updateReviewCardSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('review_cards')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(reviewCardSchema, data);
}

export async function deleteReviewCard(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('review_cards').delete().eq('id', id);
  if (error) throw normalizeDbError(error);
}
