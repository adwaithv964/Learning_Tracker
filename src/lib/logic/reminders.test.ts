import { describe, expect, it } from 'vitest';
import {
  evaluateReminderSchedule,
  parseTimeToMinutes,
  shouldSkipPlanReminder,
  shouldSkipReviewReminder,
} from './reminders';

describe('reminder scheduling logic', () => {
  it('parses HH:MM and HH:MM:SS reminder times and rejects invalid values', () => {
    expect(parseTimeToMinutes('21:00')).toBe(21 * 60);
    expect(parseTimeToMinutes('21:30:00')).toBe(21 * 60 + 30);
    expect(parseTimeToMinutes('00:00:00')).toBe(0);
    expect(parseTimeToMinutes(null)).toBeNull();
    expect(parseTimeToMinutes('24:00')).toBeNull();
    expect(parseTimeToMinutes('12:75')).toBeNull();
  });

  it('matches within [0, 5) minute window in half-hour timezone (Asia/Kolkata)', () => {
    // 2026-12-08T15:30:00Z = 21:00 IST
    expect(
      evaluateReminderSchedule({
        reminderTime: '21:00:00',
        timezone: 'Asia/Kolkata',
        now: new Date('2026-12-08T15:30:00.000Z'),
      }),
    ).toEqual({
      due: true,
      reminderDate: '2026-12-08',
      nextDate: '2026-12-09',
      localTime: '21:00',
    });

    // 21:04 IST is still in window
    expect(
      evaluateReminderSchedule({
        reminderTime: '21:00:00',
        timezone: 'Asia/Kolkata',
        now: new Date('2026-12-08T15:34:59.000Z'),
      }).due,
    ).toBe(true);

    // 21:05 IST is excluded (half-open window avoids duplicate firing)
    expect(
      evaluateReminderSchedule({
        reminderTime: '21:00:00',
        timezone: 'Asia/Kolkata',
        now: new Date('2026-12-08T15:35:00.000Z'),
      }).due,
    ).toBe(false);

    // 20:59 IST is not due yet
    expect(
      evaluateReminderSchedule({
        reminderTime: '21:00:00',
        timezone: 'Asia/Kolkata',
        now: new Date('2026-12-08T15:29:00.000Z'),
      }).due,
    ).toBe(false);
  });

  it('handles midnight wraparound and preserves logical reminderDate', () => {
    // America/New_York in winter is UTC-5: 2026-12-09T05:01:00Z = 2026-12-09 00:01 local
    const state = evaluateReminderSchedule({
      reminderTime: '23:58:00',
      timezone: 'America/New_York',
      now: new Date('2026-12-09T05:01:00.000Z'),
    });

    expect(state).toEqual({
      due: true,
      reminderDate: '2026-12-08',
      nextDate: '2026-12-09',
      localTime: '00:01',
    });
  });

  it('respects negative UTC offsets and UTC date boundaries', () => {
    // 2026-12-09T02:30:00Z = 2026-12-08 21:30 America/New_York (UTC-5)
    const state = evaluateReminderSchedule({
      reminderTime: '21:30:00',
      timezone: 'America/New_York',
      now: new Date('2026-12-09T02:30:00.000Z'),
    });

    expect(state).toEqual({
      due: true,
      reminderDate: '2026-12-08',
      nextDate: '2026-12-09',
      localTime: '21:30',
    });
  });

  it('skips review and plan reminders when already completed', () => {
    expect(shouldSkipReviewReminder(null)).toBe(false);
    expect(shouldSkipReviewReminder({ reviewed_at: null })).toBe(false);
    expect(shouldSkipReviewReminder({ reviewed_at: '2026-12-08T16:00:00Z' })).toBe(true);

    expect(shouldSkipPlanReminder(null, 0)).toBe(false);
    expect(shouldSkipPlanReminder({ priorities: [] }, 0)).toBe(false);
    expect(shouldSkipPlanReminder({ priorities: ['Finish lab'] }, 0)).toBe(true);
    expect(shouldSkipPlanReminder({ priorities: [] }, 1)).toBe(true);
  });
});
