import { z } from 'zod';
import { isoDateSchema } from '../date';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows } from './helpers';

export const resourceStatusSchema = z.enum(['todo', 'active', 'paused', 'done']);
export type ResourceStatus = z.infer<typeof resourceStatusSchema>;

export const resourceSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  title: z.string().min(1),
  category: z.string().min(1),
  provider: z.string().nullable(),
  url: z.string().nullable(),
  phase: z.number().int().min(1).max(4),
  status: resourceStatusSchema,
  notes: z.string().nullable(),
  sort: z.number().int(),
  done_at: isoDateSchema.nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Resource = z.infer<typeof resourceSchema>;

const safeHttpUrlSchema = z
  .string()
  .trim()
  .refine((val) => {
    try {
      const u = new URL(val);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'URL must start with http:// or https://');

export const createResourceSchema = z.object({
  title: z.string().trim().min(1),
  category: z.string().trim().min(1).default('other'),
  provider: z.string().trim().nullable().optional(),
  url: safeHttpUrlSchema.nullable().optional(),
  phase: z.number().int().min(1).max(4).default(1),
  status: resourceStatusSchema.default('todo'),
  notes: z.string().nullable().optional(),
  sort: z.number().int().default(0),
});

export type CreateResourceInput = z.input<typeof createResourceSchema>;

export const updateResourceSchema = createResourceSchema.partial().extend({
  done_at: isoDateSchema.nullable().optional(),
});

export type UpdateResourceInput = z.input<typeof updateResourceSchema>;

export async function listResources(userId: string): Promise<Resource[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('resources')
    .select('*')
    .eq('user_id', userId)
    .order('phase', { ascending: true })
    .order('sort', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(resourceSchema, data);
}

export async function createResource(
  userId: string,
  input: CreateResourceInput,
): Promise<Resource> {
  const payload = createResourceSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('resources')
    .insert({ user_id: userId, ...payload })
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(resourceSchema, data);
}

export async function createResourcesBulk(
  userId: string,
  inputs: CreateResourceInput[],
): Promise<Resource[]> {
  const rows = inputs.map((item) => ({ user_id: userId, ...createResourceSchema.parse(item) }));
  if (rows.length === 0) return [];
  const client = getSupabaseClient();
  const { data, error } = await client.from('resources').insert(rows).select('*');

  if (error) throw normalizeDbError(error);
  return parseRows(resourceSchema, data);
}

export async function updateResource(id: string, input: UpdateResourceInput): Promise<Resource> {
  const payload = updateResourceSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('resources')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(resourceSchema, data);
}

export async function deleteResource(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('resources').delete().eq('id', id);
  if (error) throw normalizeDbError(error);
}
