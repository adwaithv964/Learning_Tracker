import { ArrowDown, ArrowUp } from 'lucide-react';
import { Button, Card, Checkbox, IconButton } from '../../components/ui';
import {
  TODAY_CARD_LABELS,
  type TodayCardId,
  type TodayCardLayoutItem,
} from '../../lib/logic/todayLayout';

export interface TodayLayoutCardProps {
  layout: readonly TodayCardLayoutItem[];
  busy: boolean;
  onToggle: (cardId: TodayCardId) => void;
  onMove: (cardId: TodayCardId, dir: 'up' | 'down') => void;
  onReset: () => void;
}

export function TodayLayoutCard({
  layout,
  busy,
  onToggle,
  onMove,
  onReset,
}: TodayLayoutCardProps) {
  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-text">Today page</h2>
          <p className="text-xs text-text-muted">Show, hide, and reorder cards on Today.</p>
        </div>
        <Button variant="ghost" size="sm" disabled={busy} onClick={onReset}>
          Reset
        </Button>
      </div>

      <ul className="divide-y divide-border">
        {layout.map((item, idx) => {
          const label = TODAY_CARD_LABELS[item.id];
          return (
            <li key={item.id} className="py-1 flex items-center justify-between gap-2">
              <Checkbox
                label={label}
                checked={item.visible}
                disabled={busy}
                onChange={() => onToggle(item.id)}
                className="flex-1 min-w-0"
              />
              <div className="flex items-center shrink-0">
                <IconButton
                  label={`Move ${label} up`}
                  disabled={busy || idx === 0}
                  onClick={() => onMove(item.id, 'up')}
                >
                  <ArrowUp size={18} strokeWidth={1.75} aria-hidden="true" />
                </IconButton>
                <IconButton
                  label={`Move ${label} down`}
                  disabled={busy || idx === layout.length - 1}
                  onClick={() => onMove(item.id, 'down')}
                >
                  <ArrowDown size={18} strokeWidth={1.75} aria-hidden="true" />
                </IconButton>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
