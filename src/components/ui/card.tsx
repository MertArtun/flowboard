'use client';

import { type ElementType, type ComponentPropsWithoutRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { cardHover } from '@/lib/animations';

interface CardProps<T extends ElementType = 'div'> {
  as?: T;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

export function Card<T extends ElementType = 'div'>({
  as,
  hover = false,
  padding = 'md',
  className,
  children,
  onClick,
  ...props
}: CardProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof CardProps<T>>) {
  const Component = as || 'div';

  if (hover) {
    return (
      <motion.div
        variants={cardHover}
        initial="rest"
        whileHover="hover"
        className={cn(
          'rounded-lg bg-white dark:bg-slate-800/90 dark:backdrop-blur-sm',
          'border border-slate-200 dark:border-slate-700',
          onClick && 'cursor-pointer',
          paddingClasses[padding],
          className
        )}
        onClick={onClick}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <Component
      className={cn(
        'rounded-lg bg-white dark:bg-slate-800/90 dark:backdrop-blur-sm',
        'border border-slate-200 dark:border-slate-700',
        'shadow-sm',
        onClick && 'cursor-pointer',
        paddingClasses[padding],
        className
      )}
      onClick={onClick}
      {...props}
    >
      {children}
    </Component>
  );
}
