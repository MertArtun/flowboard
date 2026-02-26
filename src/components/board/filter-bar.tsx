'use client';

import { useState, useRef, useMemo, useCallback } from 'react';
import { Filter, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useClickOutside } from '@/hooks/use-click-outside';
import { useDebounce } from '@/hooks/use-debounce';
import { dropdownVariants } from '@/lib/animations';
import { PRIORITY_CONFIG } from '@/lib/constants';
import { useUIStore } from '@/stores/ui-store';
import { useMemberStore } from '@/stores/member-store';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Priority } from '@/types';

interface FilterBarProps {
  className?: string;
}

export function FilterBar({ className }: FilterBarProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const filterState = useUIStore((s) => s.filterState);
  const setFilterState = useUIStore((s) => s.setFilterState);
  const resetFilters = useUIStore((s) => s.resetFilters);
  const members = useMemberStore((s) => s.members);

  const [searchInput, setSearchInput] = useState(filterState.search);
  const debouncedSearch = useDebounce(searchInput, 300);

  // Sync debounced search to store
  const prevDebouncedRef = useRef(debouncedSearch);
  if (prevDebouncedRef.current !== debouncedSearch) {
    prevDebouncedRef.current = debouncedSearch;
    setFilterState({ search: debouncedSearch });
  }

  useClickOutside(containerRef, () => setOpen(false), open);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filterState.search) count++;
    if (filterState.assigneeIds.length > 0) count++;
    if (filterState.priorities.length > 0) count++;
    if (filterState.labelIds.length > 0) count++;
    if (filterState.dateRange.start || filterState.dateRange.end) count++;
    return count;
  }, [filterState]);

  const toggleAssignee = useCallback(
    (id: string) => {
      const current = filterState.assigneeIds;
      setFilterState({
        assigneeIds: current.includes(id)
          ? current.filter((a) => a !== id)
          : [...current, id],
      });
    },
    [filterState.assigneeIds, setFilterState]
  );

  const togglePriority = useCallback(
    (priority: Priority) => {
      const current = filterState.priorities;
      setFilterState({
        priorities: current.includes(priority)
          ? current.filter((p) => p !== priority)
          : [...current, priority],
      });
    },
    [filterState.priorities, setFilterState]
  );

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <Button
        variant="outline"
        size="sm"
        leftIcon={<Filter className="h-3.5 w-3.5" />}
        onClick={() => setOpen(!open)}
        className="relative"
      >
        Filtrele
        {activeFilterCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex items-center justify-center h-4 w-4 rounded-full bg-indigo-500 text-white text-[10px] font-bold">
            {activeFilterCount}
          </span>
        )}
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute right-0 z-50 mt-2 w-80 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg p-4 space-y-4"
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Search */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Ara
              </label>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Görev ara..."
                className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Assignees */}
            {members.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                  Atananlar
                </label>
                <div className="flex flex-wrap gap-2">
                  {members.map((member) => {
                    const active = filterState.assigneeIds.includes(member.id);
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => toggleAssignee(member.id)}
                        className={cn(
                          'flex items-center gap-1.5 rounded-full px-2 py-1 text-xs transition-colors border',
                          active
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                        )}
                      >
                        <Avatar
                          name={member.name}
                          color={member.avatarColor}
                          size="sm"
                          className="h-4 w-4 text-[8px] ring-0"
                        />
                        {member.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Priorities */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Öncelik
              </label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => {
                  const active = filterState.priorities.includes(p);
                  const config = PRIORITY_CONFIG[p];
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePriority(p)}
                      className={cn(
                        'rounded-full px-2.5 py-1 text-xs font-medium transition-colors border',
                        active
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                      )}
                    >
                      <Badge
                        variant="priority"
                        dot
                        color={config.color}
                        className={cn('pointer-events-none bg-transparent p-0', active && 'text-indigo-700 dark:text-indigo-300')}
                      >
                        {config.label}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Tarih Aralığı
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={filterState.dateRange.start ?? ''}
                  onChange={(e) =>
                    setFilterState({
                      dateRange: {
                        ...filterState.dateRange,
                        start: e.target.value || null,
                      },
                    })
                  }
                  className="flex-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                <span className="text-xs text-slate-400">-</span>
                <input
                  type="date"
                  value={filterState.dateRange.end ?? ''}
                  onChange={(e) =>
                    setFilterState({
                      dateRange: {
                        ...filterState.dateRange,
                        end: e.target.value || null,
                      },
                    })
                  }
                  className="flex-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Clear */}
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  resetFilters();
                  setSearchInput('');
                }}
                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium"
              >
                <X className="h-3 w-3" />
                Tüm filtreleri temizle
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
