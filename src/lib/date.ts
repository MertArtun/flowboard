import {
  isPast,
  isToday as dateIsToday,
  isThisWeek as dateIsThisWeek,
  format,
  differenceInDays,
  startOfWeek,
  endOfWeek,
  parseISO,
} from 'date-fns';
import { tr } from 'date-fns/locale';

/**
 * Check if a date is overdue (in the past and not today)
 */
export function isOverdue(date: string | null): boolean {
  if (!date) {
    return false;
  }
  const parsed = parseISO(date);
  return isPast(parsed) && !dateIsToday(parsed);
}

/**
 * Check if a date is today
 */
export function isToday(date: string | null): boolean {
  if (!date) {
    return false;
  }
  return dateIsToday(parseISO(date));
}

/**
 * Check if a date is within the current week
 */
export function isThisWeek(date: string | null): boolean {
  if (!date) {
    return false;
  }
  return dateIsThisWeek(parseISO(date));
}

/**
 * Format a task date for display
 * Returns empty string for null, or formatted date like "Jan 15"
 */
export function formatTaskDate(date: string | null): string {
  if (!date) {
    return '';
  }
  return format(parseISO(date), 'd MMM', { locale: tr });
}

/**
 * Get the number of days between two dates
 */
export function getDaysBetween(start: string, end: string): number {
  return differenceInDays(parseISO(end), parseISO(start));
}

/**
 * Get the start and end dates for the current week
 */
export function getDateRangeForWeek(): { start: string; end: string } {
  const now = new Date();
  return {
    start: startOfWeek(now, { weekStartsOn: 1 }).toISOString(),
    end: endOfWeek(now, { weekStartsOn: 1 }).toISOString(),
  };
}
