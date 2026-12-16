import { useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button, IconButton, Input } from '../../components/ui';
import type { IsoDate } from '../../lib/date';

function formatMonthLabel(monthAnchor: IsoDate): string {
  const [y, m] = monthAnchor.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, 1)));
}

export interface HabitGridHeaderProps {
  monthAnchor: IsoDate;
  hasActiveHabits: boolean;
  savingHabit: boolean;
  onShiftMonth: (delta: number) => void;
  onAddHabit: (name: string) => Promise<void>;
}

export function HabitGridHeader({
  monthAnchor,
  hasActiveHabits,
  savingHabit,
  onShiftMonth,
  onAddHabit,
}: HabitGridHeaderProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');

  const handleInlineAdd = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newHabitName.trim();
    if (!trimmed) return;
    await onAddHabit(trimmed);
    setNewHabitName('');
    setShowAddForm(false);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text">Monthly habit grid</h2>
        <div className="flex items-center gap-1">
          {hasActiveHabits ? (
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

      {showAddForm && hasActiveHabits ? (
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
    </>
  );
}
