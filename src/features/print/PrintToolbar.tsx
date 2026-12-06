import type { ReactNode } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { Button, LinkButton } from '../../components/ui';

export interface PrintToolbarProps {
  title: string;
  controls?: ReactNode;
}

export function PrintToolbar({ title, controls }: PrintToolbarProps) {
  return (
    <div className="print:hidden bg-surface border-b border-border px-4 py-3 mb-4">
      <div className="max-w-[1120px] mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <LinkButton to="/settings" variant="secondary" size="sm">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Settings</span>
          </LinkButton>
          <span className="text-sm font-semibold text-text">{title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {controls}
          <Button size="sm" onClick={() => window.print()}>
            <Printer size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Print / Save PDF</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
