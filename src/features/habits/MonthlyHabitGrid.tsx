import { useEffect, useRef } from 'react';
import { Card, TickCell } from '../../components/ui';
import { daysInRange, endOfMonth, startOfMonth, type IsoDate } from '../../lib/date';
import type { Habit, HabitLog } from '../../lib/db';
import { HabitEmptySetup } from './HabitEmptySetup';
import { HabitGridHeader } from './HabitGridHeader';

export interface MonthlyHabitGridProps {
  monthAnchor: IsoDate;
  today: IsoDate;
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  busy: boolean;
  savingHabit: boolean;
  onShiftMonth: (delta: number) => void;
  onToggle: (habitId: string, logDate: IsoDate, nextDone: boolean) => void;
  onAddHabit: (name: string) => Promise<void>;
  onLoadCommonHabits: () => Promise<void>;
}

export function MonthlyHabitGrid({
  monthAnchor,
  today,
  habits,
  logs,
  busy,
  savingHabit,
  onShiftMonth,
  onToggle,
  onAddHabit,
  onLoadCommonHabits,
}: MonthlyHabitGridProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const habitHeaderRef = useRef<HTMLTableCellElement>(null);
  const todayHeaderRef = useRef<HTMLTableCellElement>(null);

  const activeHabits = habits.filter((h) => !h.archived);
  const days = daysInRange(startOfMonth(monthAnchor), endOfMonth(monthAnchor));
  const doneSet = new Set(logs.filter((l) => l.done).map((l) => `${l.habit_id}:${l.log_date}`));
  const includesToday = days.includes(today);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    if (!includesToday || !todayHeaderRef.current || !habitHeaderRef.current) {
      container.scrollLeft = 0;
      return;
    }
    const habitWidth = habitHeaderRef.current.offsetWidth;
    const todayLeft = todayHeaderRef.current.offsetLeft;
    const todayWidth = todayHeaderRef.current.offsetWidth;
    if (todayLeft + todayWidth > container.clientWidth) {
      container.scrollLeft = Math.max(0, todayLeft - habitWidth);
    } else {
      container.scrollLeft = 0;
    }
  }, [includesToday, monthAnchor, today, activeHabits.length]);

  return (
    <Card className="space-y-3">
      <HabitGridHeader
        monthAnchor={monthAnchor}
        hasActiveHabits={activeHabits.length > 0}
        savingHabit={savingHabit}
        onShiftMonth={onShiftMonth}
        onAddHabit={onAddHabit}
      />

      {activeHabits.length === 0 ? (
        <HabitEmptySetup
          hasArchivedOnly={habits.length > 0}
          saving={savingHabit}
          onAddHabit={onAddHabit}
          onLoadCommonHabits={onLoadCommonHabits}
        />
      ) : (
        <div ref={scrollRef} className="overflow-x-auto">
          <table className="border-collapse text-xs">
            <thead>
              <tr>
                <th
                  ref={habitHeaderRef}
                  className="sticky left-0 z-10 bg-surface text-left font-medium text-text-muted pr-3 py-2 min-w-[140px]"
                >
                  Habit
                </th>
                {days.map((day) => {
                  const isToday = day === today;
                  return (
                    <th
                      key={day}
                      ref={isToday ? todayHeaderRef : undefined}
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
                        <TickCell
                          checked={checked}
                          disabled={busy}
                          label={`${habit.name} on ${day}`}
                          onClick={() => onToggle(habit.id, day, !checked)}
                        />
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
