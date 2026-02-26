'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PRIORITY_CONFIG } from '@/lib/constants';
import { Avatar } from '@/components/ui/avatar';
import { staggerContainer, staggerItem } from '@/lib/animations';
import type { Task, Member } from '@/types';
import {
  AlertCircle,
  ArrowUp,
  Minus,
  ArrowDown,
  Circle,
} from 'lucide-react';

const PRIORITY_ICONS = {
  urgent: AlertCircle,
  high: ArrowUp,
  medium: Minus,
  low: ArrowDown,
  none: Circle,
};

interface UnscheduledSectionProps {
  tasks: Task[];
  members: Member[];
  onTaskClick: (taskId: string) => void;
}

export function UnscheduledSection({ tasks, members, onTaskClick }: UnscheduledSectionProps) {
  const [collapsed, setCollapsed] = useState(true);

  if (tasks.length === 0) return null;

  return (
    <div className="border-t border-slate-200 dark:border-slate-700 mt-2">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center gap-2 w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
      >
        <motion.div
          animate={{ rotate: collapsed ? 0 : 90 }}
          transition={{ duration: 0.15 }}
        >
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </motion.div>
        <Calendar className="h-4 w-4 text-slate-400" />
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
          Zamanlanmamış
        </span>
        <span className="text-xs text-slate-400">
          ({tasks.length})
        </span>
      </button>

      <AnimatePresence>
        {!collapsed && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="px-4 pb-3"
          >
            {tasks.map((task) => {
              const PriorityIcon = PRIORITY_ICONS[task.priority];
              const priorityConfig = PRIORITY_CONFIG[task.priority];
              const assignee = task.assigneeIds.length > 0
                ? members.find((m) => m.id === task.assigneeIds[0])
                : undefined;

              return (
                <motion.div
                  key={task.id}
                  variants={staggerItem}
                  onClick={() => onTaskClick(task.id)}
                  className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer transition-colors"
                >
                  <PriorityIcon
                    className="h-4 w-4 shrink-0"
                    style={{ color: priorityConfig.color }}
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300 flex-1 truncate">
                    {task.title}
                  </span>
                  {assignee && (
                    <Avatar
                      name={assignee.name}
                      color={assignee.avatarColor}
                      size="sm"
                    />
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
