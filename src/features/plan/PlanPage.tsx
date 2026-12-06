import { Link } from 'react-router-dom';
import { Button, Card, Input, Skeleton, Toast } from '../../components/ui';
import { formatDisplayDate } from '../../lib/date';
import { useAuth } from '../auth/authContext';
import { PlanTaskListCard } from './PlanTaskListCard';
import { PrioritiesCard } from './PrioritiesCard';
import { PullPendingSheet } from './PullPendingSheet';
import { TaskFormSheet } from './TaskFormSheet';
import { usePlanScreen } from './usePlanScreen';

export function PlanPage() {
  const { user } = useAuth();
  const s = usePlanScreen(user?.id ?? '');

  if (s.tasksQuery.isLoading || s.planQuery.isLoading) {
    return (
      <section className="space-y-4" aria-label="Loading plan">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </section>
    );
  }

  if (s.tasksQuery.isError || s.planQuery.isError) {
    return (
      <Card className="space-y-3">
        <Toast tone="danger" message="Could not load plan for this date." />
        <Button variant="secondary" onClick={() => void s.tasksQuery.refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 id="page-heading" className="text-lg font-semibold text-text">
            Plan
          </h1>
          <p className="text-xs text-text-muted">{formatDisplayDate(s.planDate)}</p>
        </div>
        <Link
          to="/nightly-review"
          className="min-h-[44px] px-3 inline-flex items-center rounded-input border border-border bg-surface text-sm font-medium text-text hover:bg-bg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Nightly review
        </Link>
      </div>

      <Card>
        <Input
          label="Plan date"
          type="date"
          value={s.planDate}
          onChange={(e) => {
            if (e.target.value) s.setDate(e.target.value);
          }}
        />
      </Card>

      {s.feedback ? (
        <Toast
          tone={s.feedback.tone}
          message={s.feedback.text}
          onDismiss={() => s.setFeedback(null)}
        />
      ) : null}

      {s.nonActiveWarnings.length > 0 ? (
        <Toast
          tone="info"
          message={`Heads up: ${s.nonActiveWarnings.map((r) => `${r.title} (${r.status})`).join(', ')} is not active.`}
        />
      ) : null}

      <PrioritiesCard
        initialPriorities={s.planQuery.data?.priorities ?? []}
        saving={s.upsertPlan.isPending}
        onSave={async (priorities) => {
          await s.upsertPlan.mutateAsync({ plan_date: s.planDate, priorities });
          s.setFeedback({ tone: 'success', text: 'Priorities saved.' });
        }}
      />

      <PlanTaskListCard
        tasks={s.tasks}
        resourceMap={s.resourceMap}
        pendingPrevCount={s.pendingPrev.length}
        onAdd={() => {
          s.setEditingTask(null);
          s.setFormOpen(true);
        }}
        onPullPending={() => s.setPullOpen(true)}
        onEdit={(task) => {
          s.setEditingTask(task);
          s.setFormOpen(true);
        }}
        onDelete={(id) => void s.deleteTask.mutateAsync(id)}
      />

      <TaskFormSheet
        open={s.formOpen}
        planDate={s.planDate}
        initial={s.editingTask}
        resources={s.resources}
        saving={s.savingTask}
        onClose={() => {
          s.setFormOpen(false);
          s.setEditingTask(null);
        }}
        onSave={s.handleSaveTask}
      />

      <PullPendingSheet
        open={s.pullOpen}
        prevDateLabel={formatDisplayDate(s.prevDate)}
        pendingTasks={s.pendingPrev}
        moving={s.movingPending}
        onClose={() => s.setPullOpen(false)}
        onConfirmMove={s.handlePullConfirm}
      />
    </section>
  );
}
