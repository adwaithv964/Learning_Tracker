import { describe, expect, it } from 'vitest';
import {
  createHabitSchema,
  createResourceSchema,
  createReviewCardSchema,
  createReviewLogSchema,
  createStudySessionSchema,
  createTaskSchema,
  dailyStatSchema,
  normalizeDbError,
  updateUserSettingsSchema,
  upsertDailyPlanSchema,
} from './index';

const UID = '11111111-1111-4111-8111-111111111111';

describe('DB zod schemas', () => {
  it('validates resources phase and status bounds', () => {
    expect(createResourceSchema.parse({ title: 'INE Labs' })).toMatchObject({
      title: 'INE Labs',
      phase: 1,
      status: 'todo',
      category: 'other',
    });
    expect(() => createResourceSchema.parse({ title: 'X', phase: 5 })).toThrow();
    expect(() => createResourceSchema.parse({ title: 'X', status: 'archived' })).toThrow();
    expect(() => createResourceSchema.parse({ title: 'X', url: 'javascript:alert(1)' })).toThrow();
  });

  it('validates tasks, daily plans, and study sessions', () => {
    expect(createTaskSchema.parse({ plan_date: '2026-12-07', title: 'Lab 1' })).toMatchObject({
      planned_minutes: 25,
      status: 'todo',
      source: 'planned',
    });
    expect(
      createTaskSchema.parse({
        plan_date: '2026-12-07',
        title: 'Quick win',
        source: 'quick',
        status: 'done',
        done_at: '2026-12-07T10:00:00Z',
      }),
    ).toMatchObject({ source: 'quick', status: 'done' });
    expect(() => createTaskSchema.parse({ plan_date: '2026-02-30', title: 'Bad' })).toThrow();
    expect(() =>
      upsertDailyPlanSchema.parse({ plan_date: '2026-12-07', priorities: ['1', '2', '3', '4'] }),
    ).toThrow();
    expect(() =>
      createStudySessionSchema.parse({ session_date: '2026-12-07', minutes: 0 }),
    ).toThrow();
  });

  it('validates review cards, review logs, habits, settings, and daily stats', () => {
    expect(
      createReviewCardSchema.parse({ front: 'Port 22', back: 'SSH', due_date: '2026-12-08' }),
    ).toMatchObject({ stage: 0 });
    expect(() =>
      createReviewLogSchema.parse({
        card_id: UID,
        reviewed_on: '2026-12-07',
        result: 'skip',
        stage_before: 0,
        stage_after: 1,
      }),
    ).toThrow();
    expect(createHabitSchema.parse({ name: 'Python 25 min' }).archived).toBe(false);
    expect(() => updateUserSettingsSchema.parse({ theme: 'neon' })).toThrow();
    expect(() => updateUserSettingsSchema.parse({ pomodoro_minutes: 3 })).toThrow();
    expect(() => updateUserSettingsSchema.parse({ pomodoro_minutes: 65 })).toThrow();
    expect(
      updateUserSettingsSchema.parse({
        pomodoro_minutes: 45,
        today_layout: [{ id: 'pomodoro', visible: false }],
      }),
    ).toMatchObject({ pomodoro_minutes: 45 });
    expect(
      dailyStatSchema.parse({
        user_id: UID,
        day: '2026-12-07',
        minutes: 50,
        tasks_done: 2,
        tasks_total: 3,
      }),
    ).toMatchObject({ minutes: 50, quick_done: 0 });
    expect(
      normalizeDbError({
        message: "Could not find the 'pomodoro_minutes' column of 'user_settings' in the schema cache",
      }).message,
    ).toContain('003_quick_capture.sql');
  });
});
