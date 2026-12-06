import { useState } from 'react';
import { RotateCw, Trash2 } from 'lucide-react';
import { Card, Chip, ConfirmDialog, EmptyState, IconButton } from '../../components/ui';
import type { ReviewCard } from '../../lib/db';

export interface CardListSectionProps {
  cards: readonly ReviewCard[];
  onDelete: (id: string) => Promise<void>;
}

export function CardListSection({ cards, onDelete }: CardListSectionProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  if (cards.length === 0) {
    return (
      <Card padding="none">
        <EmptyState
          icon={RotateCw}
          message="No review cards yet. Add one or create them from your nightly diary."
        />
      </Card>
    );
  }

  return (
    <>
      <Card padding="none">
        <ul className="divide-y divide-border">
          {cards.map((card) => (
            <li key={card.id} className="p-3 flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-medium text-text truncate">{card.front}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Chip tone={card.stage >= 5 ? 'success' : 'accent'}>
                    {card.stage >= 5 ? 'Mastered' : `Stage ${card.stage}`}
                  </Chip>
                  <Chip>Due {card.due_date}</Chip>
                </div>
              </div>
              <IconButton label={`Delete card ${card.front}`} onClick={() => setConfirmId(card.id)}>
                <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
              </IconButton>
            </li>
          ))}
        </ul>
      </Card>

      <ConfirmDialog
        open={Boolean(confirmId)}
        onClose={() => setConfirmId(null)}
        onConfirm={() => {
          if (confirmId) void onDelete(confirmId);
        }}
        title="Delete card?"
        message="This removes the review card and its review history."
        confirmLabel="Delete"
        danger
      />
    </>
  );
}
