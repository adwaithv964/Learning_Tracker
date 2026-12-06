import { useState } from 'react';
import { Archive, ArrowDown, ArrowUp, Check, Pencil, RotateCcw } from 'lucide-react';
import { IconButton, Input } from '../../components/ui';
import type { Habit } from '../../lib/db';

export interface ActiveHabitRowProps {
  habit: Habit;
  canMoveUp: boolean;
  canMoveDown: boolean;
  busy: boolean;
  onRename: (id: string, name: string) => Promise<void>;
  onMove: (habit: Habit, dir: 'up' | 'down') => void;
  onArchive: (habit: Habit) => Promise<void>;
}

export function ActiveHabitRow({
  habit,
  canMoveUp,
  canMoveDown,
  busy,
  onRename,
  onMove,
  onArchive,
}: ActiveHabitRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(habit.name);

  if (editing) {
    return (
      <li className="py-1.5 flex items-center gap-2">
        <div className="flex-1">
          <Input
            label={`Rename ${habit.name}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
        </div>
        <IconButton
          label="Save habit name"
          onClick={() => {
            const trimmed = draft.trim();
            if (trimmed) void onRename(habit.id, trimmed);
            setEditing(false);
          }}
        >
          <Check size={18} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      </li>
    );
  }

  return (
    <li className="py-1.5 flex items-center justify-between gap-2">
      <span className="text-sm text-text truncate flex-1">{habit.name}</span>
      <div className="flex items-center shrink-0">
        <IconButton
          label={`Rename ${habit.name}`}
          onClick={() => {
            setDraft(habit.name);
            setEditing(true);
          }}
        >
          <Pencil size={18} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
        <IconButton
          label={`Move ${habit.name} up`}
          disabled={!canMoveUp || busy}
          onClick={() => onMove(habit, 'up')}
        >
          <ArrowUp size={18} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
        <IconButton
          label={`Move ${habit.name} down`}
          disabled={!canMoveDown || busy}
          onClick={() => onMove(habit, 'down')}
        >
          <ArrowDown size={18} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
        <IconButton
          label={`Archive ${habit.name}`}
          disabled={busy}
          onClick={() => void onArchive(habit)}
        >
          <Archive size={18} strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      </div>
    </li>
  );
}

export function ArchivedHabitRow({
  habit,
  busy,
  onRestore,
}: {
  habit: Habit;
  busy: boolean;
  onRestore: (habit: Habit) => Promise<void>;
}) {
  return (
    <li className="py-1.5 flex items-center justify-between gap-2">
      <span className="text-sm text-text-muted truncate">{habit.name}</span>
      <IconButton
        label={`Restore ${habit.name}`}
        disabled={busy}
        onClick={() => void onRestore(habit)}
      >
        <RotateCcw size={18} strokeWidth={1.75} aria-hidden="true" />
      </IconButton>
    </li>
  );
}
