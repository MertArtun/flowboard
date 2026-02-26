'use client';

import { useState, useCallback, useRef } from 'react';
import {
  Plus,
  MoreHorizontal,
  Pencil,
  Palette,
  Gauge,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Dropdown } from '@/components/ui/dropdown';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { Column } from '@/types';

interface ColumnHeaderProps {
  column: Column;
  taskCount: number;
  onRename: (name: string) => void;
  onSetColor: (color: string) => void;
  onSetWipLimit: (limit: number | null) => void;
  onDelete: () => void;
  onAddTask: () => void;
  className?: string;
}

export function ColumnHeader({
  column,
  taskCount,
  onRename,
  onSetColor,
  onSetWipLimit,
  onDelete,
  onAddTask,
  className,
}: ColumnHeaderProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(column.name);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showWipInput, setShowWipInput] = useState(false);
  const [wipValue, setWipValue] = useState(column.wipLimit?.toString() ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  const isOverWip = column.wipLimit !== null && taskCount >= column.wipLimit;

  const handleSaveName = useCallback(() => {
    if (name.trim() && name.trim() !== column.name) {
      onRename(name.trim());
    } else {
      setName(column.name);
    }
    setEditing(false);
  }, [name, column.name, onRename]);

  const handleSaveWip = useCallback(() => {
    const parsed = parseInt(wipValue, 10);
    if (!wipValue.trim()) {
      onSetWipLimit(null);
    } else if (!isNaN(parsed) && parsed > 0) {
      onSetWipLimit(parsed);
    }
    setShowWipInput(false);
  }, [wipValue, onSetWipLimit]);

  const dropdownItems = [
    {
      id: 'rename',
      label: 'Yeniden Adlandır',
      icon: <Pencil className="h-4 w-4" />,
      onClick: () => {
        setEditing(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      },
    },
    {
      id: 'wip',
      label: 'İş Sınırı Belirle',
      icon: <Gauge className="h-4 w-4" />,
      onClick: () => {
        setWipValue(column.wipLimit?.toString() ?? '');
        setShowWipInput(true);
      },
    },
    { id: 'divider-1', label: '', divider: true },
    {
      id: 'delete',
      label: 'Sütunu Sil',
      icon: <Trash2 className="h-4 w-4" />,
      danger: true,
      onClick: () => setConfirmDelete(true),
    },
  ];

  return (
    <>
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-2.5 border-b-2',
          className
        )}
        style={{ borderBottomColor: column.color }}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {editing ? (
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={handleSaveName}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveName();
                if (e.key === 'Escape') {
                  setName(column.name);
                  setEditing(false);
                }
              }}
              className="flex-1 min-w-0 bg-transparent border-b border-indigo-500 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
              autoFocus
            />
          ) : (
            <h3
              className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate cursor-pointer"
              onDoubleClick={() => setEditing(true)}
            >
              {column.name}
            </h3>
          )}

          {/* Task count badge */}
          <span
            className={cn(
              'flex items-center justify-center h-5 min-w-[20px] rounded-full px-1.5 text-xs font-medium',
              isOverWip
                ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
            )}
          >
            {taskCount}
            {column.wipLimit !== null && `/${column.wipLimit}`}
          </span>
        </div>

        {/* WIP inline input */}
        {showWipInput && (
          <input
            type="number"
            min={0}
            value={wipValue}
            onChange={(e) => setWipValue(e.target.value)}
            onBlur={handleSaveWip}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveWip();
              if (e.key === 'Escape') setShowWipInput(false);
            }}
            placeholder="Sınır yok"
            autoFocus
            className="w-16 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        )}

        {/* Add task button */}
        <button
          onClick={onAddTask}
          className="shrink-0 rounded-md p-1 text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          aria-label="Görev ekle"
        >
          <Plus className="h-4 w-4" />
        </button>

        {/* More menu */}
        <Dropdown
          trigger={
            <button
              className="shrink-0 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              aria-label="Sütun seçenekleri"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          }
          items={dropdownItems}
          align="right"
        />
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Sütunu Sil"
        message={`"${column.name}" sütununu silmek istediğinize emin misiniz? Bu sütundaki tüm görevler silinecektir.`}
        confirmLabel="Sil"
        onConfirm={() => {
          onDelete();
          setConfirmDelete(false);
        }}
        onCancel={() => setConfirmDelete(false)}
        danger
      />
    </>
  );
}
