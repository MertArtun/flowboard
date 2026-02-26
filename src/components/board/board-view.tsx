'use client';

import { useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { DragDropContext, Droppable, type DropResult } from '@hello-pangea/dnd';
import { cn } from '@/lib/utils';
import { useBoardStore } from '@/stores/board-store';
import { useTaskStore } from '@/stores/task-store';
import { useUIStore } from '@/stores/ui-store';
import { useActivityStore } from '@/stores/activity-store';
import { isOverdue, isToday } from '@/lib/date';
import { KanbanColumn } from './kanban-column';
import { BoardHeader } from './board-header';
import { TaskDetailModal } from '@/components/task/task-detail-modal';
import { TaskForm } from '@/components/task/task-form';
import { InlineTip } from '@/components/ui/inline-tip';
import type { SortConfig, SortField } from './sort-menu';
import type { ViewType, Task, Priority, Status, Label } from '@/types';

// Dynamic imports for other views
const ListView = dynamic(
  () =>
    import('@/components/views/list/list-view').then((mod) => ({
      default: mod.ListView,
    })),
  {
    ssr: false,
    loading: () => <ViewLoadingFallback />,
  }
);

const TimelineView = dynamic(
  () =>
    import('@/components/views/timeline/timeline-view').then((mod) => ({
      default: mod.TimelineView,
    })),
  {
    ssr: false,
    loading: () => <ViewLoadingFallback />,
  }
);

const CalendarView = dynamic(
  () =>
    import('@/components/views/calendar/calendar-view').then((mod) => ({
      default: mod.CalendarView,
    })),
  {
    ssr: false,
    loading: () => <ViewLoadingFallback />,
  }
);

function ViewLoadingFallback() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-sm text-slate-400 dark:text-slate-500">
        Görünüm yükleniyor...
      </div>
    </div>
  );
}

// Priority sort order (higher = more urgent)
const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 5,
  high: 4,
  medium: 3,
  low: 2,
  none: 1,
};

interface BoardViewProps {
  boardId: string;
  projectId: string;
  view: ViewType;
}

export function BoardView({ boardId, projectId, view }: BoardViewProps) {
  const boards = useBoardStore((s) => s.boards);
  const getColumnsByBoardId = useBoardStore((s) => s.getColumnsByBoardId);
  const reorderColumns = useBoardStore((s) => s.reorderColumns);
  const tasks = useTaskStore((s) => s.tasks);
  const reorderTask = useTaskStore((s) => s.reorderTask);
  const moveTask = useTaskStore((s) => s.moveTask);
  const filterState = useUIStore((s) => s.filterState);
  const addActivity = useActivityStore((s) => s.addActivity);

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);

  const board = boards.find((b) => b.id === boardId);
  const columns = getColumnsByBoardId(boardId);

  // All tasks for this board
  const boardTasks = useMemo(
    () => tasks.filter((t) => t.boardId === boardId),
    [tasks, boardId]
  );

  // Apply filters
  const filteredTasks = useMemo(() => {
    let result = boardTasks;

    // Search filter
    if (filterState.search) {
      const term = filterState.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term)
      );
    }

    // Assignee filter
    if (filterState.assigneeIds.length > 0) {
      result = result.filter((t) =>
        t.assigneeIds.some((id) => filterState.assigneeIds.includes(id))
      );
    }

    // Priority filter
    if (filterState.priorities.length > 0) {
      result = result.filter((t) =>
        filterState.priorities.includes(t.priority)
      );
    }

    // Label filter
    if (filterState.labelIds.length > 0) {
      result = result.filter((t) =>
        t.labelIds.some((id) => filterState.labelIds.includes(id))
      );
    }

    // Date range filter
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
        case 'priority':
          return (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) * multiplier;
        case 'dueDate': {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()) * multiplier;
        }
        case 'createdAt':
          return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * multiplier;
        case 'updatedAt':
          return (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()) * multiplier;
        case 'title':
          return a.title.localeCompare(b.title) * multiplier;
        default:
          return 0;
      }
    });

    return sorted;
  }, [filteredTasks, sortConfig]);

  // Group tasks by column
  const tasksByColumn = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const col of columns) {
      map.set(col.id, []);
    }
    for (const task of sortedTasks) {
      const list = map.get(task.columnId);
      if (list) {
        list.push(task);
      }
    }
    // Sort each column's tasks by order if no sort config
    if (!sortConfig) {
      for (const [, list] of map) {
        list.sort((a, b) => a.order - b.order);
      }
    }
    return map;
  }, [columns, sortedTasks, sortConfig]);

  // Determine status from column (supports Turkish and English names)
  const getStatusForColumnId = useCallback(
    (columnId: string): Status => {
      const col = columns.find((c) => c.id === columnId);
      if (!col) return 'todo';
      const name = col.name.toLowerCase();
      // Turkish column names
      if (name.includes('beklemede')) return 'backlog';
      if (name.includes('yapılacak') || name.includes('yapilacak')) return 'todo';
      if (name.includes('devam')) return 'in_progress';
      if (name.includes('inceleme')) return 'in_review';
      if (name.includes('tamamlan')) return 'done';
      // English fallback
      if (name.includes('backlog')) return 'backlog';
      if (name.includes('progress')) return 'in_progress';
      if (name.includes('review')) return 'in_review';
      if (name.includes('done') || name.includes('complete')) return 'done';
      return 'todo';
    },
    [columns]
  );

  // Drag-and-drop handler
  const onDragEnd = useCallback(
    (result: DropResult) => {
      const { source, destination, type, draggableId } = result;

      if (!destination) return;
      if (
        source.droppableId === destination.droppableId &&
        source.index === destination.index
      )
        return;

      // Column reorder
      if (type === 'column') {
        const columnIds = columns.map((c) => c.id);
        const [removed] = columnIds.splice(source.index, 1);
        columnIds.splice(destination.index, 0, removed);
        reorderColumns(boardId, columnIds);
        return;
      }

      // Task reorder/move
      if (type === 'task') {
        const taskId = draggableId;
        const sourceColumnId = source.droppableId;
        const destColumnId = destination.droppableId;

        if (sourceColumnId === destColumnId) {
          // Reorder within column
          reorderTask(taskId, destColumnId, destination.index);
        } else {
          // Move across columns
          const destStatus = getStatusForColumnId(destColumnId);
          moveTask(taskId, destColumnId, destStatus);
          reorderTask(taskId, destColumnId, destination.index);

          // Log activity
          const task = tasks.find((t) => t.id === taskId);
          const sourceCol = columns.find((c) => c.id === sourceColumnId);
          const destCol = columns.find((c) => c.id === destColumnId);

          if (task && sourceCol && destCol) {
            addActivity({
              projectId,
              taskId,
              memberId: 'current-user',
              type: 'task_moved',
              description: `"${task.title}" görevi ${sourceCol.name} sütunundan ${destCol.name} sütununa taşındı`,
            });

            if (destStatus === 'done') {
              addActivity({
                projectId,
                taskId,
                memberId: 'current-user',
                type: 'task_completed',
                description: `"${task.title}" görevi tamamlandı`,
              });
            }
          }
        }
      }
    },
    [
      boardId,
      columns,
      tasks,
      projectId,
      reorderColumns,
      reorderTask,
      moveTask,
      addActivity,
      getStatusForColumnId,
    ]
  );

  // Placeholder labels (no label store yet)
  const labels: Label[] = [];

  if (!board) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-sm text-slate-400 dark:text-slate-500">
          Pano bulunamadı
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <BoardHeader
        boardId={boardId}
        currentView={view}
        sortConfig={sortConfig}
        onSortChange={setSortConfig}
        onNewTask={() => setShowTaskForm(true)}
      />

      {/* View content */}
      {view === 'kanban' ? (
        <DragDropContext onDragEnd={onDragEnd}>
          <InlineTip
            id="kanban-drag-tip"
            title="Sürükle ve Bırak"
            description="Görevleri sürükle-bırak ile sütunlar arasında taşıyabilirsiniz"
            className="mx-6 mb-3"
          />
          <Droppable
            droppableId="board"
            type="column"
            direction="horizontal"
          >
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex-1 flex gap-4 overflow-x-auto px-6 pb-6 pt-2"
              >
                {columns.map((column, index) => (
                  <KanbanColumn
                    key={column.id}
                    column={column}
                    tasks={tasksByColumn.get(column.id) ?? []}
                    labels={labels}
                    projectId={projectId}
                    index={index}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      ) : view === 'list' ? (
        <div className="flex-1 overflow-auto px-6 pb-6">
          <ListView boardId={boardId} />
        </div>
      ) : view === 'timeline' ? (
        <div className="flex-1 overflow-auto px-6 pb-6">
          <TimelineView boardId={boardId} />
        </div>
      ) : view === 'calendar' ? (
        <div className="flex-1 overflow-auto px-6 pb-6">
          <CalendarView boardId={boardId} />
        </div>
      ) : null}

      {/* Task detail modal */}
      <TaskDetailModal />

      {/* New task form modal */}
      <TaskForm
        open={showTaskForm}
        onClose={() => setShowTaskForm(false)}
        boardId={boardId}
        projectId={projectId}
      />
    </div>
  );
}
