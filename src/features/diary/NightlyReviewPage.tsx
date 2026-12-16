import { CheckSquare } from 'lucide-react';
import { Button, Card, Checkbox, Chip, EmptyState, Skeleton, Toast } from '../../components/ui';
import { formatDisplayDate } from '../../lib/date';
import { useAuth } from '../auth/authContext';
import { DiaryFieldsCard } from './DiaryFieldsCard';
import { MakeCardsSheet } from './MakeCardsSheet';
import { ReviewTaskRow } from './ReviewTaskRow';
import { useNightlyReview } from './useNightlyReview';

export function NightlyReviewPage() {
  const { user } = useAuth();
  const s = useNightlyReview(user?.id ?? '');

  if (s.tasksQuery.isLoading || s.planQuery.isLoading) {
    return (
      <section className="space-y-4" aria-label="Loading nightly review">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-48 w-full" />
      </section>
    );
  }

  if (s.tasksQuery.isError || s.planQuery.isError) {
    return (
      <Card className="space-y-3">
        <Toast tone="danger" message="Could not load today's review." />
        <Button variant="secondary" onClick={() => void s.tasksQuery.refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <div>
        <h1 id="page-heading" className="text-lg font-semibold text-text">
          Nightly review
        </h1>
        <p className="text-xs text-text-muted">{formatDisplayDate(s.today)}</p>
      </div>

      {s.errorMsg ? (
        <Toast tone="danger" message={s.errorMsg} onDismiss={() => s.setErrorMsg(null)} />
      ) : null}
      {s.infoMsg ? (
        <Toast tone="success" message={s.infoMsg} onDismiss={() => s.setInfoMsg(null)} />
      ) : null}

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-text">Today's tasks</h2>
          {s.pendingCount > 0 ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={s.isBusy}
              onClick={() => void s.handleCarry()}
            >
              Carry all ({s.pendingCount}) to tomorrow
            </Button>
          ) : null}
        </div>
        {s.reviewTasks.length === 0 ? (
          <EmptyState icon={CheckSquare} message="No planned tasks scheduled for today." />
        ) : (
          <div className="divide-y divide-border">
            {s.reviewTasks.map((task) => (
              <ReviewTaskRow
                key={task.id}
                task={task}
                busy={s.isBusy}
                onToggleDone={(t) => void s.handleToggleDone(t)}
                onCarry={(t) => void s.handleCarry(new Set([t.id]))}
                onSkip={(t) => void s.handleSkip(t)}
              />
            ))}
          </div>
        )}
      </Card>

      {s.alsoDoneToday.length > 0 ? (
        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-text">Also done today</h2>
            <Chip tone="success">{s.alsoDoneToday.length}</Chip>
          </div>
          <div className="divide-y divide-border">
            {s.alsoDoneToday.map((task) => (
              <div key={task.id} className="py-1.5 flex items-center justify-between gap-2">
                <Checkbox
                  label={task.title}
                  description={task.planned_minutes !== 25 ? `${task.planned_minutes} min` : undefined}
                  checked
                  disabled={s.isBusy}
                  onChange={() => void s.handleToggleDone(task)}
                  className="flex-1 min-w-0"
                />
                <Chip>Quick</Chip>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <DiaryFieldsCard draft={s.draft} onChange={s.setDraft} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="secondary" onClick={() => s.setCardsOpen(true)}>
          Make review cards
        </Button>
        <Button disabled={s.isFinishing} onClick={() => void s.handleFinish()}>
          {s.isFinishing ? 'Saving...' : 'Finish & plan tomorrow'}
        </Button>
      </div>

      <MakeCardsSheet
        open={s.cardsOpen}
        diary={s.draft}
        saving={s.isSavingCards}
        onClose={() => s.setCardsOpen(false)}
        onSaveCards={s.handleSaveCards}
      />
    </section>
  );
}
