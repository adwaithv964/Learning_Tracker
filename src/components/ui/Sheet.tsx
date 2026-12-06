import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

let openSheetCount = 0;
let savedBodyOverflow = '';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Sheet({ open, onClose, title, children, footer }: SheetProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    if (openSheetCount === 0) {
      savedBodyOverflow = document.body.style.overflow;
    }
    openSheetCount += 1;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      openSheetCount = Math.max(0, openSheetCount - 1);
      if (openSheetCount === 0) {
        document.body.style.overflow = savedBodyOverflow;
      }
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4"
      role="presentation"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 transition-opacity duration-150 motion-reduce:transition-none"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full md:max-w-md bg-surface border-t md:border border-border rounded-t-card md:rounded-card p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:pb-4 max-h-[85vh] flex flex-col gap-4 focus:outline-none"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id={titleId} className="text-lg font-semibold text-text">
            {title}
          </h2>
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
        </div>
        <div className="overflow-y-auto text-sm text-text">{children}</div>
        {footer ? <div className="flex items-center justify-end gap-2 pt-2">{footer}</div> : null}
      </div>
    </div>
  );
}
