'use client';

import { useState } from 'react';
import { format, isToday } from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Popover } from '@/components/ui/popover';
import { CalendarTask } from './calendar-task';
import type { Task } from '@/types';

const MAX_VISIBLE_TASKS = 3;

interface CalendarDayProps {
  date: Date;
  tasks: Task[];
  isCurrentMonth: boolean;
  onTaskClick: (taskId: string) => void;
}

export function CalendarDay({ date, tasks, isCurrentMonth, onTaskClick }: CalendarDayProps) {
  const today = isToday(date);
  const visibleTasks = tasks.slice(0, MAX_VISIBLE_TASKS);
  const overflowCount = tasks.length - MAX_VISIBLE_TASKS;
  const dayNumber = format(date, 'd');

  return (
    <div
      className={cn(
        'min-h-[100px] border-b border-r border-slate-200 dark:border-slate-700 p-1.5',
        'transition-colors',
        !isCurrentMonth && 'bg-slate-50 dark:bg-slate-800/20',
        today && 'bg-indigo-50/50 dark:bg-indigo-900/10'
      )}
    >
      {/* Date number */}
      <div className="flex items-center justify-between mb-1">
        <span
          className={cn(
            'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
            today
              ? 'bg-indigo-500 text-white'
              : isCurrentMonth
              ? 'text-slate-700 dark:text-slate-300'
              : 'text-slate-400 dark:text-slate-600'
          )}
        >
          {dayNumber}
        </span>
      </div>

      {/* Task pills */}
      <div className="space-y-0.5">
        {visibleTasks.map((task) => (
          <CalendarTask
            key={task.id}
            task={task}
            onClick={() => onTaskClick(task.id)}
          />
        ))}

        {/* Overflow indicator */}
        {overflowCount > 0 && (
          <Popover
            trigger={
              <button className="w-full text-left text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors">
                +{overflowCount} daha
              </button>
            }
            position="bottom"
            align="start"
            contentClassName="p-2 min-w-[200px] max-w-[280px]"
          >
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                {format(date, 'd MMMM yyyy', { locale: tr })}
              </div>
              {tasks.map((task) => (
                <CalendarTask
                  key={task.id}
                  task={task}
                  onClick={() => onTaskClick(task.id)}
                />
              ))}
            </div>
          </Popover>
        )}
      </div>
    </div>
  );
}
