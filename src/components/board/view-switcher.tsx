'use client';

import { useCallback } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { LayoutGrid, List, GanttChart, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/tooltip';
import type { ViewType } from '@/types';

interface ViewSwitcherProps {
  currentView: ViewType;
  className?: string;
}

const VIEWS: { type: ViewType; icon: typeof LayoutGrid; label: string }[] = [
  { type: 'kanban', icon: LayoutGrid, label: 'Kanban' },
  { type: 'list', icon: List, label: 'Liste' },
  { type: 'timeline', icon: GanttChart, label: 'Zaman Çizelgesi' },
  { type: 'calendar', icon: Calendar, label: 'Takvim' },
];

export function ViewSwitcher({ currentView, className }: ViewSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleViewChange = useCallback(
    (view: ViewType) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('view', view);
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  return (
    <div className={cn('flex items-center rounded-lg border border-slate-200 dark:border-slate-700 p-0.5', className)}>
      {VIEWS.map(({ type, icon: Icon, label }) => (
        <Tooltip key={type} content={label} position="bottom">
          <button
            onClick={() => handleViewChange(type)}
            className={cn(
              'flex items-center justify-center h-7 w-7 rounded-md transition-colors',
              currentView === type
                ? 'bg-indigo-500 text-white'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-300'
            )}
            aria-label={label}
          >
            <Icon className="h-4 w-4" />
          </button>
        </Tooltip>
      ))}
    </div>
  );
}
