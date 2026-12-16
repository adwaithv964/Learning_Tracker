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
  'Study 25 min',
  'Hands-on practice',
  'Reading or course',
  'Notes in own words',
  'Spaced review',
  'Exercise 20 min',
  'Slept 7h+',
  'Distractions under limit',
];

export function buildDefaultHabitInputs(): CreateHabitInput[] {
  return DEFAULT_HABITS.map((name, sort) => ({ name, sort, archived: false }));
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

export interface TaskProgressSummary {
  todayDone: number;
  todayQuickDone: number;
  todayPlannedDone: number;
  weekDone: number;
  weekQuickDone: number;
  weekPlannedDone: number;
  days30Done: number;
  days30QuickDone: number;
  days30PlannedDone: number;
}

export function summarizeTaskProgress(
  stats: readonly Pick<DailyStat, 'day' | 'tasks_done' | 'quick_done'>[],
  today: IsoDate,
): TaskProgressSummary {
  const weekStart = startOfWeek(today);
  const days30Start = addDays(today, -29);
  const summary: TaskProgressSummary = {
    todayDone: 0,
    todayQuickDone: 0,
    todayPlannedDone: 0,
    weekDone: 0,
    weekQuickDone: 0,
    weekPlannedDone: 0,
    days30Done: 0,
    days30QuickDone: 0,
    days30PlannedDone: 0,
  };

  for (const s of stats) {
    const done = s.tasks_done;
    const quick = Math.min(done, s.quick_done ?? 0);
    const planned = Math.max(0, done - quick);

    if (s.day === today) {
      summary.todayDone += done;
      summary.todayQuickDone += quick;
      summary.todayPlannedDone += planned;
    }
    if (s.day >= weekStart && s.day <= today) {
      summary.weekDone += done;
      summary.weekQuickDone += quick;
      summary.weekPlannedDone += planned;
    }
    if (s.day >= days30Start && s.day <= today) {
      summary.days30Done += done;
      summary.days30QuickDone += quick;
      summary.days30PlannedDone += planned;
    }
  }

  return summary;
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
