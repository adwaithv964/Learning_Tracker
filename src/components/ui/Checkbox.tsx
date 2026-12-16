import { useId, type InputHTMLAttributes } from 'react';
import { Check } from 'lucide-react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
}

export function Checkbox({
  label,
  description,
  checked = false,
  id,
  className = '',
  disabled,
  ...rest
}: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <label
      htmlFor={inputId}
      className={`min-h-[44px] flex items-center gap-3 select-none ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
    >
      <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center">
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          className="peer absolute inset-0 h-full w-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          {...rest}
        />
        <span
          aria-hidden="true"
          className={`h-6 w-6 rounded-[7px] border flex items-center justify-center transition-colors duration-150 motion-reduce:transition-none peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg ${
            checked
              ? 'bg-accent border-accent text-accent-fg'
              : 'bg-surface border-border text-transparent'
          }`}
        >
          {checked ? <Check size={16} strokeWidth={2.25} className="animate-check-pop" /> : null}
        </span>
      </span>
      <span className="min-w-0 flex-1 py-1">
        <span
          className={`block text-sm font-medium leading-5 ${
            checked ? 'line-through text-text-muted' : 'text-text'
          }`}
        >
          {label}
        </span>
        {description ? (
          <span className="block text-xs text-text-muted mt-0.5">{description}</span>
        ) : null}
      </span>
    </label>
  );
}
