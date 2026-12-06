import type { ButtonHTMLAttributes } from 'react';
import { Check } from 'lucide-react';

export interface TickCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  checked: boolean;
  label: string;
}

export function TickCell({ checked, label, className = '', ...rest }: TickCellProps) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      aria-label={label}
      className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:opacity-50 ${className}`}
      {...rest}
    >
      <span
        aria-hidden="true"
        className={`h-6 w-6 rounded-[7px] border flex items-center justify-center transition-colors duration-150 motion-reduce:transition-none ${
          checked
            ? 'bg-accent border-accent text-accent-fg'
            : 'bg-bg border-border text-transparent'
        }`}
      >
        {checked ? <Check size={14} strokeWidth={2.25} className="animate-check-pop" /> : null}
      </span>
    </button>
  );
}
