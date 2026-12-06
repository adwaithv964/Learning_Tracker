import { z } from 'zod';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows } from './helpers';

export const resourceStepSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  resource_id: z.string().uuid(),
  title: z.string().min(1),
  done: z.boolean(),
  sort: z.number().int(),
  updated_at: z.string(),
});

export type ResourceStep = z.infer<typeof resourceStepSchema>;

export const createResourceStepSchema = z.object({
  resource_id: z.string().uuid(),
  title: z.string().trim().min(1),
  done: z.boolean().default(false),
  sort: z.number().int().default(0),
});

export type CreateResourceStepInput = z.input<typeof createResourceStepSchema>;

export const updateResourceStepSchema = z.object({
  title: z.string().trim().min(1).optional(),
  done: z.boolean().optional(),
  sort: z.number().int().optional(),
});

export type UpdateResourceStepInput = z.input<typeof updateResourceStepSchema>;

export async function listResourceSteps(
  userId: string,
  resourceId?: string,
): Promise<ResourceStep[]> {
  const client = getSupabaseClient();
  let query = client
    .from('resource_steps')
    .select('*')
    .eq('user_id', userId)
    .order('sort', { ascending: true });

  if (resourceId) {
    query = query.eq('resource_id', resourceId);
  }

  const { data, error } = await query;
  if (error) throw normalizeDbError(error);
  return parseRows(resourceStepSchema, data);
}

export async function createResourceStep(
  userId: string,
  input: CreateResourceStepInput,
): Promise<ResourceStep> {
  const payload = createResourceStepSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('resource_steps')
    .insert({ user_id: userId, ...payload })
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(resourceStepSchema, data);
}

export async function updateResourceStep(
  id: string,
  input: UpdateResourceStepInput,
): Promise<ResourceStep> {
  const payload = updateResourceStepSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('resource_steps')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(resourceStepSchema, data);
}

export async function deleteResourceStep(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('resource_steps').delete().eq('id', id);
  if (error) throw normalizeDbError(error);
}
