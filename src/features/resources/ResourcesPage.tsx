import { BookOpen, Plus } from 'lucide-react';
import { Button, Card, Chip, EmptyState, Skeleton, Tabs, Toast } from '../../components/ui';
import { formatResourceError } from '../../lib/logic/resources';
import { useAuth } from '../auth/authContext';
import { ResourceDetailSheet } from './ResourceDetailSheet';
import { ResourceFormSheet } from './ResourceFormSheet';
import { ResourcesEmptyView, ResourcesPhaseList } from './ResourcesPhaseList';
import { useResourcesScreen } from './useResourcesScreen';

export function ResourcesPage() {
  const { user } = useAuth();
  const s = useResourcesScreen(user?.id ?? '');

  if (s.resourcesQuery.isLoading) {
    return (
      <section className="space-y-4" aria-label="Loading resources">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </section>
    );
  }

  if (s.resourcesQuery.isError) {
    return (
      <Card className="space-y-3">
        <Toast tone="danger" message={formatResourceError(s.resourcesQuery.error)} />
        <Button variant="secondary" onClick={() => void s.resourcesQuery.refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h1 id="page-heading" className="text-lg font-semibold text-text">
            Resources
          </h1>
          <Chip tone={s.activeCount >= s.maxActive ? 'accent' : 'neutral'}>
            Active {s.activeCount}/{s.maxActive}
          </Chip>
        </div>
        <Button
          size="sm"
          onClick={() => {
            s.setEditing(null);
            s.setErrorMsg(null);
            s.setFormOpen(true);
          }}
        >
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Add</span>
        </Button>
      </div>

      {s.errorMsg && !s.formOpen ? (
        <Toast tone="danger" message={s.errorMsg} onDismiss={() => s.setErrorMsg(null)} />
      ) : null}

      {s.resources.length === 0 ? (
        <ResourcesEmptyView
          seedHidden={s.seedHidden}
          importing={s.isImporting}
          onImportSeed={() => void s.handleImportSeed()}
          onAddBlank={() => s.setFormOpen(true)}
        />
      ) : (
        <>
          <Tabs
            ariaLabel="Filter resources"
            value={s.filter}
            onChange={s.setFilter}
            items={[
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'todo', label: 'Todo' },
              { id: 'done', label: 'Done' },
            ]}
          />
          {s.filtered.length === 0 ? (
            <Card padding="none">
              <EmptyState icon={BookOpen} message={`No ${s.filter} resources right now.`} />
            </Card>
          ) : (
            <ResourcesPhaseList
              grouped={s.grouped}
              stepsByResource={s.stepsByResource}
              minutesByResource={s.minutesByResource}
              busy={s.isBusy}
              onOpenDetail={(r) => s.setDetailId(r.id)}
              onStatusChange={(r, next) => void s.handleStatusChange(r, next)}
              onMove={s.handleMove}
            />
          )}
        </>
      )}

      <ResourceFormSheet
        open={s.formOpen}
        initial={s.editing}
        saving={s.isSaving}
        errorMsg={s.formOpen ? s.errorMsg : null}
        onClose={() => {
          s.setFormOpen(false);
          s.setEditing(null);
        }}
        onSave={s.handleSaveForm}
      />
      <ResourceDetailSheet
        resource={s.detailResource}
        steps={s.detailResource ? (s.stepsByResource[s.detailResource.id] ?? []) : []}
        minutesStudied={s.detailResource ? (s.minutesByResource[s.detailResource.id] ?? 0) : 0}
        onClose={() => s.setDetailId(null)}
        onEdit={(r) => {
          s.setDetailId(null);
          s.setEditing(r);
          s.setFormOpen(true);
        }}
        onDelete={s.handleDelete}
        onAddStep={s.handleAddStep}
        onToggleStep={async (step) => {
          await s.handleToggleStep(step);
        }}
        onDeleteStep={async (stepId) => {
          await s.handleDeleteStep(stepId);
        }}
      />
    </section>
  );
}
