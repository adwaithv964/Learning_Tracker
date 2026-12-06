import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { Button } from '../../components/ui';

export interface PrintToolbarProps {
  title: string;
  controls?: ReactNode;
}

export function PrintToolbar({ title, controls }: PrintToolbarProps) {
  return (
    <div className="print:hidden bg-surface border-b border-border px-4 py-3 mb-4">
      <div className="max-w-[1120px] mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/settings"
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-input border border-border text-sm font-medium text-text hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Settings</span>
          </Link>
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
