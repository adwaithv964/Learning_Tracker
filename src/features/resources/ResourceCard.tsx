import { ArrowDown, ArrowUp } from 'lucide-react';
import { Card, Chip, IconButton, ProgressBar, StatusPill } from '../../components/ui';
import type { Resource, ResourceStatus, ResourceStep } from '../../lib/db';
import { computeStepProgress } from '../../lib/logic/resources';

const STATUS_OPTIONS: readonly { value: ResourceStatus; label: string }[] = [
  { value: 'todo', label: 'Todo' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'done', label: 'Done' },
];

export interface ResourceCardProps {
  resource: Resource;
  steps: readonly ResourceStep[];
  minutesStudied: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  busy?: boolean;
  onOpenDetail: (resource: Resource) => void;
  onStatusChange: (resource: Resource, nextStatus: ResourceStatus) => void;
  onMove: (resource: Resource, direction: 'up' | 'down') => void;
}

export function ResourceCard({
  resource,
  steps,
  minutesStudied,
  canMoveUp,
  canMoveDown,
  busy = false,
  onOpenDetail,
  onStatusChange,
  onMove,
}: ResourceCardProps) {
  const progress = computeStepProgress(steps);

  return (
    <Card padding="sm" className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpenDetail(resource)}
          className="min-h-[44px] flex-1 text-left rounded-input px-1 -mx-1 py-1 hover:bg-bg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="block text-sm font-semibold text-text leading-snug">
            {resource.title}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5">
            <StatusPill status={resource.status} />
            {resource.provider ? <Chip>{resource.provider}</Chip> : null}
            {minutesStudied > 0 ? <Chip tone="accent">{minutesStudied} min</Chip> : null}
          </span>
        </button>

        <div className="flex items-center shrink-0">
          <IconButton
            label={`Move ${resource.title} up`}
            disabled={!canMoveUp || busy}
            onClick={() => onMove(resource, 'up')}
          >
            <ArrowUp size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
          <IconButton
            label={`Move ${resource.title} down`}
            disabled={!canMoveDown || busy}
            onClick={() => onMove(resource, 'down')}
          >
            <ArrowDown size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      {progress.total > 0 ? (
        <ProgressBar
          value={progress.done}
          max={progress.total}
          label={`${progress.done}/${progress.total} steps`}
        />
      ) : null}

      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label={`Status for ${resource.title}`}
      >
        {STATUS_OPTIONS.map((opt) => {
          const selected = resource.status === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={busy || selected}
              aria-pressed={selected}
              onClick={() => onStatusChange(resource, opt.value)}
              className={`min-h-[44px] px-3 rounded-pill border text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default ${
                selected
                  ? 'bg-accent text-accent-fg border-accent'
                  : 'bg-bg text-text-muted border-border hover:text-text'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
