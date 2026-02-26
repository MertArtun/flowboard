'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { List } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTaskStore } from '@/stores/task-store';
import { useUIStore } from '@/stores/ui-store';
import { useMemberStore } from '@/stores/member-store';
import { PRIORITY_CONFIG } from '@/lib/constants';
import { EmptyState } from '@/components/ui/empty-state';
import { NoResultsIllustration } from '@/components/illustrations/no-results';
import { staggerContainer } from '@/lib/animations';
import { ListHeader, type ListSortField, type ListSortConfig } from './list-header';
import { ListRow } from './list-row';
import { BulkActions } from './bulk-actions';
import { GroupBySection, type GroupBy } from './group-by-section';
import type { Task, Priority, Status, Label } from '@/types';

// Priority sort order (higher = more urgent)
const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 5,
  high: 4,
  medium: 3,
  low: 2,
  none: 1,
};

interface ListViewProps {
  boardId: string;
}

export function ListView({ boardId }: ListViewProps) {
  const tasks = useTaskStore((s) => s.tasks);
  const updateTask = useTaskStore((s) => s.updateTask);
  const members = useMemberStore((s) => s.members);
  const filterState = useUIStore((s) => s.filterState);
  const setSelectedTaskId = useUIStore((s) => s.setSelectedTaskId);

  const [sortConfig, setSortConfig] = useState<ListSortConfig | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [groupBy, setGroupBy] = useState<GroupBy>('none');

  // Labels placeholder (no label store)
  const labels: Label[] = [];

  // All tasks for this board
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

  // Apply sorting
  const sortedTasks = useMemo(() => {
    if (!sortConfig) return filteredTasks;

    const sorted = [...filteredTasks];
    const { field, direction } = sortConfig;
    const multiplier = direction === 'asc' ? 1 : -1;

    sorted.sort((a, b) => {
      switch (field) {
        case 'title':
          return a.title.localeCompare(b.title) * multiplier;
        case 'status': {
          const statusOrder: Status[] = ['backlog', 'todo', 'in_progress', 'in_review', 'done'];
          return (statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)) * multiplier;
        }
        case 'priority':
          return (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) * multiplier;
        case 'assignee': {
          const aName = a.assigneeIds.length > 0
            ? members.find((m) => m.id === a.assigneeIds[0])?.name ?? ''
            : '';
          const bName = b.assigneeIds.length > 0
            ? members.find((m) => m.id === b.assigneeIds[0])?.name ?? ''
            : '';
          return aName.localeCompare(bName) * multiplier;
        }
        case 'dueDate': {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()) * multiplier;
        }
        case 'createdAt':
          return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * multiplier;
        default:
          return 0;
      }
    });

    return sorted;
  }, [filteredTasks, sortConfig, members]);

  const handleSort = useCallback(
    (field: ListSortField) => {
      setSortConfig((prev) => {
        if (prev?.field === field) {
          return { field, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
        }
        return { field, direction: 'asc' };
      });
    },
    []
  );

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        setSelectedIds(new Set(sortedTasks.map((t) => t.id)));
      } else {
        setSelectedIds(new Set());
      }
    },
    [sortedTasks]
  );

  const handleToggleSelect = useCallback((taskId: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(taskId);
      } else {
        next.delete(taskId);
      }
      return next;
    });
  }, []);

  const handleTaskClick = useCallback(
    (taskId: string) => {
      setSelectedTaskId(taskId);
    },
    [setSelectedTaskId]
  );

  const handleStatusChange = useCallback(
    (taskId: string, status: Status) => {
      updateTask(taskId, {
        status,
        completedAt: status === 'done' ? new Date().toISOString() : null,
      });
    },
    [updateTask]
  );

  const handleClearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const allSelected = sortedTasks.length > 0 && selectedIds.size === sortedTasks.length;
  const someSelected = selectedIds.size > 0;

  if (sortedTasks.length === 0) {
    const hasActiveFilters = filterState.search || filterState.assigneeIds.length > 0 || filterState.priorities.length > 0 || filterState.labelIds.length > 0;
    return (
      <EmptyState
        icon={List}
        illustration={hasActiveFilters ? <NoResultsIllustration className="w-full h-full" /> : undefined}
        title={hasActiveFilters ? 'Sonuç bulunamadı' : 'Henüz görev yok'}
        description={hasActiveFilters ? 'Filtreleri değiştirerek tekrar deneyin' : 'Liste görünümüne başlamak için bir görev oluşturun'}
      />
    );
  }

  return (
    <div className="relative">
      {/* Group by toggle */}
      <GroupBySection
        tasks={sortedTasks}
        members={members}
        labels={labels}
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onTaskClick={handleTaskClick}
        onStatusChange={handleStatusChange}
      />

      {/* Table view when not grouped */}
      {groupBy === 'none' && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <ListHeader
            sortConfig={sortConfig}
            onSort={handleSort}
            allSelected={allSelected}
            someSelected={someSelected}
            onSelectAll={handleSelectAll}
          />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            {sortedTasks.map((task) => (
              <ListRow
                key={task.id}
                task={task}
                members={members}
                labels={labels}
                selected={selectedIds.has(task.id)}
                onSelect={(checked) => handleToggleSelect(task.id, checked)}
                onClick={() => handleTaskClick(task.id)}
                onStatusChange={(status) => handleStatusChange(task.id, status)}
              />
            ))}
          </motion.div>
        </div>
      )}

      {/* Bulk actions */}
      <BulkActions
        selectedIds={Array.from(selectedIds)}
        onClearSelection={handleClearSelection}
      />
    </div>
  );
}
