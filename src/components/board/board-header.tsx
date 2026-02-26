'use client';

import { useState, useCallback, useRef } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBoardStore } from '@/stores/board-store';
import { useUIStore } from '@/stores/ui-store';
import { Button } from '@/components/ui/button';
import { ViewSwitcher } from './view-switcher';
import { FilterBar } from './filter-bar';
import { SortMenu, type SortConfig } from './sort-menu';
import type { ViewType } from '@/types';

interface BoardHeaderProps {
  boardId: string;
  currentView: ViewType;
  sortConfig: SortConfig | null;
  onSortChange: (sort: SortConfig | null) => void;
  onNewTask: () => void;
  className?: string;
}

export function BoardHeader({
  boardId,
  currentView,
  sortConfig,
  onSortChange,
  onNewTask,
  className,
}: BoardHeaderProps) {
  const boards = useBoardStore((s) => s.boards);
  const updateBoard = useBoardStore((s) => s.updateBoard);
  const board = boards.find((b) => b.id === boardId);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(board?.name ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSave = useCallback(() => {
    if (name.trim() && name.trim() !== board?.name) {
      updateBoard(boardId, { name: name.trim() });
    } else {
      setName(board?.name ?? '');
    }
    setEditing(false);
  }, [name, board?.name, boardId, updateBoard]);

  if (!board) return null;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 px-6 py-3',
        className
      )}
    >
      {/* Left side: board name + view switcher */}
      <div className="flex items-center gap-4 min-w-0">
        {editing ? (
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={handleSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') {
                setName(board.name);
                setEditing(false);
              }
            }}
            autoFocus
            className="text-lg font-semibold text-slate-900 dark:text-slate-100 bg-transparent border-b-2 border-indigo-500 focus:outline-none min-w-0"
          />
        ) : (
          <h1
            className="text-lg font-semibold text-slate-900 dark:text-slate-100 truncate cursor-pointer hover:text-indigo-500 transition-colors"
            onDoubleClick={() => {
              setName(board.name);
              setEditing(true);
            }}
          >
            {board.name}
          </h1>
        )}

        <ViewSwitcher currentView={currentView} />
      </div>

      {/* Right side: actions */}
      <div className="flex items-center gap-2 shrink-0">
        <FilterBar />
        <SortMenu value={sortConfig} onChange={onSortChange} />
        <Button
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={onNewTask}
        >
          Yeni Görev
        </Button>
      </div>
    </div>
  );
}
