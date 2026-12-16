import { AlertCircle, CheckCircle2, Info, X, type LucideIcon } from 'lucide-react';
import { Button } from './Button';
import { IconButton } from './IconButton';

export type ToastTone = 'info' | 'success' | 'danger';

export interface ToastProps {
  message: string;
  tone?: ToastTone;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  className?: string;
}

const TONE_ICON = {
  info: Info,
  success: CheckCircle2,
  danger: AlertCircle,
} as const;

const TONE_COLOR = {
  info: 'text-accent',
  success: 'text-success',
  danger: 'text-danger',
} as const;

export function Toast({
  message,
  tone = 'info',
  icon,
  actionLabel,
  onAction,
  onDismiss,
  className = '',
}: ToastProps) {
  const Icon = icon ?? TONE_ICON[tone];

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-3 rounded-card border border-border bg-surface px-3 py-2.5 text-sm text-text ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <Icon
          size={20}
          strokeWidth={1.75}
          className={`shrink-0 mt-0.5 ${TONE_COLOR[tone]}`}
          aria-hidden="true"
        />
        <span className="min-w-0 break-words leading-snug">{message}</span>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {actionLabel && onAction ? (
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
        {onDismiss ? (
          <IconButton label="Dismiss notification" onClick={onDismiss}>
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
        ) : null}
      </div>
    </div>
  );
}
