import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { getButtonClasses, type ButtonSize, type ButtonVariant } from './buttonStyles';

export interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export function LinkButton({
  variant = 'secondary',
  size = 'sm',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: LinkButtonProps) {
  return (
    <Link className={getButtonClasses({ variant, size, fullWidth, className })} {...rest}>
      {children}
    </Link>
  );
}
