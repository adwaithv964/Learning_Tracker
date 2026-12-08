import { useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button, Card, IconButton, Input, TickCell } from '../../components/ui';
import { daysInRange, endOfMonth, startOfMonth, type IsoDate } from '../../lib/date';
import type { Habit, HabitLog } from '../../lib/db';
import { HabitEmptySetup } from './HabitEmptySetup';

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
  savingHabit,
  onShiftMonth,
  onToggle,
  onAddHabit,
  onLoadCommonHabits,
}: MonthlyHabitGridProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const activeHabits = habits.filter((h) => !h.archived);
  const days = daysInRange(startOfMonth(monthAnchor), endOfMonth(monthAnchor));
  const doneSet = new Set(logs.filter((l) => l.done).map((l) => `${l.habit_id}:${l.log_date}`));

  const handleInlineAdd = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newHabitName.trim();
    if (!trimmed) return;
    await onAddHabit(trimmed);
    setNewHabitName('');
    setShowAddForm(false);
  };

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text">Monthly habit grid</h2>
        <div className="flex items-center gap-1">
          {activeHabits.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAddForm((open) => !open)}
              aria-expanded={showAddForm}
            >
              <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Add</span>
            </Button>
          ) : null}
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

      {showAddForm && activeHabits.length > 0 ? (
        <form onSubmit={handleInlineAdd} className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              label="New habit"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="e.g. Read 10 pages"
            />
          </div>
          <Button type="submit" variant="secondary" disabled={savingHabit || !newHabitName.trim()}>
            Add habit
          </Button>
        </form>
      ) : null}

      {activeHabits.length === 0 ? (
        <HabitEmptySetup
          hasArchivedOnly={habits.length > 0}
          saving={savingHabit}
          onAddHabit={onAddHabit}
          onLoadCommonHabits={onLoadCommonHabits}
        />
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
