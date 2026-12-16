import { Button, Checkbox, Chip } from '../../components/ui';
import type { Task } from '../../lib/db';

export interface ReviewTaskRowProps {
  task: Task;
  busy: boolean;
  onToggleDone: (task: Task) => void;
  onCarry: (task: Task) => void;
  onSkip: (task: Task) => void;
}

export function ReviewTaskRow({ task, busy, onToggleDone, onCarry, onSkip }: ReviewTaskRowProps) {
  const isDone = task.status === 'done';
  const isTodo = task.status === 'todo';

  return (
    <div className="py-2 flex flex-wrap items-center justify-between gap-2">
      <Checkbox
        label={task.title}
        description={task.source === 'quick' ? 'Quick item' : `${task.planned_minutes} min`}
        checked={isDone}
        disabled={busy || task.status === 'moved' || task.status === 'skipped'}
        onChange={() => onToggleDone(task)}
        className="flex-1 min-w-[200px]"
      />
      {isTodo ? (
        <div className="flex items-center gap-1.5 shrink-0">
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => onCarry(task)}>
            Carry to tomorrow
          </Button>
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => onSkip(task)}>
            Skip
          </Button>
        </div>
      ) : !isDone ? (
        <Chip>{task.status === 'moved' ? 'Carried' : 'Skipped'}</Chip>
      ) : null}
    </div>
  );
}
