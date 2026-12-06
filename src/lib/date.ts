import { z } from 'zod';

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

function parseParts(dateStr: string): [number, number, number] | null {
  if (!ISO_DATE_RE.test(dateStr)) return null;
  const [yStr, mStr, dStr] = dateStr.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return [y, m, d];
}

export function isValidIsoDate(dateStr: string): boolean {
  return parseParts(dateStr) !== null;
}

export const isoDateSchema = z
  .string()
  .regex(ISO_DATE_RE, 'Expected YYYY-MM-DD date')
  .refine(isValidIsoDate, 'Invalid calendar date');

export type IsoDate = string;

function toUtcMs(dateStr: IsoDate): number {
  const parts = parseParts(dateStr);
  if (!parts) {
    throw new Error(`Invalid ISO date: ${dateStr}`);
  }
  const [y, m, d] = parts;
  return Date.UTC(y, m - 1, d);
}

function formatUtcParts(utcDate: Date): IsoDate {
  const y = String(utcDate.getUTCFullYear()).padStart(4, '0');
  const m = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utcDate.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidTimezone(timezone: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

function resolveTimezone(timezone?: string): string {
  if (timezone && isValidTimezone(timezone)) return timezone;
  return DEFAULT_TIMEZONE;
}

export function todayInTimezone(timezone = DEFAULT_TIMEZONE, now = new Date()): IsoDate {
  const tz = resolveTimezone(timezone);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  if (!year || !month || !day) {
    throw new Error(`Could not format date for timezone: ${tz}`);
  }
  return `${year}-${month}-${day}`;
}

export function currentHourMinuteInTimezone(
  timezone = DEFAULT_TIMEZONE,
  now = new Date(),
): { hour: number; minute: number } {
  const tz = resolveTimezone(timezone);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  return { hour, minute };
}

export function addDays(dateStr: IsoDate, deltaDays: number): IsoDate {
  const parts = parseParts(dateStr);
  if (!parts) {
    throw new Error(`Invalid ISO date: ${dateStr}`);
  }
  const [y, m, d] = parts;
  return formatUtcParts(new Date(Date.UTC(y, m - 1, d + deltaDays)));
}

export function diffDays(fromStr: IsoDate, toStr: IsoDate): number {
  return Math.round((toUtcMs(toStr) - toUtcMs(fromStr)) / MS_PER_DAY);
}

export function startOfMonth(dateStr: IsoDate): IsoDate {
  const parts = parseParts(dateStr);
  if (!parts) {
    throw new Error(`Invalid ISO date: ${dateStr}`);
  }
  const [y, m] = parts;
  return formatUtcParts(new Date(Date.UTC(y, m - 1, 1)));
}

export function endOfMonth(dateStr: IsoDate): IsoDate {
  const parts = parseParts(dateStr);
  if (!parts) {
    throw new Error(`Invalid ISO date: ${dateStr}`);
  }
  const [y, m] = parts;
  return formatUtcParts(new Date(Date.UTC(y, m, 0)));
}

export function startOfWeek(dateStr: IsoDate, weekStartsOn: 0 | 1 = 1): IsoDate {
  const dayOfWeek = new Date(toUtcMs(dateStr)).getUTCDay();
  const offset = (dayOfWeek - weekStartsOn + 7) % 7;
  return addDays(dateStr, -offset);
}

export function daysInRange(fromStr: IsoDate, toStr: IsoDate): IsoDate[] {
  const count = diffDays(fromStr, toStr);
  if (count < 0) return [];
  const days: IsoDate[] = [];
  for (let i = 0; i <= count; i += 1) {
    days.push(addDays(fromStr, i));
  }
  return days;
}

export function formatDisplayDate(dateStr: IsoDate, locale = 'en-US'): string {
  const utcMs = toUtcMs(dateStr);
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(utcMs));
}
