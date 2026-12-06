import type { ReactNode } from 'react';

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
