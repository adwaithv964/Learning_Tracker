import { Link } from 'react-router-dom';
import { RotateCw } from 'lucide-react';
import { Card, LinkButton } from '../../components/ui';

export function TodayPrioritiesCard({ priorities }: { priorities: readonly string[] }) {
  return (
    <Card className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-text">Top 3 priorities</h2>
        <Link
          to="/plan"
          className="text-xs font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          Edit plan
        </Link>
      </div>
      {priorities.length === 0 ? (
        <p className="text-sm text-text-muted">No priorities set for today yet.</p>
      ) : (
        <ol className="space-y-1.5 text-sm text-text list-decimal list-inside">
          {priorities.map((item, index) => (
            <li key={`${index}-${item}`} className="leading-snug">
              {item}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

export function TodayReviewDueCard({ dueCount }: { dueCount: number }) {
  return (
    <Card className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <RotateCw
          size={20}
          strokeWidth={1.75}
          className="text-accent shrink-0"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text">Review due: {dueCount} cards</p>
          <p className="text-xs text-text-muted">
            {dueCount > 0 ? 'Quick recall keeps concepts sharp.' : 'All caught up for today.'}
          </p>
        </div>
      </div>
      <LinkButton to="/review" variant="primary" size="sm" className="shrink-0">
        {dueCount > 0 ? 'Review' : 'Open'}
      </LinkButton>
    </Card>
  );
}

export interface TodaySidebarCardsProps {
  priorities: readonly string[];
  dueCount: number;
}

export function TodaySidebarCards({ priorities, dueCount }: TodaySidebarCardsProps) {
  return (
    <div className="space-y-4">
      <TodayPrioritiesCard priorities={priorities} />
      <TodayReviewDueCard dueCount={dueCount} />
    </div>
  );
}
