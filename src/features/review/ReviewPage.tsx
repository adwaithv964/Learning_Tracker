import { Plus, RotateCw } from 'lucide-react';
import { Button, Card, EmptyState, Skeleton, Tabs, Toast } from '../../components/ui';
import { useAuth } from '../auth/authContext';
import { AddCardSheet } from './AddCardSheet';
import { CardListSection } from './CardListSection';
import { ReviewQueueCard } from './ReviewQueueCard';
import { useReviewScreen } from './useReviewScreen';

export function ReviewPage() {
  const { user } = useAuth();
  const s = useReviewScreen(user?.id ?? '');

  if (s.dueQuery.isLoading || s.allQuery.isLoading) {
    return (
      <section className="space-y-4" aria-label="Loading review queue">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-44 w-full" />
      </section>
    );
  }

  if (s.dueQuery.isError || s.allQuery.isError) {
    return (
      <Card className="space-y-3">
        <Toast tone="danger" message="Could not load review cards." />
        <Button variant="secondary" onClick={() => void s.dueQuery.refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  return (
    <section aria-labelledby="page-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 id="page-heading" className="text-lg font-semibold text-text">
          Review
        </h1>
        <Button size="sm" onClick={() => s.setAddOpen(true)}>
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Add card</span>
        </Button>
      </div>

      {s.feedback ? (
        <Toast
          tone={s.feedback.tone}
          message={s.feedback.text}
          onDismiss={() => s.setFeedback(null)}
        />
      ) : null}

      <Tabs
        ariaLabel="Review views"
        value={s.tab}
        onChange={s.setTab}
        items={[
          { id: 'queue', label: `Due (${s.dueCards.length})` },
          { id: 'all', label: `All (${s.allCards.length})` },
        ]}
      />

      {s.tab === 'queue' ? (
        s.currentCard ? (
          <ReviewQueueCard
            card={s.currentCard}
            remainingCount={s.dueCards.length}
            revealed={s.revealed}
            answering={s.isAnswering}
            onReveal={() => s.setRevealed(true)}
            onAnswer={(result) => void s.handleAnswer(result)}
          />
        ) : (
          <Card padding="none">
            <EmptyState
              icon={RotateCw}
              message="No cards due right now. You are all caught up."
              actionLabel="Add card"
              onAction={() => s.setAddOpen(true)}
            />
          </Card>
        )
      ) : (
        <CardListSection cards={s.allCards} onDelete={s.handleDeleteCard} />
      )}

      <AddCardSheet
        open={s.addOpen}
        resources={s.resources}
        saving={s.isAdding}
        onClose={() => s.setAddOpen(false)}
        onSave={s.handleAddCard}
      />
    </section>
  );
}
