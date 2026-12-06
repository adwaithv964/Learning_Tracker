import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import type { WeeklyRatePoint } from '../../../lib/logic/stats';
import { CHART_TOOLTIP_STYLE } from './chartTheme';
import { ChartCard } from './ChartCard';

export function WeeklyTasksChart({ data }: { data: readonly WeeklyRatePoint[] }) {
  const hasAny = data.some((d) => d.total > 0);
  return (
    <ChartCard
      title="Tasks done % per week"
      subtitle="Last 8 weeks"
      empty={!hasAny}
      emptyMessage="Plan and complete tasks to track weekly completion rate."
    >
      <BarChart data={[...data]} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
          tickLine={false}
          axisLine={{ stroke: 'var(--color-border)' }}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
        <Bar dataKey="pct" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartCard>
  );
}
