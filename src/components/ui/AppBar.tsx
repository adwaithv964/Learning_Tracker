import type { ReactNode } from 'react';

export interface AppBarProps {
  title: string;
  actions?: ReactNode;
  className?: string;
}

export function AppBar({ title, actions, className = '' }: AppBarProps) {
  return (
    <header className={`sticky top-0 z-20 bg-surface border-b border-border ${className}`}>
      <div className="max-w-[960px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <span className="text-base font-semibold tracking-tight text-text truncate">{title}</span>
        {actions ? <div className="flex items-center gap-1 shrink-0">{actions}</div> : null}
      </div>
    </header>
  );
}
