import type { ReactNode } from 'react';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import { Card } from './Card';

export interface AccordionProps {
  id: string;
  title: string;
  icon?: LucideIcon;
  open: boolean;
  onToggle: () => void;
  desktopAlwaysOpen?: boolean;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Accordion({
  id,
  title,
  icon: Icon,
  open,
  onToggle,
  desktopAlwaysOpen = true,
  actions,
  children,
  className = '',
}: AccordionProps) {
  const panelId = `${id}-panel`;
  const headingId = `${id}-heading`;

  const titleNode = (
    <span className="flex items-center gap-2 min-w-0">
      {Icon ? (
        <Icon size={20} strokeWidth={1.75} className="text-accent shrink-0" aria-hidden="true" />
      ) : null}
      <span className="break-words">{title}</span>
    </span>
  );

  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-20">
      <Card className={`space-y-3 ${className}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id={headingId} className="flex-1 min-w-0 text-lg font-semibold text-text">
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={open}
              aria-controls={panelId}
              className={`w-full min-h-[44px] flex items-center justify-between gap-3 text-left rounded-input transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                desktopAlwaysOpen ? 'lg:hidden' : ''
              }`}
            >
              {titleNode}
              <ChevronDown
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className={`shrink-0 text-text-muted transition-transform duration-150 motion-reduce:transition-none ${
                  open ? 'rotate-180' : ''
                }`}
              />
            </button>
            {desktopAlwaysOpen ? (
              <span className="hidden lg:flex items-center gap-2 min-w-0">{titleNode}</span>
            ) : null}
          </h2>
          {actions ? (
            <div
              className={
                open
                  ? 'flex items-center gap-2 shrink-0'
                  : desktopAlwaysOpen
                    ? 'hidden lg:flex items-center gap-2 shrink-0'
                    : 'hidden'
              }
            >
              {actions}
            </div>
          ) : null}
        </div>

        <div
          id={panelId}
          className={open ? 'block space-y-3' : desktopAlwaysOpen ? 'hidden lg:block space-y-3' : 'hidden'}
        >
          {children}
        </div>
      </Card>
    </section>
  );
}
