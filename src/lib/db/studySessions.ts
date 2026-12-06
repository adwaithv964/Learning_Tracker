import { z } from 'zod';
import { isoDateSchema, type IsoDate } from '../date';
import { getSupabaseClient } from '../supabase';
import { normalizeDbError, parseRow, parseRows } from './helpers';

export const sessionKindSchema = z.enum(['pomodoro', 'manual']);
export type SessionKind = z.infer<typeof sessionKindSchema>;

export const studySessionSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  resource_id: z.string().uuid().nullable(),
  task_id: z.string().uuid().nullable(),
  session_date: isoDateSchema,
  minutes: z.number().int().min(1),
  kind: sessionKindSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

export type StudySession = z.infer<typeof studySessionSchema>;

export const createStudySessionSchema = z.object({
  resource_id: z.string().uuid().nullable().optional(),
  task_id: z.string().uuid().nullable().optional(),
  session_date: isoDateSchema,
  minutes: z.number().int().min(1).max(1440),
  kind: sessionKindSchema.default('manual'),
});

export type CreateStudySessionInput = z.input<typeof createStudySessionSchema>;

export const updateStudySessionSchema = createStudySessionSchema.partial();
export type UpdateStudySessionInput = z.input<typeof updateStudySessionSchema>;

export async function listAllStudySessions(userId: string): Promise<StudySession[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('study_sessions')
    .select('*')
    .eq('user_id', userId)
    .order('session_date', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(studySessionSchema, data);
}

export async function listSessionsByDate(
  userId: string,
  sessionDate: IsoDate,
): Promise<StudySession[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('study_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('session_date', sessionDate)
    .order('created_at', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(studySessionSchema, data);
}

export async function listSessionsInRange(
  userId: string,
  fromDate: IsoDate,
  toDate: IsoDate,
): Promise<StudySession[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('study_sessions')
    .select('*')
    .eq('user_id', userId)
    .gte('session_date', fromDate)
    .lte('session_date', toDate)
    .order('session_date', { ascending: true });

  if (error) throw normalizeDbError(error);
  return parseRows(studySessionSchema, data);
}

export async function createStudySession(
  userId: string,
  input: CreateStudySessionInput,
): Promise<StudySession> {
  const payload = createStudySessionSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('study_sessions')
    .insert({ user_id: userId, ...payload })
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(studySessionSchema, data);
}

export async function updateStudySession(
  id: string,
  input: UpdateStudySessionInput,
): Promise<StudySession> {
  const payload = updateStudySessionSchema.parse(input);
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('study_sessions')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw normalizeDbError(error);
  return parseRow(studySessionSchema, data);
}

export async function deleteStudySession(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('study_sessions').delete().eq('id', id);
  if (error) throw normalizeDbError(error);
}
