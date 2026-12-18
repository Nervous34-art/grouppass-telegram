import React from 'react';
import { Loader2 } from 'lucide-react';
import { hapticImpact } from '../lib/telegram';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      disabled,
      className = '',
      children,
      onClick,
      type = 'button',
      ...rest
    },
    ref
  ) {
  const isDisabled = disabled || loading;

  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-[12px] transition-transform duration-150 ease-out active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none select-none cursor-pointer whitespace-nowrap';

  const sizeClass =
    size === 'lg' ? 'min-h-[48px] px-5 text-[15px]' : 'min-h-[44px] px-4 text-[14px]';

  const variantClass = {
    primary:
      'bg-[var(--accent)] text-[var(--accent-text)] hover:brightness-105',
    secondary:
      'bg-transparent text-[var(--text)] border border-[var(--border)] hover:bg-[var(--bg-secondary)]',
    ghost:
      'bg-transparent text-[var(--link)] hover:bg-[var(--bg-secondary)]',
    destructive:
      'bg-[var(--danger)] text-white hover:brightness-105',
  }[variant];

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isDisabled) {
      hapticImpact('light');
      onClick?.(e);
    }
  };

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      onClick={handleClick}
      className={`${base} ${sizeClass} ${variantClass} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
});
