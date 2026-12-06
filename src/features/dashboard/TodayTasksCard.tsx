import { CheckSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, Checkbox, Chip, EmptyState } from '../../components/ui';
import type { Task } from '../../lib/db';

export interface TodayTasksCardProps {
  tasks: readonly Task[];
  busy: boolean;
  onToggleDone: (task: Task) => void;
}

export function TodayTasksCard({ tasks, busy, onToggleDone }: TodayTasksCardProps) {
  const navigate = useNavigate();
  const visibleTasks = tasks.filter((t) => t.status !== 'moved');

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-text">Today's blocks</h2>
        {visibleTasks.length > 0 ? (
          <Chip>
            {visibleTasks.filter((t) => t.status === 'done').length}/{visibleTasks.length} done
          </Chip>
        ) : null}
      </div>

      {visibleTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          message="No study blocks scheduled for today."
          actionLabel="Plan today"
          onAction={() => navigate('/plan')}
        />
      ) : (
        <div className="divide-y divide-border">
          {visibleTasks.map((task) => (
            <div key={task.id} className="py-1.5 flex items-center justify-between gap-2">
              <Checkbox
                label={task.title}
                description={
                  task.planned_start
                    ? `${task.planned_start.slice(0, 5)} · ${task.planned_minutes} min`
                    : `${task.planned_minutes} min`
                }
                checked={task.status === 'done'}
                disabled={busy || task.status === 'skipped'}
                onChange={() => onToggleDone(task)}
                className="flex-1 min-w-0"
              />
              {task.status === 'skipped' ? <Chip>Skipped</Chip> : null}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
