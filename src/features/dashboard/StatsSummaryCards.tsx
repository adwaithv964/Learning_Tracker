import { Card } from '../../components/ui';
import type { TaskProgressSummary } from '../../lib/logic/stats';

export interface StatsSummaryCardsProps {
  currentStreak: number;
  bestStreak: number;
  minutes30d: number;
  todayScore: number;
  taskProgress: TaskProgressSummary;
}

export function StatsSummaryCards({
  currentStreak,
  bestStreak,
  minutes30d,
  todayScore,
  taskProgress,
}: StatsSummaryCardsProps) {
  const items: Array<{ label: string; value: string; hint?: string }> = [
    { label: 'Current streak', value: `${currentStreak}d` },
    { label: 'Best streak', value: `${bestStreak}d` },
    { label: 'Last 30 days', value: `${minutes30d}m` },
    { label: 'Today habit score', value: `${todayScore}/10` },
    {
      label: 'Tasks done (week)',
      value: String(taskProgress.weekDone),
      hint: `${taskProgress.todayDone} today · ${taskProgress.days30Done} in 30d`,
    },
    {
      label: 'Unplanned wins',
      value: String(taskProgress.days30QuickDone),
      hint: `${taskProgress.days30PlannedDone} planned · ${taskProgress.weekQuickDone} this week`,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {items.map((item) => (
        <Card key={item.label} padding="sm" className="space-y-1">
          <p className="text-xs text-text-muted">{item.label}</p>
          <p className="text-lg font-semibold tabular-nums text-text">{item.value}</p>
          {item.hint ? <p className="text-xs text-text-muted">{item.hint}</p> : null}
        </Card>
      ))}
    </div>
  );
}
