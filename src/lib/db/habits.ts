import { z } from 'zod';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows } from './helpers';

export const habitSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  name: z.string().min(1),
  sort: z.number().int(),
  archived: z.boolean(),
  updated_at: z.string(),
});

export type Habit = z.infer<typeof habitSchema>;

export const createHabitSchema = z.object({
  name: z.string().trim().min(1),
  sort: z.number().int().default(0),
  archived: z.boolean().default(false),
});

export type CreateHabitInput = z.input<typeof createHabitSchema>;

export const updateHabitSchema = createHabitSchema.partial();
export type UpdateHabitInput = z.input<typeof updateHabitSchema>;

export async function listHabits(userId: string): Promise<Habit[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('habits')
    .select('*')
    .eq('user_id', userId)
    .order('sort', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(habitSchema, data);
}

export async function createHabit(userId: string, input: CreateHabitInput): Promise<Habit> {
  const payload = createHabitSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('habits')
    .insert({ user_id: userId, ...payload })
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(habitSchema, data);
}

export async function createHabitsBulk(
  userId: string,
  inputs: CreateHabitInput[],
): Promise<Habit[]> {
  const rows = inputs.map((item) => ({ user_id: userId, ...createHabitSchema.parse(item) }));
  if (rows.length === 0) return [];
  const client = getSupabaseClient();
  const { data, error } = await client.from('habits').insert(rows).select('*');

  if (error) throw normalizeDbError(error);
  return parseRows(habitSchema, data);
}

export async function updateHabit(id: string, input: UpdateHabitInput): Promise<Habit> {
  const payload = updateHabitSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('habits')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(habitSchema, data);
}

export async function deleteHabit(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('habits').delete().eq('id', id);
  if (error) throw normalizeDbError(error);
}
