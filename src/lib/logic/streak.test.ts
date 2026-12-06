import { describe, expect, it } from 'vitest';
import {
  computeStreak,
  isStreakDayQualified,
  MIN_STREAK_MINUTES,
  MIN_STREAK_TASKS,
} from './streak';

describe('streak logic', () => {
  it('qualifies a day with >= 25 minutes or >= 1 task done', () => {
    expect(isStreakDayQualified({ minutes: MIN_STREAK_MINUTES, tasks_done: 0 })).toBe(true);
    expect(isStreakDayQualified({ minutes: 0, tasks_done: MIN_STREAK_TASKS })).toBe(true);
    expect(isStreakDayQualified({ minutes: 24, tasks_done: 0 })).toBe(false);
  });

  it('computes current streak ending today and keeps ongoing streak alive before completing today', () => {
    const stats = [
      { day: '2026-12-04', minutes: 25, tasks_done: 0 },
      { day: '2026-12-05', minutes: 10, tasks_done: 1 },
      { day: '2026-12-06', minutes: 30, tasks_done: 2 },
    ];

    expect(computeStreak(stats, '2026-12-06')).toEqual({
      current: 3,
      best: 3,
      qualifiedToday: true,
    });

    expect(computeStreak(stats, '2026-12-07')).toEqual({
      current: 3,
      best: 3,
      qualifiedToday: false,
    });
  });

  it('resets current streak after a missed day while preserving best streak across month end', () => {
    const stats = [
      { day: '2026-02-27', minutes: 25, tasks_done: 0 },
      { day: '2026-02-28', minutes: 25, tasks_done: 0 },
      { day: '2026-03-01', minutes: 25, tasks_done: 0 },
      { day: '2026-03-02', minutes: 25, tasks_done: 0 },
      { day: '2026-03-04', minutes: 25, tasks_done: 0 },
    ];

    expect(computeStreak(stats, '2026-03-04')).toEqual({
      current: 1,
      best: 4,
      qualifiedToday: true,
    });

    expect(computeStreak(stats, '2026-12-07')).toEqual({
      current: 0,
      best: 4,
      qualifiedToday: false,
    });
  });
});
