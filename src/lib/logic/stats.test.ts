import { describe, expect, it } from 'vitest';
import type { Resource, StudySession } from '../db';
import {
  buildDailyMinutesSeries,
  buildDefaultHabitInputs,
  buildHabitScoreSeries,
  buildTopResourceMinutes,
  buildWeeklyCardsReviewedSeries,
  buildWeeklyTasksRateSeries,
  computeDailyHabitScore,
  DEFAULT_HABITS,
  shiftMonth,
  summarizeTaskProgress,
} from './stats';

const UID = '11111111-1111-4111-8111-111111111111';
const NOW = '2026-12-07T00:00:00Z';

describe('stats aggregation logic', () => {
  it('provides 8 common starter habits', () => {
    expect(DEFAULT_HABITS).toHaveLength(8);
    expect(buildDefaultHabitInputs()).toHaveLength(8);
    expect(buildDefaultHabitInputs()[0]).toEqual({
      name: 'Study 25 min',
      sort: 0,
      archived: false,
    });
  });

  it('fills zero-activity days in daily minutes series', () => {
    const series = buildDailyMinutesSeries(
      [{ day: '2026-12-02', minutes: 50 }],
      '2026-12-01',
      '2026-12-03',
    );
    expect(series.map((p) => ({ day: p.day, minutes: p.minutes }))).toEqual([
      { day: '2026-12-01', minutes: 0 },
      { day: '2026-12-02', minutes: 50 },
      { day: '2026-12-03', minutes: 0 },
    ]);
  });

  it('computes weekly task completion rate and weekly review logs count', () => {
    const rate = buildWeeklyTasksRateSeries(
      [
        { day: '2026-11-30', tasks_done: 1, tasks_total: 2 },
        { day: '2026-12-01', tasks_done: 2, tasks_total: 2 },
      ],
      '2026-11-30',
      '2026-12-07',
    );
    expect(rate).toEqual([
      { week: '2026-11-30', label: '11-30', pct: 75, done: 3, total: 4 },
      { week: '2026-12-07', label: '12-07', pct: 0, done: 0, total: 0 },
    ]);

    const cards = buildWeeklyCardsReviewedSeries(
      [{ reviewed_on: '2026-12-02' }, { reviewed_on: '2026-12-04' }],
      '2026-11-30',
      '2026-12-07',
    );
    expect(cards.map((c) => c.count)).toEqual([2, 0]);
  });

  it('computes derived 0-10 habit score and ignores archived habits', () => {
    expect(computeDailyHabitScore(0, 0)).toBe(0);
    expect(computeDailyHabitScore(5, 8)).toBe(6); // round(5/8*10) = 6
    expect(computeDailyHabitScore(8, 8)).toBe(10);

    const scoreSeries = buildHabitScoreSeries(
      [
        { id: 'h1', archived: false },
        { id: 'h2', archived: false },
        { id: 'h3', archived: true },
      ],
      [
        { habit_id: 'h1', log_date: '2026-12-02', done: true },
        { habit_id: 'h3', log_date: '2026-12-02', done: true },
      ],
      '2026-12-01',
      '2026-12-02',
    );
    expect(scoreSeries.map((s) => s.score)).toEqual([0, 5]);
  });

  it('sorts top 8 resources by minutes and shifts months across year/leap boundaries', () => {
    const resources: Resource[] = [
      {
        id: 'r1',
        user_id: UID,
        title: 'INE Labs',
        category: 'labs',
        provider: null,
        url: null,
        phase: 1,
        status: 'active',
        notes: null,
        sort: 0,
        done_at: null,
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    const sessions: StudySession[] = [
      {
        id: 's1',
        user_id: UID,
        resource_id: 'r1',
        task_id: null,
        session_date: '2026-12-05',
        minutes: 75,
        kind: 'pomodoro',
        created_at: NOW,
        updated_at: NOW,
      },
      {
        id: 's2',
        user_id: UID,
        resource_id: null,
        task_id: null,
        session_date: '2026-12-06',
        minutes: 25,
        kind: 'manual',
        created_at: NOW,
        updated_at: NOW,
      },
    ];
    expect(buildTopResourceMinutes(sessions, resources)).toEqual([
      { resourceId: 'r1', name: 'INE Labs', minutes: 75 },
      { resourceId: 'general', name: 'General', minutes: 25 },
    ]);

    expect(shiftMonth('2024-03-15', -1)).toBe('2024-02-01');
    expect(shiftMonth('2026-12-10', 1)).toBe('2027-01-01');
  });

  it('summarizes planned vs unplanned wins across today, this week, and 30 days', () => {
    const summary = summarizeTaskProgress(
      [
        { day: '2026-11-25', tasks_done: 3, quick_done: 1 },
        { day: '2026-12-07', tasks_done: 2, quick_done: 1 },
        { day: '2026-12-09', tasks_done: 4, quick_done: 2 },
      ],
      '2026-12-09', // Wednesday; week starts Monday 2026-12-07
    );

    expect(summary).toEqual({
      todayDone: 4,
      todayQuickDone: 2,
      todayPlannedDone: 2,
      weekDone: 6,
      weekQuickDone: 3,
      weekPlannedDone: 3,
      days30Done: 9,
      days30QuickDone: 4,
      days30PlannedDone: 5,
    });
  });
});
