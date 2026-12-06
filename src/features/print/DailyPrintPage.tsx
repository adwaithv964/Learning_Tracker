import { useMemo, useState } from 'react';
import { Button, Card, Input, Skeleton, Toast } from '../../components/ui';
import { addDays, todayInTimezone } from '../../lib/date';
import {
  useDailyPlan,
  useHabitLogsRange,
  useHabits,
  useSessionsByDate,
  useTasksByDate,
  useUserSettings,
} from '../../lib/db';
import { useAuth } from '../auth/authContext';
import { DailyPrintLeftCol } from './DailyPrintLeftCol';
import { DailyPrintRightCol } from './DailyPrintRightCol';
import { PrintToolbar } from './PrintToolbar';

export function DailyPrintPage() {
  const { user } = useAuth();
  const userId = user?.id ?? '';
  const settings = useUserSettings(userId);
  const timezone = settings.data?.timezone ?? 'Asia/Kolkata';
  const defaultDate = useMemo(() => todayInTimezone(timezone), [timezone]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const date = selectedDate ?? defaultDate;
  const tomorrow = addDays(date, 1);

  const planQuery = useDailyPlan(userId, date);
  const tasksQuery = useTasksByDate(userId, date);
  const tomorrowTasks = useTasksByDate(userId, tomorrow);
  const sessionsQuery = useSessionsByDate(userId, date);
  const habitsQuery = useHabits(userId);
  const habitLogsQuery = useHabitLogsRange(userId, date, date);

  const sessions = sessionsQuery.data ?? [];
  const minutesStudied = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const pomodoroBlocks = sessions.filter((s) => s.kind === 'pomodoro').length;
  const activeHabits = (habitsQuery.data ?? []).filter((h) => !h.archived);
  const firstTomorrow = tomorrowTasks.data?.find((t) => t.status === 'todo')?.title ?? '';

  const weekdayName = (() => {
    const [y, m, d] = date.split('-').map(Number);
    return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(y, m - 1, d)),
    );
  })();

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A]">
      <PrintToolbar
        title="Daily tracker print view"
        controls={
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
          />
        }
      />

      {planQuery.isLoading || tasksQuery.isLoading ? (
        <div className="max-w-[1120px] mx-auto p-6 space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : planQuery.isError || tasksQuery.isError ? (
        <div className="max-w-[1120px] mx-auto p-6">
          <Card className="space-y-3">
            <Toast tone="danger" message="Could not load daily print data." />
            <Button variant="secondary" onClick={() => void tasksQuery.refetch()}>
              Retry
            </Button>
          </Card>
        </div>
      ) : (
        <article className="max-w-[1120px] mx-auto bg-white border border-gray-300 print:border-0">
          <header className="bg-[#0F766E] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <h1 className="text-base font-semibold">Daily tracker</h1>
            <div className="flex flex-wrap items-center gap-4">
              <span>Date: {date}</span>
              <span>Day: {weekdayName}</span>
              <span>
                Energy:{' '}
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className={`inline-flex items-center justify-center w-4 h-4 rounded-full mx-0.5 ${
                      planQuery.data?.energy === n ? 'border border-white font-semibold' : ''
                    }`}
                  >
                    {n}
                  </span>
                ))}
              </span>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-6 p-5">
            <DailyPrintLeftCol
              plan={planQuery.data ?? null}
              tasks={tasksQuery.data ?? []}
              habits={activeHabits}
              habitLogs={habitLogsQuery.data ?? []}
              pomodoroBlocks={pomodoroBlocks}
            />
            <DailyPrintRightCol
              plan={planQuery.data ?? null}
              tasks={tasksQuery.data ?? []}
              firstTaskTomorrow={firstTomorrow}
              minutesStudied={minutesStudied}
            />
          </div>
        </article>
      )}
    </div>
  );
}
