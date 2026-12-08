import { getSupabaseClient } from '../supabase';
import type { ExportDataPayload } from '../logic/export';
import { listDailyPlans } from './dailyPlans';
import { listHabitLogsInRange } from './habitLogs';
import { listHabits } from './habits';
import { normalizeDbError } from './helpers';
import { listResources } from './resources';
import { listResourceSteps } from './resourceSteps';
import { listAllCards } from './reviewCards';
import { listReviewLogsInRange } from './reviewLogs';
import { listAllStudySessions } from './studySessions';
import { listTasksInRange } from './tasks';
import { getUserSettings } from './userSettings';

const MIN_DATE = '1970-01-01';
const MAX_DATE = '2999-12-31';

export async function fetchAllUserData(userId: string): Promise<ExportDataPayload> {
  const [
    settings,
    resources,
    resourceSteps,
    dailyPlans,
    tasks,
    studySessions,
    reviewCards,
    reviewLogs,
    habits,
    habitLogs,
  ] = await Promise.all([
    getUserSettings(userId),
    listResources(userId),
    listResourceSteps(userId),
    listDailyPlans(userId, MIN_DATE, MAX_DATE),
    listTasksInRange(userId, MIN_DATE, MAX_DATE),
    listAllStudySessions(userId),
    listAllCards(userId),
    listReviewLogsInRange(userId, MIN_DATE, MAX_DATE),
    listHabits(userId),
    listHabitLogsInRange(userId, MIN_DATE, MAX_DATE),
  ]);

  return {
    settings,
    resources,
    resourceSteps,
    dailyPlans,
    tasks,
    studySessions,
    reviewCards,
    reviewLogs,
    habits,
    habitLogs,
  };
}

const DELETE_ORDER = [
  'habit_logs',
  'habits',
  'review_logs',
  'review_cards',
  'study_sessions',
  'tasks',
  'daily_plans',
  'resource_steps',
  'resources',
  'reminder_log',
  'push_subscriptions',
  'user_settings',
] as const;

export async function deleteAllUserData(userId: string): Promise<void> {
  const client = getSupabaseClient();
  for (const table of DELETE_ORDER) {
    const { error } = await client.from(table).delete().eq('user_id', userId);
    if (error) throw normalizeDbError(error);
  }
  try {
    window.localStorage.removeItem(`learnflow-seed-imported:${userId}`);
    window.localStorage.removeItem(`learnflow-habits-seeded:${userId}`);
    window.localStorage.removeItem(`learnflow-pomodoro:${userId}`);
    window.localStorage.removeItem(`learnflow-welcome-dismissed:${userId}`);
  } catch {
    // Ignore restricted localStorage environments
  }
}
