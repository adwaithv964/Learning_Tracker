import { Check, ChevronLeft, ChevronRight, Grid3X3 } from 'lucide-react';
import { Card, EmptyState, IconButton } from '../../components/ui';
import { daysInRange, endOfMonth, startOfMonth, type IsoDate } from '../../lib/date';
import type { Habit, HabitLog } from '../../lib/db';

export interface MonthlyHabitGridProps {
  monthAnchor: IsoDate;
  today: IsoDate;
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  busy: boolean;
  onShiftMonth: (delta: number) => void;
  onToggle: (habitId: string, logDate: IsoDate, nextDone: boolean) => void;
}

function formatMonthLabel(monthAnchor: IsoDate): string {
  const [y, m] = monthAnchor.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, 1)));
}

export function MonthlyHabitGrid({
  monthAnchor,
  today,
  habits,
  logs,
  busy,
  onShiftMonth,
  onToggle,
}: MonthlyHabitGridProps) {
  const activeHabits = habits.filter((h) => !h.archived);
  const days = daysInRange(startOfMonth(monthAnchor), endOfMonth(monthAnchor));
  const doneSet = new Set(logs.filter((l) => l.done).map((l) => `${l.habit_id}:${l.log_date}`));

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text">Monthly habit grid</h2>
        <div className="flex items-center gap-1">
          <IconButton label="Previous month" onClick={() => onShiftMonth(-1)}>
            <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
          <span className="text-xs font-medium text-text min-w-[110px] text-center">
            {formatMonthLabel(monthAnchor)}
          </span>
          <IconButton label="Next month" onClick={() => onShiftMonth(1)}>
            <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      {activeHabits.length === 0 ? (
        <EmptyState icon={Grid3X3} message="No active habits yet." />
      ) : (
        <div className="overflow-x-auto -mx-4 px-4">
          <table className="border-collapse text-xs">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 bg-surface text-left font-medium text-text-muted pr-3 py-2 min-w-[140px]">
                  Habit
                </th>
                {days.map((day) => {
                  const isToday = day === today;
                  return (
                    <th
                      key={day}
                      className={`text-center font-medium py-2 px-0.5 min-w-[44px] ${
                        isToday ? 'text-accent font-semibold' : 'text-text-muted'
                      }`}
                    >
                      {Number(day.slice(8))}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {activeHabits.map((habit) => (
                <tr key={habit.id}>
                  <td className="sticky left-0 z-10 bg-surface pr-3 py-1 font-medium text-text whitespace-nowrap">
                    {habit.name}
                  </td>
                  {days.map((day) => {
                    const checked = doneSet.has(`${habit.id}:${day}`);
                    return (
                      <td key={day} className="p-0.5 text-center">
                        <button
                          type="button"
                          disabled={busy}
                          aria-pressed={checked}
                          aria-label={`${habit.name} on ${day}`}
                          onClick={() => onToggle(habit.id, day, !checked)}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          <span
                            aria-hidden="true"
                            className={`h-6 w-6 rounded-[6px] border flex items-center justify-center transition-colors duration-150 ${
                              checked
                                ? 'bg-accent border-accent text-accent-fg'
                                : 'bg-bg border-border text-transparent'
                            }`}
                          >
                            {checked ? <Check size={14} strokeWidth={2.25} /> : null}
                          </span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
