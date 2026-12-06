import { BookOpen } from 'lucide-react';
import { Button, Card, EmptyState } from '../../components/ui';
import type { Resource, ResourceStatus, ResourceStep } from '../../lib/db';
import { PHASE_LABELS, type PhaseNumber } from '../../lib/logic/resources';
import { ResourceCard } from './ResourceCard';

export interface ResourcesEmptyViewProps {
  seedHidden: boolean;
  importing: boolean;
  onImportSeed: () => void;
  onAddBlank: () => void;
}

export function ResourcesEmptyView({
  seedHidden,
  importing,
  onImportSeed,
  onAddBlank,
}: ResourcesEmptyViewProps) {
  return (
    <Card padding="none" className="p-4 space-y-2">
      <EmptyState
        icon={BookOpen}
        message={
          seedHidden
            ? 'No resources yet. Add one to start tracking your study path.'
            : 'Load your 25 starter learning resources or start with a blank list.'
        }
        actionLabel={
          seedHidden ? 'Add resource' : importing ? 'Importing...' : 'Load starter resources'
        }
        onAction={seedHidden ? onAddBlank : importing ? undefined : onImportSeed}
      />
      {!seedHidden ? (
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" onClick={onAddBlank}>
            Add blank resource instead
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

export interface ResourcesPhaseListProps {
  grouped: Record<PhaseNumber, Resource[]>;
  stepsByResource: Record<string, ResourceStep[]>;
  minutesByResource: Record<string, number>;
  busy: boolean;
  onOpenDetail: (resource: Resource) => void;
  onStatusChange: (resource: Resource, nextStatus: ResourceStatus) => void;
  onMove: (resource: Resource, direction: 'up' | 'down') => void;
}

export function ResourcesPhaseList({
  grouped,
  stepsByResource,
  minutesByResource,
  busy,
  onOpenDetail,
  onStatusChange,
  onMove,
}: ResourcesPhaseListProps) {
  return (
    <div className="space-y-6">
      {([1, 2, 3, 4] as const).map((phase) => {
        const list = grouped[phase];
        if (list.length === 0) return null;
        return (
          <div key={phase} className="space-y-2">
            <h2 className="text-sm font-semibold text-text-muted">{PHASE_LABELS[phase]}</h2>
            <div className="space-y-2">
              {list.map((res, idx) => (
                <ResourceCard
                  key={res.id}
                  resource={res}
                  steps={stepsByResource[res.id] ?? []}
                  minutesStudied={minutesByResource[res.id] ?? 0}
                  canMoveUp={idx > 0}
                  canMoveDown={idx < list.length - 1}
                  busy={busy}
                  onOpenDetail={onOpenDetail}
                  onStatusChange={onStatusChange}
                  onMove={onMove}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
