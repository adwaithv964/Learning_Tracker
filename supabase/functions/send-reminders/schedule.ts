export type ReminderKind = 'review' | 'plan';

export interface ReminderScheduleInput {
  reminderTime: string | null | undefined;
  timezone: string;
  now?: Date;
  windowMinutes?: number;
}

export interface ReminderScheduleState {
  due: boolean;
  reminderDate: string;
  nextDate: string;
  localTime: string;
}

const DEFAULT_TZ = 'Asia/Kolkata';

export function parseTimeToMinutes(timeStr: string | null | undefined): number | null {
  if (!timeStr) return null;
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(timeStr.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return null;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return hour * 60 + minute;
}

function resolveTz(timezone: string): string {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return timezone;
  } catch {
    return DEFAULT_TZ;
  }
}

export function getLocalDateAndTime(
  timezone: string,
  now = new Date(),
): { date: string; hour: number; minute: number } {
  const tz = resolveTz(timezone);
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = dateParts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = dateParts.find((p) => p.type === 'month')?.value ?? '01';
  const day = dateParts.find((p) => p.type === 'day')?.value ?? '01';

  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const hour = Number(timeParts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
  const minute = Number(timeParts.find((p) => p.type === 'minute')?.value ?? '0');

  return { date: `${year}-${month}-${day}`, hour, minute };
}

export function shiftIsoDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = String(dt.getUTCFullYear()).padStart(4, '0');
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function evaluateReminderSchedule({
  reminderTime,
  timezone,
  now = new Date(),
  windowMinutes = 5,
}: ReminderScheduleInput): ReminderScheduleState {
  const local = getLocalDateAndTime(timezone, now);
  const localTime = `${String(local.hour).padStart(2, '0')}:${String(local.minute).padStart(2, '0')}`;
  const targetMinutes = parseTimeToMinutes(reminderTime);

  if (targetMinutes === null || windowMinutes <= 0) {
    return {
      due: false,
      reminderDate: local.date,
      nextDate: shiftIsoDate(local.date, 1),
      localTime,
    };
  }

  const nowMinutes = local.hour * 60 + local.minute;
  const elapsed = (nowMinutes - targetMinutes + 1440) % 1440;
  const due = elapsed >= 0 && elapsed < windowMinutes;
  const wrappedMidnight = due && nowMinutes < targetMinutes;
  const reminderDate = wrappedMidnight ? shiftIsoDate(local.date, -1) : local.date;
  const nextDate = wrappedMidnight ? local.date : shiftIsoDate(local.date, 1);

  return { due, reminderDate, nextDate, localTime };
}

export function shouldSkipReviewReminder(
  planForReminderDate: { reviewed_at: string | null } | null | undefined,
): boolean {
  return Boolean(planForReminderDate?.reviewed_at);
}

export function shouldSkipPlanReminder(
  planForNextDate: { priorities?: readonly string[] } | null | undefined,
  nextDateTaskCount: number,
): boolean {
  return (planForNextDate?.priorities?.length ?? 0) > 0 || nextDateTaskCount > 0;
}
