import { useId, useState } from 'react';
import { ChevronDown, Pause, Play, RotateCcw } from 'lucide-react';
import { Button, Card, Chip, ProgressBar, Select } from '../../components/ui';
import type { Resource, Task } from '../../lib/db';
import { clampPomodoroMinutes, formatTimerMmSs } from '../../lib/logic/pomodoro';
import { MIN_STREAK_MINUTES } from '../../lib/logic/streak';
import { ManualSessionSheet } from './ManualSessionSheet';
import { PomodoroDurationControls } from './PomodoroDurationControls';
import { usePomodoroTimer } from './usePomodoroTimer';

export interface PomodoroCardProps {
  userId: string;
  preferredFocusMinutes: number | undefined;
  todayMinutes: number;
  tasks: readonly Task[];
  resources: readonly Resource[];
  savingSession: boolean;
  onChangeFocusMinutes: (minutes: number) => Promise<void>;
  onLogSession: (payload: {
    minutes: number;
    kind: 'pomodoro' | 'manual';
    task_id: string | null;
    resource_id: string | null;
  }) => Promise<void>;
}

export function PomodoroCard({
  userId,
  preferredFocusMinutes,
  todayMinutes,
  tasks,
  resources,
  savingSession,
  onChangeFocusMinutes,
  onLogSession,
}: PomodoroCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const panelId = useId();
  const timer = usePomodoroTimer(userId, preferredFocusMinutes, onLogSession);
  const todoTasks = tasks.filter((t) => t.status === 'todo');
  const isRunning = timer.state.status === 'running';
  const focusMinutes = timer.state.focusMinutes;

  const handleSelectMinutes = (next: number) => {
    if (isRunning) return;
    const clamped = clampPomodoroMinutes(next);
    timer.changeFocusMinutes(clamped);
    void onChangeFocusMinutes(clamped);
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="min-h-[44px] flex-1 min-w-0 flex items-center gap-2 text-left rounded-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="text-base font-semibold text-text">Pomodoro</span>
          <Chip tone={timer.state.phase === 'focus' ? 'accent' : 'success'}>
            {timer.state.phase === 'focus' ? `Focus ${focusMinutes}m` : 'Break 5m'}
          </Chip>
          <span className="text-base font-semibold tabular-nums tracking-tight text-text">
            {formatTimerMmSs(timer.remainingMs)}
          </span>
          <ChevronDown
            size={18}
            strokeWidth={1.75}
            aria-hidden="true"
            className={`text-text-muted shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {isRunning ? (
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
        </div>
      </div>

      {expanded ? (
        <div id={panelId} className="space-y-3 pt-2 border-t border-border">
          <PomodoroDurationControls
            focusMinutes={focusMinutes}
            disabled={isRunning}
            onSelect={handleSelectMinutes}
          />

          <Select
            label="Focus task (optional)"
            value={timer.state.taskId ?? ''}
            disabled={isRunning}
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

          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={timer.reset}>
              <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Reset</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setManualOpen(true)}>
              Log manual
            </Button>
          </div>
        </div>
      ) : null}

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
