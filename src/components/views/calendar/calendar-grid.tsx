'use client';

import { useMemo } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
  parseISO,
} from 'date-fns';
import { CalendarDay } from './calendar-day';
import type { Task } from '@/types';

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

interface CalendarGridProps {
  currentDate: Date;
  tasks: Task[];
  onTaskClick: (taskId: string) => void;
}

interface DayData {
  date: Date;
  isCurrentMonth: boolean;
  tasks: Task[];
}

export function CalendarGrid({ currentDate, tasks, onTaskClick }: CalendarGridProps) {
  // Generate grid of weeks
  const weeks = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    // Build task-by-date index
    const tasksByDate = new Map<string, Task[]>();
    for (const task of tasks) {
      if (task.dueDate) {
        const dateKey = task.dueDate.split('T')[0]; // YYYY-MM-DD
        const existing = tasksByDate.get(dateKey);
        if (existing) {
          existing.push(task);
        } else {
          tasksByDate.set(dateKey, [task]);
        }
      }
    }

    const result: DayData[][] = [];
    let current = gridStart;

    while (current <= gridEnd) {
      const week: DayData[] = [];

      for (let i = 0; i < 7; i++) {
        const dateKey = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
        week.push({
          date: new Date(current),
          isCurrentMonth: isSameMonth(current, currentDate),
          tasks: tasksByDate.get(dateKey) ?? [],
        });
        current = addDays(current, 1);
      }

      result.push(week);
    }

    return result;
  }, [currentDate, tasks]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-700">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-r border-slate-200 dark:border-slate-700 last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Week rows */}
      <div className="flex-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-7">
            {week.map((day, dayIndex) => (
              <CalendarDay
                key={dayIndex}
                date={day.date}
                tasks={day.tasks}
                isCurrentMonth={day.isCurrentMonth}
                onTaskClick={onTaskClick}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
