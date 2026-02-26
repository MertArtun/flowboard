'use client';

import { cn } from '@/lib/utils';

export type ZoomLevel = 'day' | 'week' | 'month';

interface TimelineZoomProps {
  value: ZoomLevel;
  onChange: (zoom: ZoomLevel) => void;
}

const ZOOM_OPTIONS: { value: ZoomLevel; label: string }[] = [
  { value: 'day', label: 'Gün' },
  { value: 'week', label: 'Hafta' },
  { value: 'month', label: 'Ay' },
];

export function TimelineZoom({ value, onChange }: TimelineZoomProps) {
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5">
      {ZOOM_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            'px-3 py-1.5 text-xs font-medium rounded-md transition-colors',
            value === opt.value
              ? 'bg-indigo-500 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
