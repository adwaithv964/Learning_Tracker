import { useMemo, useState } from 'react';
import { addDays, todayInTimezone } from '../../lib/date';
import {
  useAllCards,
  useCreateReviewCards,
  useDeleteReviewCard,
  useDueCards,
  useRecordCardReview,
  useResources,
  useUserSettings,
  type ReviewCard,
  type ReviewResult,
} from '../../lib/db';

export function useReviewScreen(userId: string) {
  const settingsQuery = useUserSettings(userId);
  const timezone = settingsQuery.data?.timezone ?? 'Asia/Kolkata';
  const dailyLimit = settingsQuery.data?.daily_card_limit ?? 20;
  const today = useMemo(() => todayInTimezone(timezone), [timezone]);
  const tomorrow = useMemo(() => addDays(today, 1), [today]);

  const dueQuery = useDueCards(userId, today, dailyLimit);
  const allQuery = useAllCards(userId);
  const resourcesQuery = useResources(userId);

  const recordReview = useRecordCardReview(userId);
  const createCards = useCreateReviewCards(userId);
  const deleteCard = useDeleteReviewCard(userId);

  const [tab, setTab] = useState<'queue' | 'all'>('queue');
  const [revealed, setRevealed] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'danger'; text: string } | null>(
    null,
  );

  const dueCards = useMemo(() => dueQuery.data ?? [], [dueQuery.data]);
  const allCards = useMemo(() => allQuery.data ?? [], [allQuery.data]);
  const resources = useMemo(() => resourcesQuery.data ?? [], [resourcesQuery.data]);
  const currentCard: ReviewCard | null = dueCards[0] ?? null;

  const handleAnswer = async (result: ReviewResult) => {
    if (!currentCard) return;
    setFeedback(null);
    try {
      const updated = await recordReview.mutateAsync({ card: currentCard, result, today });
      setRevealed(false);
      setFeedback({
        tone: 'success',
        text:
          updated.stage >= 5 ? 'Card mastered.' : `Scheduled next review for ${updated.due_date}.`,
      });
    } catch (err) {
      setFeedback({
        tone: 'danger',
        text: err instanceof Error ? err.message : 'Could not save review.',
      });
    }
  };

  const handleAddCard = async (payload: {
    front: string;
    back: string;
    resource_id: string | null;
    dueWhen: 'today' | 'tomorrow';
  }) => {
    setFeedback(null);
    await createCards.mutateAsync([
      {
        front: payload.front,
        back: payload.back,
        resource_id: payload.resource_id,
        due_date: payload.dueWhen === 'today' ? today : tomorrow,
      },
    ]);
    setAddOpen(false);
    setFeedback({ tone: 'success', text: 'Card added.' });
  };

  return {
    today,
    dueQuery,
    allQuery,
    dueCards,
    allCards,
    resources,
    currentCard,
    tab,
    setTab,
    revealed,
    setRevealed,
    addOpen,
    setAddOpen,
    feedback,
    setFeedback,
    isAnswering: recordReview.isPending,
    isAdding: createCards.isPending,
    handleAnswer,
    handleAddCard,
    handleDeleteCard: (id: string) => deleteCard.mutateAsync(id),
  };
}
