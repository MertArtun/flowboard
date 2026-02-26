'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { truncate } from '@/lib/utils';
import { PRIORITY_CONFIG } from '@/lib/constants';
import { Avatar } from '@/components/ui/avatar';
import { Tooltip } from '@/components/ui/tooltip';
import { formatTaskDate } from '@/lib/date';
import type { Task, Member, Priority } from '@/types';

const PRIORITY_BAR_COLORS: Record<Priority, string> = {
  urgent: 'bg-red-500',
  high: 'bg-orange-500',
  medium: 'bg-yellow-500',
  low: 'bg-blue-500',
  none: 'bg-slate-400',
};

interface TimelineBarProps {
  task: Task;
  left: number;
  width: number;
  assignee: Member | undefined;
  onClick: () => void;
}

export function TimelineBar({ task, left, width, assignee, onClick }: TimelineBarProps) {
  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const barColor = PRIORITY_BAR_COLORS[task.priority];
  const minWidth = Math.max(width, 24);

  const tooltipContent = (
    <div className="space-y-1 max-w-xs">
      <div className="font-medium">{task.title}</div>
      <div className="text-xs opacity-80">
        {task.startDate && `Başlangıç: ${formatTaskDate(task.startDate)}`}
        {task.startDate && task.dueDate && ' | '}
        {task.dueDate && `Bitiş: ${formatTaskDate(task.dueDate)}`}
      </div>
      <div className="text-xs opacity-80">
        Öncelik: {priorityConfig.label}
      </div>
      {assignee && (
        <div className="text-xs opacity-80">
          Atanan: {assignee.name}
        </div>
      )}
    </div>
  );

  return (
    <Tooltip content={tooltipContent} position="top">
      <motion.div
        initial={{ opacity: 0, scaleX: 0 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        style={{
          position: 'absolute',
          left: `${left}px`,
          width: `${minWidth}px`,
          top: '50%',
          transform: 'translateY(-50%)',
          transformOrigin: 'left',
        }}
        onClick={onClick}
        className={cn(
          'h-8 rounded-md flex items-center gap-1.5 px-2 cursor-pointer',
          'hover:brightness-110 transition-all shadow-sm',
          barColor
        )}
      >
        {minWidth > 60 && (
          <span className="text-xs font-medium text-white truncate">
            {truncate(task.title, Math.floor(minWidth / 7))}
          </span>
        )}
        {assignee && minWidth > 100 && (
          <Avatar
            name={assignee.name}
            color={assignee.avatarColor}
            size="sm"
            className="shrink-0 !h-5 !w-5 !text-[10px] !ring-0"
          />
        )}
      </motion.div>
    </Tooltip>
  );
}
