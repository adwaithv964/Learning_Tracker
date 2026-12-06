import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'ghost' | 'secondary';
  children: ReactNode;
}

export function IconButton({
  label,
  variant = 'ghost',
  className = '',
  type = 'button',
  children,
  ...rest
}: IconButtonProps) {
  const variantClasses =
    variant === 'secondary'
      ? 'bg-surface border border-border text-text hover:bg-bg'
      : 'bg-transparent border border-transparent text-text-muted hover:text-text hover:bg-bg';

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-input transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
