import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'sm' | 'md' | 'none';
}

export function Card({
  padding = 'md',
  className = '',
  children,
  ...rest
}: CardProps) {
  const padClass = padding === 'none' ? '' : padding === 'sm' ? 'p-3' : 'p-4';
  return (
    <div
      className={`rounded-[16px] bg-[var(--bg-secondary)] border border-[var(--border)] ${padClass} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
