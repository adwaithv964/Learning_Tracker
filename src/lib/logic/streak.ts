import { addDays, diffDays, type IsoDate } from '../date';
import type { DailyStat } from '../db';

export const MIN_STREAK_MINUTES = 25;
export const MIN_STREAK_TASKS = 1;

export interface StreakResult {
  current: number;
  best: number;
  qualifiedToday: boolean;
}

export function isStreakDayQualified(stat: Pick<DailyStat, 'minutes' | 'tasks_done'>): boolean {
  return stat.minutes >= MIN_STREAK_MINUTES || stat.tasks_done >= MIN_STREAK_TASKS;
}

export function computeStreak(
  stats: readonly Pick<DailyStat, 'day' | 'minutes' | 'tasks_done'>[],
  today: IsoDate,
): StreakResult {
  const qualifiedSet = new Set<IsoDate>();
  for (const stat of stats) {
    if (isStreakDayQualified(stat)) {
      qualifiedSet.add(stat.day);
    }
  }

  const qualifiedToday = qualifiedSet.has(today);
  let current = 0;
  let cursor = qualifiedToday ? today : addDays(today, -1);
  while (qualifiedSet.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  const sortedDays = Array.from(qualifiedSet).sort();
  let best = 0;
  let run = 0;
  let prevDay: IsoDate | null = null;

  for (const day of sortedDays) {
    if (prevDay !== null && diffDays(prevDay, day) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevDay = day;
  }

  return { current, best, qualifiedToday };
}
