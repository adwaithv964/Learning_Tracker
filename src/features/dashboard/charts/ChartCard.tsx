import type { ReactElement } from 'react';
import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer } from 'recharts';
import { Card, EmptyState } from '../../../components/ui';

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  empty?: boolean;
  emptyMessage?: string;
  height?: number;
  children: ReactElement;
}

export function ChartCard({
  title,
  subtitle,
  empty = false,
  emptyMessage = 'No data recorded yet.',
  height = 190,
  children,
}: ChartCardProps) {
  return (
    <Card className="space-y-2">
      <div>
        <h2 className="text-base font-semibold text-text">{title}</h2>
        {subtitle ? <p className="text-xs text-text-muted">{subtitle}</p> : null}
      </div>
      {empty ? (
        <EmptyState icon={BarChart3} message={emptyMessage} />
      ) : (
        <div className="w-full" style={{ height }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            {children}
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
