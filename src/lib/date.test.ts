import { describe, expect, it } from 'vitest';
import {
  addDays,
  currentHourMinuteInTimezone,
  daysInRange,
  diffDays,
  endOfMonth,
  formatDisplayDate,
  isValidIsoDate,
  startOfMonth,
  startOfWeek,
  todayInTimezone,
} from './date';

describe('date helpers', () => {
  it('resolves today around midnight across timezones without UTC slicing bugs', () => {
    // 2026-03-31 19:00 UTC is 2026-04-01 00:30 in Asia/Kolkata (+05:30),
    // and still 2026-03-31 15:00 in America/New_York (-04:00 EDT).
    const instant = new Date('2026-03-31T19:00:00.000Z');
    expect(todayInTimezone('Asia/Kolkata', instant)).toBe('2026-04-01');
    expect(todayInTimezone('UTC', instant)).toBe('2026-03-31');
    expect(todayInTimezone('America/New_York', instant)).toBe('2026-03-31');
  });

  it('handles exact 23:59 -> 00:00 IST midnight transition', () => {
    const beforeMidnightIst = new Date('2026-12-31T18:29:59.000Z'); // 23:59:59 IST Dec 31
    const afterMidnightIst = new Date('2026-12-31T18:30:00.000Z'); // 00:00:00 IST Jan 1

    expect(todayInTimezone('Asia/Kolkata', beforeMidnightIst)).toBe('2026-12-31');
    expect(todayInTimezone('Asia/Kolkata', afterMidnightIst)).toBe('2027-01-01');
    expect(currentHourMinuteInTimezone('Asia/Kolkata', afterMidnightIst)).toEqual({
      hour: 0,
      minute: 0,
    });
  });

  it('falls back to Asia/Kolkata if an invalid timezone is supplied', () => {
    const instant = new Date('2026-06-15T19:00:00.000Z');
    expect(todayInTimezone('Invalid/Zone', instant)).toBe('2026-06-16');
  });

  it('performs calendar arithmetic across month end, year end, and leap years', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-02-29', 1)).toBe('2024-03-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });

  it('computes month boundaries, week starts, diffs, and ranges accurately', () => {
    expect(startOfMonth('2024-02-19')).toBe('2024-02-01');
    expect(endOfMonth('2024-02-19')).toBe('2024-02-29');
    expect(endOfMonth('2026-02-19')).toBe('2026-02-28');
    expect(endOfMonth('2026-04-05')).toBe('2026-04-30');

    expect(startOfWeek('2026-12-06')).toBe('2026-11-30'); // Sunday -> Monday start
    expect(diffDays('2026-02-27', '2026-03-02')).toBe(3);
    expect(daysInRange('2026-02-27', '2026-03-02')).toEqual([
      '2026-02-27',
      '2026-02-28',
      '2026-03-01',
      '2026-03-02',
    ]);
    expect(daysInRange('2026-03-05', '2026-03-01')).toEqual([]);
  });

  it('validates calendar dates and formats display dates', () => {
    expect(isValidIsoDate('2026-02-29')).toBe(false);
    expect(isValidIsoDate('2024-02-29')).toBe(true);
    expect(() => addDays('2026-02-30', 1)).toThrow('Invalid ISO date');
    expect(formatDisplayDate('2026-12-06')).toContain('Dec');
  });
});
