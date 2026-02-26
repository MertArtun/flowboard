'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { truncate } from '@/lib/utils';
import { PRIORITY_CONFIG } from '@/lib/constants';
import type { Task, Priority } from '@/types';

const PRIORITY_BORDER_COLORS: Record<Priority, string> = {
  urgent: 'border-l-red-500',
  high: 'border-l-orange-500',
  medium: 'border-l-yellow-500',
  low: 'border-l-blue-500',
  none: 'border-l-slate-400',
};

interface CalendarTaskProps {
  task: Task;
  onClick: () => void;
}

export function CalendarTask({ task, onClick }: CalendarTaskProps) {
  const borderColor = PRIORITY_BORDER_COLORS[task.priority];

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        'w-full text-left rounded px-1.5 py-0.5 text-[11px] font-medium',
        'border-l-2 bg-slate-50 dark:bg-slate-800/50',
        'hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors',
        'text-slate-700 dark:text-slate-300 truncate',
        borderColor
      )}
      title={task.title}
    >
      {truncate(task.title, 20)}
    </motion.button>
  );
}
