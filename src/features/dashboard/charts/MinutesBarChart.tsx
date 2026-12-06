import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import type { DailyMinutesPoint } from '../../../lib/logic/stats';
import { CHART_TOOLTIP_STYLE } from './chartTheme';
import { ChartCard } from './ChartCard';

export function MinutesBarChart({ data }: { data: readonly DailyMinutesPoint[] }) {
  const hasAny = data.some((d) => d.minutes > 0);
  return (
    <ChartCard
      title="Minutes per day"
      subtitle="Last 30 days"
      empty={!hasAny}
      emptyMessage="Complete a Pomodoro or log study minutes to see daily bars."
    >
      <BarChart data={[...data]} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
          interval={6}
          tickLine={false}
          axisLine={{ stroke: 'var(--color-border)' }}
        />
        <YAxis
          tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
        <Bar dataKey="minutes" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartCard>
  );
}
