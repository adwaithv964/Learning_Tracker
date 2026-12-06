export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}

export function ProgressBar({ value, max = 100, label, className = '' }: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));

  return (
    <div className={`w-full ${className}`}>
      {label ? (
        <div className="mb-1 flex items-center justify-between text-xs text-text-muted">
          <span>{label}</span>
          <span className="font-medium text-text">{pct}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.max(0, Math.min(safeMax, value))}
        className="h-2 w-full overflow-hidden rounded-pill bg-bg border border-border"
      >
        <div
          className="h-full rounded-pill bg-accent transition-[width] duration-150 motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
