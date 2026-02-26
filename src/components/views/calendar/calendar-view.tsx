'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { addMonths, subMonths, startOfMonth } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { useTaskStore } from '@/stores/task-store';
import { useUIStore } from '@/stores/ui-store';
import { EmptyState } from '@/components/ui/empty-state';
import { MonthNavigation } from './month-navigation';
import { CalendarGrid } from './calendar-grid';
import { fadeIn } from '@/lib/animations';
import type { Task } from '@/types';

interface CalendarViewProps {
  boardId: string;
}

export function CalendarView({ boardId }: CalendarViewProps) {
  const tasks = useTaskStore((s) => s.tasks);
  const filterState = useUIStore((s) => s.filterState);
  const setSelectedTaskId = useUIStore((s) => s.setSelectedTaskId);

  const [currentDate, setCurrentDate] = useState(() => startOfMonth(new Date()));

  // Filter tasks for this board
  const boardTasks = useMemo(
    () => tasks.filter((t) => t.boardId === boardId),
    [tasks, boardId]
  );

  // Apply filters
  const filteredTasks = useMemo(() => {
    let result = boardTasks;

    if (filterState.search) {
      const term = filterState.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term)
      );
    }

    if (filterState.assigneeIds.length > 0) {
      result = result.filter((t) =>
        t.assigneeIds.some((id) => filterState.assigneeIds.includes(id))
      );
    }

    if (filterState.priorities.length > 0) {
      result = result.filter((t) =>
        filterState.priorities.includes(t.priority)
      );
    }

    if (filterState.labelIds.length > 0) {
      result = result.filter((t) =>
        t.labelIds.some((id) => filterState.labelIds.includes(id))
      );
    }

    if (filterState.dateRange.start) {
      result = result.filter(
        (t) => t.dueDate && t.dueDate >= filterState.dateRange.start!
      );
    }
    if (filterState.dateRange.end) {
      result = result.filter(
        (t) => t.dueDate && t.dueDate <= filterState.dateRange.end!
      );
    }

    return result;
  }, [boardTasks, filterState]);

  // Tasks with due dates (for calendar display)
  const tasksWithDates = useMemo(
    () => filteredTasks.filter((t) => t.dueDate),
    [filteredTasks]
  );

  const handlePrevMonth = useCallback(() => {
    setCurrentDate((prev) => subMonths(prev, 1));
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentDate((prev) => addMonths(prev, 1));
  }, []);

  const handleToday = useCallback(() => {
    setCurrentDate(startOfMonth(new Date()));
  }, []);

  const handleTaskClick = useCallback(
    (taskId: string) => {
      setSelectedTaskId(taskId);
    },
    [setSelectedTaskId]
  );

  if (boardTasks.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Henüz görev yok"
        description="Takvimde görmek için son tarihi olan görevler oluşturun"
      />
    );
  }

  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className="flex flex-col h-full"
    >
      <MonthNavigation
        currentDate={currentDate}
        onPrev={handlePrevMonth}
        onNext={handleNextMonth}
        onToday={handleToday}
      />

      <CalendarGrid
        currentDate={currentDate}
        tasks={tasksWithDates}
        onTaskClick={handleTaskClick}
      />

      {/* Summary info */}
      <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
        {tasksWithDates.length} tarihli görev
        {filteredTasks.length - tasksWithDates.length > 0 && (
          <span>
            {' '}
            &middot; {filteredTasks.length - tasksWithDates.length} tarihsiz
          </span>
        )}
      </div>
    </motion.div>
  );
}
