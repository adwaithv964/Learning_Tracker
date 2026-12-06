import { Button, Card, Chip } from '../../components/ui';
import type { ReviewCard, ReviewResult } from '../../lib/db';
import { LEITNER_INTERVALS } from '../../lib/logic/spaced';

export interface ReviewQueueCardProps {
  card: ReviewCard;
  remainingCount: number;
  revealed: boolean;
  answering: boolean;
  onReveal: () => void;
  onAnswer: (result: ReviewResult) => void;
}

export function ReviewQueueCard({
  card,
  remainingCount,
  revealed,
  answering,
  onReveal,
  onAnswer,
}: ReviewQueueCardProps) {
  const nextDays = LEITNER_INTERVALS[card.stage] ?? 60;

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-text-muted">{remainingCount} due remaining</span>
        <Chip tone="accent">Stage {card.stage}</Chip>
      </div>

      <div className="py-2 space-y-3">
        <p className="text-base font-semibold text-text whitespace-pre-wrap">{card.front}</p>

        {revealed ? (
          <div className="border-t border-border pt-3 space-y-1">
            <p className="text-xs font-medium text-text-muted uppercase tracking-wide">Answer</p>
            <p className="text-sm text-text whitespace-pre-wrap">{card.back}</p>
          </div>
        ) : null}
      </div>

      {!revealed ? (
        <Button fullWidth onClick={onReveal}>
          Show answer
        </Button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" disabled={answering} onClick={() => onAnswer('again')}>
            Again (1d)
          </Button>
          <Button disabled={answering} onClick={() => onAnswer('got_it')}>
            Got it (+{nextDays}d)
          </Button>
        </div>
      )}
    </Card>
  );
}
