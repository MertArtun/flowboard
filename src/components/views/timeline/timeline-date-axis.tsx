'use client';

import { useMemo } from 'react';
import {
  format,
  addDays,
  addWeeks,
  addMonths,
  startOfWeek,
  startOfMonth,
  isToday,
  isWeekend,
  isSameDay,
} from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import type { ZoomLevel } from './timeline-zoom';

interface TimelineDateAxisProps {
  startDate: Date;
  cellCount: number;
  cellWidth: number;
  zoom: ZoomLevel;
}

interface DateCell {
  date: Date;
  label: string;
  subLabel?: string;
  isToday: boolean;
  isWeekend: boolean;
}

export function TimelineDateAxis({ startDate, cellCount, cellWidth, zoom }: TimelineDateAxisProps) {
  const cells = useMemo<DateCell[]>(() => {
    const result: DateCell[] = [];

    for (let i = 0; i < cellCount; i++) {
      let date: Date;
      let label: string;
      let subLabel: string | undefined;

      switch (zoom) {
        case 'day':
          date = addDays(startDate, i);
          label = format(date, 'EEE', { locale: tr });
          subLabel = format(date, 'd');
          break;
        case 'week':
          date = addWeeks(startDate, i);
          label = format(date, 'MMM d', { locale: tr });
          subLabel = `H${format(date, 'w')}`;
          break;
        case 'month':
          date = addMonths(startOfMonth(startDate), i);
          label = format(date, 'MMM', { locale: tr });
          subLabel = format(date, 'yyyy');
          break;
      }

      result.push({
        date,
        label,
        subLabel,
        isToday: zoom === 'day' && isToday(date),
        isWeekend: zoom === 'day' && isWeekend(date),
      });
    }

    return result;
  }, [startDate, cellCount, cellWidth, zoom]);

  return (
    <div className="flex border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10 bg-white dark:bg-slate-900">
      {cells.map((cell, i) => (
        <div
          key={i}
          className={cn(
            'shrink-0 flex flex-col items-center justify-center py-2 border-r border-slate-100 dark:border-slate-800',
            cell.isToday && 'bg-indigo-50 dark:bg-indigo-900/20',
            cell.isWeekend && !cell.isToday && 'bg-slate-50 dark:bg-slate-800/30'
          )}
          style={{ width: `${cellWidth}px` }}
        >
          <span
            className={cn(
              'text-[10px] font-medium uppercase',
              cell.isToday
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            )}
          >
            {cell.label}
          </span>
          {cell.subLabel && (
            <span
              className={cn(
                'text-xs font-semibold',
                cell.isToday
                  ? 'text-indigo-700 dark:text-indigo-300'
                  : 'text-slate-700 dark:text-slate-300'
              )}
            >
              {cell.subLabel}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Calculate the position of the "today" line within the timeline
 */
export function getTodayOffset(
  startDate: Date,
  cellWidth: number,
  zoom: ZoomLevel
): number | null {
  const today = new Date();
  const diffTime = today.getTime() - startDate.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);

  if (diffDays < 0) return null;

  switch (zoom) {
    case 'day':
      return diffDays * cellWidth;
    case 'week':
      return (diffDays / 7) * cellWidth;
    case 'month':
      return (diffDays / 30) * cellWidth;
  }
}
