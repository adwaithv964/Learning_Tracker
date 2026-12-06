import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ChipTone = 'neutral' | 'accent' | 'success' | 'danger';
export type ResourceStatus = 'todo' | 'active' | 'paused' | 'done';

export interface ChipProps {
  tone?: ChipTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<ChipTone, string> = {
  neutral: 'bg-bg border-border text-text-muted',
  accent: 'bg-bg border-accent text-accent',
  success: 'bg-bg border-success text-success',
  danger: 'bg-bg border-danger text-danger',
};

export function Chip({ tone = 'neutral', children, className = '' }: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-xs font-medium leading-4 ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

const STATUS_META: Record<ResourceStatus, { label: string; tone: ChipTone; dot: string }> = {
  todo: { label: 'Todo', tone: 'neutral', dot: 'bg-text-muted' },
  active: { label: 'Active', tone: 'accent', dot: 'bg-accent' },
  paused: { label: 'Paused', tone: 'neutral', dot: 'bg-border' },
  done: { label: 'Done', tone: 'success', dot: 'bg-success' },
};

export function StatusPill({
  status,
  className = '',
}: {
  status: ResourceStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <Chip tone={meta.tone} className={className}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      <span>{meta.label}</span>
    </Chip>
  );
}

export interface ChoiceChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected: boolean;
  children: ReactNode;
}

export function ChoiceChip({ selected, children, className = '', ...rest }: ChoiceChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`min-h-[44px] px-3 rounded-pill border text-xs font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-default ${
        selected
          ? 'bg-accent text-accent-fg border-accent'
          : 'bg-bg text-text-muted border-border hover:text-text'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
