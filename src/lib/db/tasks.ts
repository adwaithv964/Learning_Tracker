import { z } from 'zod';
import { isoDateSchema, type IsoDate } from '../date';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows, pgTimeSchema } from './helpers';

export const taskStatusSchema = z.enum(['todo', 'done', 'moved', 'skipped']);
export type TaskStatus = z.infer<typeof taskStatusSchema>;

export const taskSourceSchema = z.enum(['planned', 'quick']);
export type TaskSource = z.infer<typeof taskSourceSchema>;

export const taskSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  plan_date: isoDateSchema,
  resource_id: z.string().uuid().nullable(),
  title: z.string().min(1),
  planned_start: pgTimeSchema.nullable(),
  planned_minutes: z.number().int().min(1),
  status: taskStatusSchema,
  done_at: z.string().nullable(),
  moved_from: z.string().uuid().nullable(),
  source: taskSourceSchema.default('planned'),
  sort: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Task = z.infer<typeof taskSchema>;

export const createTaskSchema = z.object({
  plan_date: isoDateSchema,
  resource_id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(1),
  planned_start: pgTimeSchema.nullable().optional(),
  planned_minutes: z.number().int().min(1).max(600).default(25),
  status: taskStatusSchema.default('todo'),
  done_at: z.string().nullable().optional(),
  moved_from: z.string().uuid().nullable().optional(),
  source: taskSourceSchema.default('planned'),
  sort: z.number().int().default(0),
});

export type CreateTaskInput = z.input<typeof createTaskSchema>;

export const updateTaskSchema = createTaskSchema.partial().extend({
  done_at: z.string().nullable().optional(),
});

export type UpdateTaskInput = z.input<typeof updateTaskSchema>;

export async function listTasksByDate(userId: string, planDate: IsoDate): Promise<Task[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .eq('plan_date', planDate)
    .order('sort', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(taskSchema, data);
}

export async function listTasksInRange(
  userId: string,
  fromDate: IsoDate,
  toDate: IsoDate,
): Promise<Task[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .gte('plan_date', fromDate)
    .lte('plan_date', toDate)
    .order('plan_date', { ascending: true })
    .order('sort', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(taskSchema, data);
}

export async function createTask(userId: string, input: CreateTaskInput): Promise<Task> {
  const payload = createTaskSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('tasks')
    .insert({ user_id: userId, ...payload })
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(taskSchema, data);
}

export async function createTasksBulk(userId: string, inputs: CreateTaskInput[]): Promise<Task[]> {
  const rows = inputs.map((item) => ({ user_id: userId, ...createTaskSchema.parse(item) }));
  if (rows.length === 0) return [];
  const client = getSupabaseClient();
  const { data, error } = await client.from('tasks').insert(rows).select('*');

  if (error) throw normalizeDbError(error);
  return parseRows(taskSchema, data);
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  const payload = updateTaskSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('tasks')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(taskSchema, data);
}

export async function markTasksMoved(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const client = getSupabaseClient();
  const { error } = await client.from('tasks').update({ status: 'moved' }).in('id', ids);
  if (error) throw normalizeDbError(error);
}

export async function deleteTask(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('tasks').delete().eq('id', id);
  if (error) throw normalizeDbError(error);
}
