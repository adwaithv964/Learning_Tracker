import { useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button, Card, Chip, IconButton, ProgressBar, Select } from '../../components/ui';
import type { Resource, Task } from '../../lib/db';
import { formatTimerMmSs } from '../../lib/logic/pomodoro';
import { MIN_STREAK_MINUTES } from '../../lib/logic/streak';
import { ManualSessionSheet } from './ManualSessionSheet';
import { usePomodoroTimer } from './usePomodoroTimer';

export interface PomodoroCardProps {
  userId: string;
  todayMinutes: number;
  tasks: readonly Task[];
  resources: readonly Resource[];
  savingSession: boolean;
  onLogSession: (payload: {
    minutes: number;
    kind: 'pomodoro' | 'manual';
    task_id: string | null;
    resource_id: string | null;
  }) => Promise<void>;
}

export function PomodoroCard({
  userId,
  todayMinutes,
  tasks,
  resources,
  savingSession,
  onLogSession,
}: PomodoroCardProps) {
  const [manualOpen, setManualOpen] = useState(false);
  const timer = usePomodoroTimer(userId, onLogSession);
  const todoTasks = tasks.filter((t) => t.status === 'todo');

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-text">Pomodoro</h2>
          <Chip tone={timer.state.phase === 'focus' ? 'accent' : 'success'}>
            {timer.state.phase === 'focus' ? 'Focus 25m' : 'Break 5m'}
          </Chip>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setManualOpen(true)}>
          Log manual
        </Button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-xl font-semibold tabular-nums tracking-tight text-text">
          {formatTimerMmSs(timer.remainingMs)}
        </span>
        <div className="flex items-center gap-1.5">
          {timer.state.status === 'running' ? (
            <Button variant="secondary" size="sm" onClick={timer.pause}>
              <Pause size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Pause</span>
            </Button>
          ) : (
            <Button size="sm" onClick={timer.start}>
              <Play size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Start</span>
            </Button>
          )}
          <IconButton label="Reset timer" variant="secondary" onClick={timer.reset}>
            <RotateCcw size={18} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      <Select
        label="Focus task (optional)"
        value={timer.state.taskId ?? ''}
        disabled={timer.state.status === 'running'}
        onChange={(e) => {
          const nextTaskId = e.target.value || null;
          const matched = todoTasks.find((t) => t.id === nextTaskId);
          timer.selectTask(nextTaskId, matched?.resource_id ?? null);
        }}
        options={[
          { value: '', label: 'General study block' },
          ...todoTasks.map((t) => ({ value: t.id, label: t.title })),
        ]}
      />

      <ProgressBar
        value={todayMinutes}
        max={MIN_STREAK_MINUTES}
        label={`Studied today: ${todayMinutes} / ${MIN_STREAK_MINUTES} min goal`}
      />

      <ManualSessionSheet
        open={manualOpen}
        tasks={tasks}
        resources={resources}
        saving={savingSession}
        onClose={() => setManualOpen(false)}
        onSave={(payload) => onLogSession({ ...payload, kind: 'manual' })}
      />
    </Card>
  );
}
