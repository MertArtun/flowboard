'use client';

import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'default' | 'priority' | 'status' | 'label';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  color?: string;
  removable?: boolean;
  onRemove?: () => void;
  dot?: boolean;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default:
    'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300',
  priority:
    'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
  status:
    'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300',
  label:
    'text-white',
};

export function Badge({
  children,
  variant = 'default',
  color,
  removable = false,
  onRemove,
  dot = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        'transition-colors duration-200',
        variantClasses[variant],
        className
      )}
      style={
        color && variant === 'label'
          ? { backgroundColor: color }
          : color
          ? { borderColor: color, color }
          : undefined
      }
    >
      {dot && (
        <span
          className="h-1.5 w-1.5 rounded-full shrink-0"
          style={color ? { backgroundColor: color } : undefined}
        />
      )}
      {children}
      {removable && (
        <button
          onClick={onRemove}
          className="ml-0.5 rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          aria-label="Kaldır"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}
