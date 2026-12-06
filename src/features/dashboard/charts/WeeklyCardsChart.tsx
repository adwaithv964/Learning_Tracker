import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import type { WeeklyCardsPoint } from '../../../lib/logic/stats';
import { CHART_TOOLTIP_STYLE } from './chartTheme';
import { ChartCard } from './ChartCard';

export function WeeklyCardsChart({ data }: { data: readonly WeeklyCardsPoint[] }) {
  const hasAny = data.some((d) => d.count > 0);
  return (
    <ChartCard
      title="Cards reviewed per week"
      subtitle="Last 8 weeks"
      empty={!hasAny}
      emptyMessage="Review spaced-repetition cards to see weekly recall volume."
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
          allowDecimals={false}
          tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
        <Bar dataKey="count" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartCard>
  );
}
