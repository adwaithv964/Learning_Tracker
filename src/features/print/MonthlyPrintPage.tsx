import { useMemo, useState } from 'react';
import { Button, Card, Skeleton, Toast } from '../../components/ui';
import { daysInRange, endOfMonth, startOfMonth, todayInTimezone } from '../../lib/date';
import { useHabitLogsRange, useHabits, useUserSettings } from '../../lib/db';
import { computeDailyHabitScore, shiftMonth } from '../../lib/logic/stats';
import { useAuth } from '../auth/authContext';
import { PrintToolbar } from './PrintToolbar';
import { ScoreGraphSvg } from './ScoreGraphSvg';

export function MonthlyPrintPage() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const settings = useUserSettings(userId);
  const today = useMemo(
    () => todayInTimezone(settings.data?.timezone ?? 'Asia/Kolkata'),
    [settings.data?.timezone],
  );
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const monthAnchor = selectedMonth ?? startOfMonth(today);
  const monthStart = startOfMonth(monthAnchor);
  const monthEnd = endOfMonth(monthAnchor);

  const habitsQuery = useHabits(userId);
  const logsQuery = useHabitLogsRange(userId, monthStart, monthEnd);

  const activeHabits = (habitsQuery.data ?? []).filter((h) => !h.archived);
  const habitRows = Array.from(
    { length: Math.max(10, activeHabits.length) },
    (_, i) => activeHabits[i] ?? null,
  );
  const dayNums = Array.from({ length: 31 }, (_, i) => i + 1);
  const validDays = new Set(daysInRange(monthStart, monthEnd));
  const doneSet = new Set(
    (logsQuery.data ?? []).filter((l) => l.done).map((l) => `${l.habit_id}:${l.log_date}`),
  );

  const monthLabel = (() => {
    const [y, m] = monthAnchor.split('-').map(Number);
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(y, m - 1, 1)));
  })();

  const scorePoints = dayNums
    .map((d) => {
      const iso = `${monthAnchor.slice(0, 7)}-${String(d).padStart(2, '0')}`;
      if (!validDays.has(iso) || iso > today) return null;
      const doneCount = activeHabits.filter((h) => doneSet.has(`${h.id}:${iso}`)).length;
      return { day: d, score: computeDailyHabitScore(doneCount, activeHabits.length) };
    })
    .filter((p): p is { day: number; score: number } => p !== null);

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A]">
      <PrintToolbar
        title="Monthly habit print view"
        controls={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedMonth(shiftMonth(monthAnchor, -1))}
            >
              Prev month
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedMonth(shiftMonth(monthAnchor, 1))}
            >
              Next month
            </Button>
          </div>
        }
      />

      {habitsQuery.isLoading ? (
        <div className="max-w-[1120px] mx-auto p-6">
          <Skeleton className="h-72 w-full" />
        </div>
      ) : habitsQuery.isError || logsQuery.isError ? (
        <div className="max-w-[1120px] mx-auto p-6">
          <Card className="space-y-3">
            <Toast tone="danger" message="Could not load monthly habit print data." />
            <Button variant="secondary" onClick={() => void habitsQuery.refetch()}>
              Retry
            </Button>
          </Card>
        </div>
      ) : (
        <article className="max-w-[1120px] mx-auto p-5 print:p-0 space-y-5 text-[11px]">
          <header className="flex items-center justify-between gap-4 border-b border-gray-300 pb-2">
            <span className="truncate max-w-[260px]">Name: {user?.email ?? ''}</span>
            <h1 className="text-lg font-semibold">Monthly Habit Tracker</h1>
            <span>Month: {monthLabel}</span>
          </header>

          <table className="w-full border-collapse border border-black text-[10px]">
            <thead>
              <tr>
                <th className="border border-black text-left px-2 py-1 w-44">HABITS / PROTOCOLS</th>
                {dayNums.map((d) => (
                  <th key={d} className="border border-black text-center py-1 w-6 font-medium">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {habitRows.map((h, idx) => (
                <tr key={h?.id ?? idx}>
                  <td className="border border-black px-2 py-1 truncate max-w-[176px]">
                    <span className="text-gray-500 mr-1">{idx + 1}.</span>
                    {h?.name ?? ''}
                  </td>
                  {dayNums.map((d) => {
                    const iso = `${monthAnchor.slice(0, 7)}-${String(d).padStart(2, '0')}`;
                    const checked = h ? doneSet.has(`${h.id}:${iso}`) : false;
                    return (
                      <td
                        key={d}
                        className={`border border-black text-center py-1 ${
                          validDays.has(iso) ? '' : 'bg-gray-100'
                        }`}
                      >
                        {checked ? '✓' : ''}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <ScoreGraphSvg dayNums={dayNums} scorePoints={scorePoints} />

          <p className="text-center italic text-gray-500 pt-1">
            Small habits, done daily, build the person you want to become.
          </p>
        </article>
      )}
    </div>
  );
}
