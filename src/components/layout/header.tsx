'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  children?: ReactNode;
  className?: string;
}

export function Header({ children, className }: HeaderProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex items-center justify-between h-14 px-6',
        'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl',
        'border-b border-slate-200 dark:border-slate-700',
        className
      )}
    >
      {children}
    </header>
  );
}
