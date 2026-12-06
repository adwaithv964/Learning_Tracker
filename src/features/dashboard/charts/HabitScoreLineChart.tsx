import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts';
import type { HabitScorePoint } from '../../../lib/logic/stats';
import { CHART_TOOLTIP_STYLE } from './chartTheme';
import { ChartCard } from './ChartCard';

export function HabitScoreLineChart({ data }: { data: readonly HabitScorePoint[] }) {
  const hasAny = data.some((d) => d.score > 0);
  return (
    <ChartCard
      title="Habit score graph"
      subtitle="Daily score (0–10) for selected month"
      empty={!hasAny}
      emptyMessage="Tick habits in the grid above to plot your daily 0–10 score."
    >
      <LineChart data={[...data]} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
        <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
          interval={4}
          tickLine={false}
          axisLine={{ stroke: 'var(--color-border)' }}
        />
        <YAxis
          domain={[0, 10]}
          ticks={[0, 2, 4, 6, 8, 10]}
          tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
        <Line
          type="monotone"
          dataKey="score"
          stroke="var(--color-accent)"
          strokeWidth={2}
          dot={{ r: 3, fill: 'var(--color-accent)', strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ChartCard>
  );
}
