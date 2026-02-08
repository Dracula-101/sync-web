import type { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
  glass?: boolean;
}

export function Card({ children, padding = 'md', hover = false, glass = false, className = '', ...props }: CardProps) {
  const paddingStyles = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  const hoverStyles = hover ? 'hover:shadow-md hover:-translate-y-0.5 transition-all duration-200' : '';
  const glassStyles = glass ? 'glass bg-white/70 dark:bg-neutral-900/70' : 'bg-white dark:bg-neutral-900';

  return (
    <div
      className={`${glassStyles} border border-neutral-200/60 dark:border-neutral-800 rounded-2xl shadow-sm ${paddingStyles[padding]} ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
