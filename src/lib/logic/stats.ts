import { addDays, daysInRange, endOfMonth, startOfMonth, startOfWeek, type IsoDate } from '../date';
import type {
  CreateHabitInput,
  DailyStat,
  Habit,
  HabitLog,
  Resource,
  ReviewLog,
  StudySession,
} from '../db';

export const DEFAULT_HABITS: readonly string[] = [
  'Python 25 min',
  'Lab or hands-on',
  'Course or reading',
  'Notes in own words',
  'Spaced review done',
  'Exercise 20 min',
  'Slept 7h+',
  'Social media under limit',
];

export function buildDefaultHabitInputs(): CreateHabitInput[] {
  return DEFAULT_HABITS.map((name, sort) => ({ name, sort, archived: false }));
}

const HABITS_SEEDED_PREFIX = 'learnflow-habits-seeded:';

export function hasHabitsSeeded(userId: string): boolean {
  try {
    return window.localStorage.getItem(`${HABITS_SEEDED_PREFIX}${userId}`) === 'true';
  } catch {
    return false;
  }
}

export function markHabitsSeeded(userId: string): void {
  try {
    window.localStorage.setItem(`${HABITS_SEEDED_PREFIX}${userId}`, 'true');
  } catch {
    // Ignore storage restrictions
  }
}

export interface DailyMinutesPoint {
  day: IsoDate;
  label: string;
  minutes: number;
}

export function buildDailyMinutesSeries(
  stats: readonly Pick<DailyStat, 'day' | 'minutes'>[],
  fromDate: IsoDate,
  toDate: IsoDate,
): DailyMinutesPoint[] {
  const byDay = new Map<IsoDate, number>();
  for (const s of stats) {
    byDay.set(s.day, (byDay.get(s.day) ?? 0) + s.minutes);
  }
  return daysInRange(fromDate, toDate).map((day) => ({
    day,
    label: day.slice(5),
    minutes: byDay.get(day) ?? 0,
  }));
}

export interface WeeklyRatePoint {
  week: IsoDate;
  label: string;
  pct: number;
  done: number;
  total: number;
}

function listWeekStarts(fromDate: IsoDate, toDate: IsoDate): IsoDate[] {
  const weeks: IsoDate[] = [];
  let cursor = startOfWeek(fromDate);
  const last = startOfWeek(toDate);
  while (cursor <= last) {
    weeks.push(cursor);
    cursor = addDays(cursor, 7);
  }
  return weeks;
}

export function buildWeeklyTasksRateSeries(
  stats: readonly Pick<DailyStat, 'day' | 'tasks_done' | 'tasks_total'>[],
  fromDate: IsoDate,
  toDate: IsoDate,
): WeeklyRatePoint[] {
  const buckets = new Map<IsoDate, { done: number; total: number }>();
  for (const s of stats) {
    if (s.day < fromDate || s.day > toDate) continue;
    const wk = startOfWeek(s.day);
    const cur = buckets.get(wk) ?? { done: 0, total: 0 };
    cur.done += s.tasks_done;
    cur.total += s.tasks_total;
    buckets.set(wk, cur);
  }

  return listWeekStarts(fromDate, toDate).map((week) => {
    const bucket = buckets.get(week) ?? { done: 0, total: 0 };
    const pct = bucket.total > 0 ? Math.round((bucket.done / bucket.total) * 100) : 0;
    return { week, label: week.slice(5), pct, done: bucket.done, total: bucket.total };
  });
}

export interface ResourceMinutesPoint {
  resourceId: string;
  name: string;
  minutes: number;
}

export function buildTopResourceMinutes(
  sessions: readonly StudySession[],
  resources: readonly Resource[],
  limit = 8,
): ResourceMinutesPoint[] {
  const titleById = new Map(resources.map((r) => [r.id, r.title]));
  const totals = new Map<string, number>();

  for (const s of sessions) {
    const key = s.resource_id ?? 'general';
    totals.set(key, (totals.get(key) ?? 0) + s.minutes);
  }

  return Array.from(totals.entries())
    .map(([resourceId, minutes]) => ({
      resourceId,
      name: resourceId === 'general' ? 'General' : (titleById.get(resourceId) ?? 'Other'),
      minutes,
    }))
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, limit);
}

export interface WeeklyCardsPoint {
  week: IsoDate;
  label: string;
  count: number;
}

export function buildWeeklyCardsReviewedSeries(
  logs: readonly Pick<ReviewLog, 'reviewed_on'>[],
  fromDate: IsoDate,
  toDate: IsoDate,
): WeeklyCardsPoint[] {
  const counts = new Map<IsoDate, number>();
  for (const log of logs) {
    if (log.reviewed_on < fromDate || log.reviewed_on > toDate) continue;
    const wk = startOfWeek(log.reviewed_on);
    counts.set(wk, (counts.get(wk) ?? 0) + 1);
  }
  return listWeekStarts(fromDate, toDate).map((week) => ({
    week,
    label: week.slice(5),
    count: counts.get(week) ?? 0,
  }));
}

export function computeDailyHabitScore(doneCount: number, activeHabitCount: number): number {
  if (activeHabitCount <= 0) return 0;
  return Math.max(0, Math.min(10, Math.round((doneCount / activeHabitCount) * 10)));
}

export interface HabitScorePoint {
  day: IsoDate;
  label: string;
  score: number;
}

export function buildHabitScoreSeries(
  activeHabits: readonly Pick<Habit, 'id' | 'archived'>[],
  logs: readonly Pick<HabitLog, 'habit_id' | 'log_date' | 'done'>[],
  fromDate: IsoDate,
  toDate: IsoDate,
): HabitScorePoint[] {
  const activeIds = new Set(activeHabits.filter((h) => !h.archived).map((h) => h.id));
  const doneByDay = new Map<IsoDate, Set<string>>();

  for (const log of logs) {
    if (!log.done || !activeIds.has(log.habit_id)) continue;
    const set = doneByDay.get(log.log_date) ?? new Set<string>();
    set.add(log.habit_id);
    doneByDay.set(log.log_date, set);
  }

  return daysInRange(fromDate, toDate).map((day) => ({
    day,
    label: day.slice(8),
    score: computeDailyHabitScore(doneByDay.get(day)?.size ?? 0, activeIds.size),
  }));
}

export function shiftMonth(monthAnchor: IsoDate, deltaMonths: number): IsoDate {
  const monthStart = startOfMonth(monthAnchor);
  if (deltaMonths < 0) {
    let cursor = monthStart;
    for (let i = 0; i < Math.abs(deltaMonths); i += 1) {
      cursor = startOfMonth(addDays(cursor, -1));
    }
    return cursor;
  }
  let cursor = monthStart;
  for (let i = 0; i < deltaMonths; i += 1) {
    cursor = addDays(endOfMonth(cursor), 1);
  }
  return cursor;
}
