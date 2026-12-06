import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import type { ResourceMinutesPoint } from '../../../lib/logic/stats';
import { CHART_TOOLTIP_STYLE } from './chartTheme';
import { ChartCard } from './ChartCard';

export function TopResourcesChart({ data }: { data: readonly ResourceMinutesPoint[] }) {
  return (
    <ChartCard
      title="Minutes per resource"
      subtitle="Top 8 resources"
      empty={data.length === 0}
      emptyMessage="Log study sessions linked to resources to compare time spent."
      height={Math.max(160, data.length * 32 + 30)}
    >
      <BarChart
        data={[...data]}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
      >
        <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
          tickLine={false}
          axisLine={{ stroke: 'var(--color-border)' }}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={110}
          tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
        <Bar dataKey="minutes" fill="var(--color-accent)" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ChartCard>
  );
}
