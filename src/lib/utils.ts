import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { tr } from 'date-fns/locale';

/**
 * Merge Tailwind CSS classes with clsx and tailwind-merge
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a date string to a human-readable format like "Jan 15, 2026"
 */
export function formatDate(date: string): string {
  return format(new Date(date), 'd MMM yyyy', { locale: tr });
}

/**
 * Format a date string to a relative format like "2 hours ago", "Yesterday"
 */
export function formatRelativeDate(date: string): string {
  const dateObj = new Date(date);

  if (isToday(dateObj)) {
    return formatDistanceToNow(dateObj, { addSuffix: true, locale: tr });
  }

  if (isYesterday(dateObj)) {
    return 'Dün';
  }

  return format(dateObj, 'd MMM yyyy', { locale: tr });
}

/**
 * Truncate a string to a given length with ellipsis
 */
export function truncate(str: string, length: number): string {
  if (str.length <= length) {
    return str;
  }
  return str.slice(0, length) + '...';
}

/**
 * Get a time-based greeting
 */
export function getGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) {
    return 'Günaydın';
  }
  if (hour < 18) {
    return 'İyi günler';
  }
  return 'İyi akşamlar';
}

/**
 * Get initials from a full name, e.g. "Alex Morgan" -> "AM"
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || parts[0] === '') {
    return '';
  }
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/**
 * Generate a deterministic avatar color from a name
 */
export function generateAvatarColor(name: string): string {
  const colors = [
    '#6366F1', '#8B5CF6', '#EC4899', '#EF4444',
    '#F97316', '#F59E0B', '#10B981', '#14B8A6',
    '#06B6D4', '#3B82F6', '#6366F1', '#A855F7',
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % colors.length;
  return colors[index];
}
