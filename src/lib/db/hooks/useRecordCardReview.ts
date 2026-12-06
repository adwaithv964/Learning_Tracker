import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { IsoDate } from '../../date';
import { nextCardSchedule } from '../../logic/spaced';
import { updateReviewCard, type ReviewCard } from '../reviewCards';
import { createReviewLog, type ReviewResult } from '../reviewLogs';

export function useRecordCardReview(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      card,
      result,
      today,
    }: {
      card: ReviewCard;
      result: ReviewResult;
      today: IsoDate;
    }) => {
      const next = nextCardSchedule(card.stage, result, today);
      const updated = await updateReviewCard(card.id, {
        stage: next.stageAfter,
        due_date: next.dueDate,
        last_reviewed: next.lastReviewed,
      });
      await createReviewLog(userId, {
        card_id: card.id,
        reviewed_on: today,
        result,
        stage_before: next.stageBefore,
        stage_after: next.stageAfter,
      });
      return updated;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['review_cards', userId] });
      void qc.invalidateQueries({ queryKey: ['review_logs', userId] });
    },
  });
}
