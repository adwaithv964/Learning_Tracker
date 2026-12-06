import { useEffect, useState } from 'react';
import { Button, Checkbox, Sheet } from '../../components/ui';
import type { Task } from '../../lib/db';

export interface PullPendingSheetProps {
  open: boolean;
  prevDateLabel: string;
  pendingTasks: readonly Task[];
  moving: boolean;
  onClose: () => void;
  onConfirmMove: (selectedIds: Set<string>) => Promise<void>;
}

export function PullPendingSheet({
  open,
  prevDateLabel,
  pendingTasks,
  moving,
  onClose,
  onConfirmMove,
}: PullPendingSheetProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) return;
    setSelected(new Set(pendingTasks.map((t) => t.id)));
  }, [open, pendingTasks]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`Pending from ${prevDateLabel}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={moving || selected.size === 0}
            onClick={() => void onConfirmMove(selected)}
          >
            {moving ? 'Moving...' : `Carry ${selected.size} to this day`}
          </Button>
        </>
      }
    >
      {pendingTasks.length === 0 ? (
        <p className="text-sm text-text-muted">No pending tasks left from {prevDateLabel}.</p>
      ) : (
        <div className="space-y-1">
          {pendingTasks.map((task) => (
            <Checkbox
              key={task.id}
              label={task.title}
              description={`${task.planned_minutes} min`}
              checked={selected.has(task.id)}
              onChange={() => toggle(task.id)}
            />
          ))}
        </div>
      )}
    </Sheet>
  );
}
