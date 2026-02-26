'use client';

import { ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ListSortField = 'title' | 'status' | 'priority' | 'assignee' | 'dueDate' | 'labels' | 'createdAt';
export type ListSortDirection = 'asc' | 'desc';

export interface ListSortConfig {
  field: ListSortField;
  direction: ListSortDirection;
}

interface ListHeaderProps {
  sortConfig: ListSortConfig | null;
  onSort: (field: ListSortField) => void;
  allSelected: boolean;
  someSelected: boolean;
  onSelectAll: (checked: boolean) => void;
}

interface ColumnDef {
  field: ListSortField;
  label: string;
  width: string;
  sortable: boolean;
}

const COLUMNS: ColumnDef[] = [
  { field: 'title', label: 'Başlık', width: 'flex-1 min-w-[200px]', sortable: true },
  { field: 'status', label: 'Durum', width: 'w-[120px]', sortable: true },
  { field: 'priority', label: 'Öncelik', width: 'w-[100px]', sortable: true },
  { field: 'assignee', label: 'Atanan', width: 'w-[140px]', sortable: true },
  { field: 'dueDate', label: 'Son Tarih', width: 'w-[120px]', sortable: true },
  { field: 'labels', label: 'Etiketler', width: 'w-[160px]', sortable: false },
  { field: 'createdAt', label: 'Oluşturulma', width: 'w-[120px]', sortable: true },
];

export function ListHeader({
  sortConfig,
  onSort,
  allSelected,
  someSelected,
  onSelectAll,
}: ListHeaderProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-t-lg sticky top-0 z-10">
      {/* Checkbox */}
      <div className="w-8 shrink-0 flex items-center justify-center">
        <input
          type="checkbox"
          checked={allSelected}
          ref={(input) => {
            if (input) {
              input.indeterminate = someSelected && !allSelected;
            }
          }}
          onChange={(e) => onSelectAll(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-indigo-500 focus:ring-indigo-500 cursor-pointer"
          aria-label="Tümünü seç"
        />
      </div>

      {/* Column headers */}
      {COLUMNS.map((col) => (
        <div
          key={col.field}
          className={cn('shrink-0', col.width)}
        >
          {col.sortable ? (
            <button
              onClick={() => onSort(col.field)}
              className={cn(
                'flex items-center gap-1 text-xs font-semibold uppercase tracking-wider',
                'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200',
                'transition-colors',
                sortConfig?.field === col.field && 'text-indigo-600 dark:text-indigo-400'
              )}
            >
              {col.label}
              {sortConfig?.field === col.field && (
                sortConfig.direction === 'asc' ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )
              )}
            </button>
          ) : (
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {col.label}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
