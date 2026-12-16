import { Chip } from '../../components/ui';
import type { Resource, Task } from '../../lib/db';
import { QuickWinRow } from './QuickWinRow';

export interface TodayWinsSectionProps {
  quickTasks: readonly Task[];
  resourceMap: ReadonlyMap<string, Resource>;
  busy: boolean;
  onToggleDone: (task: Task) => void;
  onEdit: (id: string, title: string) => Promise<boolean>;
  onDelete: (id: string) => Promise<void>;
}

export function TodayWinsSection({
  quickTasks,
  resourceMap,
  busy,
  onToggleDone,
  onEdit,
  onDelete,
}: TodayWinsSectionProps) {
  const doneCount = quickTasks.filter((t) => t.status === 'done').length;

  return (
    <div className="border-t border-border pt-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-text">Today's wins</h3>
        {quickTasks.length > 0 ? (
          <Chip tone={doneCount > 0 ? 'success' : 'neutral'}>
            {doneCount}/{quickTasks.length} done
          </Chip>
        ) : null}
      </div>

      {quickTasks.length === 0 ? (
        <p className="text-xs text-text-muted">
          Log something you finished or add a same-day task above.
        </p>
      ) : (
        <div className="divide-y divide-border">
          {quickTasks.map((task) => (
            <QuickWinRow
              key={task.id}
              task={task}
              resource={task.resource_id ? resourceMap.get(task.resource_id) : undefined}
              busy={busy}
              onToggleDone={onToggleDone}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
