import type { Priority, Status } from '@/types';

/**
 * Default column configurations for a new board
 */
export const DEFAULT_COLUMNS: {
  name: string;
  color: string;
  status: Status;
}[] = [
  { name: 'Beklemede', color: '#6B7280', status: 'backlog' },
  { name: 'Yapılacak', color: '#3B82F6', status: 'todo' },
  { name: 'Devam Eden', color: '#F59E0B', status: 'in_progress' },
  { name: 'İncelemede', color: '#8B5CF6', status: 'in_review' },
  { name: 'Tamamlandı', color: '#10B981', status: 'done' },
];

/**
 * Priority configuration with label, color, and icon name (from lucide-react)
 */
export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; icon: string }
> = {
  urgent: { label: 'Acil', color: '#EF4444', icon: 'AlertCircle' },
  high: { label: 'Yüksek', color: '#F97316', icon: 'ArrowUp' },
  medium: { label: 'Orta', color: '#EAB308', icon: 'Minus' },
  low: { label: 'Düşük', color: '#3B82F6', icon: 'ArrowDown' },
  none: { label: 'Yok', color: '#6B7280', icon: 'Circle' },
};

/**
 * Status configuration with label and color
 */
export const STATUS_CONFIG: Record<Status, { label: string; color: string }> = {
  backlog: { label: 'Beklemede', color: '#6B7280' },
  todo: { label: 'Yapılacak', color: '#3B82F6' },
  in_progress: { label: 'Devam Eden', color: '#F59E0B' },
  in_review: { label: 'İncelemede', color: '#8B5CF6' },
  done: { label: 'Tamamlandı', color: '#10B981' },
};

/**
 * Preset colors for labels
 */
export const LABEL_COLORS: string[] = [
  '#EF4444', '#F97316', '#F59E0B', '#EAB308',
  '#84CC16', '#10B981', '#14B8A6', '#06B6D4',
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899',
];

/**
 * Keyboard shortcuts for the application
 */
export const KEYBOARD_SHORTCUTS: {
  key: string;
  description: string;
  modifiers: string[];
}[] = [
  { key: 'k', description: 'Komut paletini aç', modifiers: ['Meta'] },
  { key: 'n', description: 'Yeni görev oluştur', modifiers: ['Meta', 'Shift'] },
  { key: 'b', description: 'Kenar çubuğunu aç/kapat', modifiers: ['Meta'] },
  { key: '/', description: 'Aramaya odaklan', modifiers: [] },
  { key: 'Escape', description: 'Modalı / paneli kapat', modifiers: [] },
  { key: '1', description: 'Kanban görünümüne geç', modifiers: ['Meta'] },
  { key: '2', description: 'Liste görünümüne geç', modifiers: ['Meta'] },
  { key: '3', description: 'Zaman çizelgesine geç', modifiers: ['Meta'] },
  { key: '4', description: 'Takvim görünümüne geç', modifiers: ['Meta'] },
  { key: 'f', description: 'Filtreleri aç/kapat', modifiers: ['Meta', 'Shift'] },
];
