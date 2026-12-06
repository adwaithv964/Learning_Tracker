import { Card } from '../../components/ui';

export interface StatsSummaryCardsProps {
  currentStreak: number;
  bestStreak: number;
  minutes30d: number;
  todayScore: number;
}

export function StatsSummaryCards({
  currentStreak,
  bestStreak,
  minutes30d,
  todayScore,
}: StatsSummaryCardsProps) {
  const items = [
    { label: 'Current streak', value: `${currentStreak}d` },
    { label: 'Best streak', value: `${bestStreak}d` },
    { label: 'Last 30 days', value: `${minutes30d}m` },
    { label: 'Today habit score', value: `${todayScore}/10` },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((item) => (
        <Card key={item.label} padding="sm" className="space-y-1">
          <p className="text-xs text-text-muted">{item.label}</p>
          <p className="text-lg font-semibold tabular-nums text-text">{item.value}</p>
        </Card>
      ))}
    </div>
  );
}
