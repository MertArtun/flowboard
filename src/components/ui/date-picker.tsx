'use client';

import { useState, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';
import { tr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useClickOutside } from '@/hooks/use-click-outside';
import { dropdownVariants } from '@/lib/animations';

interface DatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const WEEKDAYS = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];

export function DatePicker({
  value,
  onChange,
  placeholder = 'Tarih seçin',
  disabled = false,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => value || new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => setOpen(false), open);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(viewDate);
    const monthEnd = endOfMonth(viewDate);
    const start = startOfWeek(monthStart);
    const end = endOfWeek(monthEnd);

    const days: Date[] = [];
    let day = start;
    while (day <= end) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  }, [viewDate]);

  const handleSelect = useCallback(
    (date: Date) => {
      onChange(date);
      setOpen(false);
    },
    [onChange]
  );

  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange(null);
    },
    [onChange]
  );

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setOpen(!open);
          if (value) setViewDate(value);
        }}
        className={cn(
          'flex w-full items-center gap-2 rounded-md border px-3 py-2 text-sm',
          'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700',
          'hover:border-slate-300 dark:hover:border-slate-600',
          'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'transition-colors duration-200'
        )}
      >
        <CalendarIcon className="h-4 w-4 text-slate-400" />
        <span
          className={cn(
            'flex-1 text-left',
            value
              ? 'text-slate-900 dark:text-slate-100'
              : 'text-slate-400 dark:text-slate-500'
          )}
        >
          {value ? format(value, 'd MMM yyyy', { locale: tr }) : placeholder}
        </span>
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute z-50 mt-1 w-72 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg p-3"
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Month navigation */}
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => setViewDate(subMonths(viewDate, 1))}
                className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {format(viewDate, 'MMMM yyyy', { locale: tr })}
              </span>
              <button
                type="button"
                onClick={() => setViewDate(addMonths(viewDate, 1))}
                className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 mb-1">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-medium text-slate-400 dark:text-slate-500 py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7">
              {calendarDays.map((day, i) => {
                const inCurrentMonth = isSameMonth(day, viewDate);
                const selected = value && isSameDay(day, value);
                const today = isToday(day);

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelect(day)}
                    className={cn(
                      'h-8 w-8 mx-auto rounded-md text-sm',
                      'transition-colors duration-100',
                      'hover:bg-slate-100 dark:hover:bg-slate-700',
                      !inCurrentMonth &&
                        'text-slate-300 dark:text-slate-600',
                      inCurrentMonth &&
                        !selected &&
                        'text-slate-700 dark:text-slate-300',
                      today && !selected && 'font-bold text-indigo-500',
                      selected &&
                        'bg-indigo-500 text-white hover:bg-indigo-600 font-medium'
                    )}
                  >
                    {format(day, 'd')}
                  </button>
                );
              })}
            </div>

            {/* Today button */}
            <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleSelect(new Date())}
                className="w-full text-center text-xs text-indigo-500 hover:text-indigo-600 font-medium py-1"
              >
                Bugün
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
