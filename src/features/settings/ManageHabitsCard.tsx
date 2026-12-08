import { useState, type FormEvent } from 'react';
import { Button, Card, Input } from '../../components/ui';
import type { Habit } from '../../lib/db';
import { ActiveHabitRow, ArchivedHabitRow } from './HabitManageRow';

export interface ManageHabitsCardProps {
  activeHabits: readonly Habit[];
  archivedHabits: readonly Habit[];
  busy: boolean;
  onAdd: (name: string) => Promise<void>;
  onLoadCommon: () => Promise<void>;
  onRename: (id: string, name: string) => Promise<void>;
  onMove: (habit: Habit, dir: 'up' | 'down') => void;
  onToggleArchive: (habit: Habit) => Promise<void>;
}

export function ManageHabitsCard({
  activeHabits,
  archivedHabits,
  busy,
  onAdd,
  onLoadCommon,
  onRename,
  onMove,
  onToggleArchive,
}: ManageHabitsCardProps) {
  const [newName, setNewName] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    await onAdd(trimmed);
    setNewName('');
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text">Habits</h2>
        {archivedHabits.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => setShowArchived((v) => !v)}>
            {showArchived ? 'Hide archived' : `Archived (${archivedHabits.length})`}
          </Button>
        ) : null}
      </div>

      {activeHabits.length === 0 ? (
        <div className="rounded-input border border-border bg-bg p-3 space-y-2">
          <p className="text-xs text-text-muted">
            {archivedHabits.length > 0
              ? 'All habits are archived. Restore one above or add a new habit below.'
              : 'No habits yet. Add your own below, or load 8 common starter habits.'}
          </p>
          {archivedHabits.length === 0 ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => void onLoadCommon()}
            >
              Load common habits
            </Button>
          ) : null}
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {activeHabits.map((habit, idx) => (
            <ActiveHabitRow
              key={habit.id}
              habit={habit}
              canMoveUp={idx > 0}
              canMoveDown={idx < activeHabits.length - 1}
              busy={busy}
              onRename={onRename}
              onMove={onMove}
              onArchive={onToggleArchive}
            />
          ))}
        </ul>
      )}

      {showArchived && archivedHabits.length > 0 ? (
        <ul className="divide-y divide-border border-t border-border pt-2">
          {archivedHabits.map((habit) => (
            <ArchivedHabitRow
              key={habit.id}
              habit={habit}
              busy={busy}
              onRestore={onToggleArchive}
            />
          ))}
        </ul>
      ) : null}

      <form onSubmit={handleAdd} className="flex items-end gap-2 pt-1">
        <div className="flex-1">
          <Input
            label="Add habit"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Read 10 pages"
          />
        </div>
        <Button type="submit" variant="secondary" disabled={busy || !newName.trim()}>
          Add
        </Button>
      </form>
    </Card>
  );
}
