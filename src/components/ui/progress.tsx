'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { progressBar } from '@/lib/animations';

type ProgressColor = 'primary' | 'success' | 'warning' | 'danger';

interface ProgressProps {
  value: number;
  max?: number;
  color?: ProgressColor;
  label?: string;
  showValue?: boolean;
  className?: string;
}

const colorClasses: Record<ProgressColor, string> = {
  primary: 'bg-indigo-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
};

export function Progress({
  value,
  max = 100,
  color = 'primary',
  label,
  showValue = false,
  className,
}: ProgressProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));
  // Auto-switch to success color when fully complete
  const resolvedColor = percent === 100 ? 'success' : color;

  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {label}
            </span>
          )}
          {showValue && (
            <span className={cn(
              'text-xs flex items-center gap-1',
              percent === 100
                ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                : 'text-slate-500 dark:text-slate-400'
            )}>
              {percent === 100 && <CheckCircle2 className="h-3.5 w-3.5" />}
              {Math.round(percent)}%
            </span>
          )}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <motion.div
          className={cn('h-full rounded-full', colorClasses[resolvedColor])}
          variants={progressBar}
          initial="hidden"
          animate="visible"
          custom={percent}
        />
      </div>
    </div>
  );
}
