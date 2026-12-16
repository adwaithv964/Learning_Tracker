import { CalendarPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, Card, Chip, EmptyState, IconButton } from '../../components/ui';
import type { Resource, Task } from '../../lib/db';

export interface PlanTaskListCardProps {
  tasks: readonly Task[];
  resourceMap: ReadonlyMap<string, Resource>;
  pendingPrevCount: number;
  onAdd: () => void;
  onPullPending: () => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function PlanTaskListCard({
  tasks,
  resourceMap,
  pendingPrevCount,
  onAdd,
  onPullPending,
  onEdit,
  onDelete,
}: PlanTaskListCardProps) {
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text">Study blocks</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onPullPending}>
            Pull pending{pendingPrevCount > 0 ? ` (${pendingPrevCount})` : ''}
          </Button>
          <Button size="sm" onClick={onAdd}>
            <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Add task</span>
          </Button>
        </div>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          message="No study blocks planned for this date yet."
          actionLabel="Add task"
          onAction={onAdd}
        />
      ) : (
        <ul className="divide-y divide-border">
          {tasks.map((task) => {
            const linkedResource = task.resource_id ? resourceMap.get(task.resource_id) : null;
            return (
              <li key={task.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-medium text-text truncate">{task.title}</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {task.planned_start ? <Chip>{task.planned_start.slice(0, 5)}</Chip> : null}
                    <Chip tone="accent">{task.planned_minutes} min</Chip>
                    {linkedResource ? <Chip>{linkedResource.title}</Chip> : null}
                    {task.source === 'quick' ? <Chip>Quick</Chip> : null}
                    {task.moved_from ? <Chip>Carried</Chip> : null}
                    {task.status !== 'todo' ? <Chip>{task.status}</Chip> : null}
                  </div>
                </div>
                <div className="flex items-center shrink-0">
                  <IconButton label={`Edit ${task.title}`} onClick={() => onEdit(task)}>
                    <Pencil size={18} strokeWidth={1.75} aria-hidden="true" />
                  </IconButton>
                  <IconButton label={`Delete ${task.title}`} onClick={() => onDelete(task.id)}>
                    <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
