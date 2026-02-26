'use client';

import { useState, useCallback } from 'react';
import { X, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import type { Subtask } from '@/types';
import { staggerItem } from '@/lib/animations';

interface SubtaskListProps {
  subtasks: Subtask[];
  onAdd: (title: string) => void;
  onToggle: (subtaskId: string) => void;
  onRemove: (subtaskId: string) => void;
  className?: string;
}

export function SubtaskList({
  subtasks,
  onAdd,
  onToggle,
  onRemove,
  className,
}: SubtaskListProps) {
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const completedCount = subtasks.filter((s) => s.completed).length;
  const total = subtasks.length;
  const progress = total > 0 ? (completedCount / total) * 100 : 0;

  const handleAdd = useCallback(() => {
    if (!newTitle.trim()) return;
    onAdd(newTitle.trim());
    setNewTitle('');
  }, [newTitle, onAdd]);

  return (
    <div className={cn('space-y-3', className)}>
      {/* Header with progress */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100">
          Alt Görevler
        </h4>
        {total > 0 && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {completedCount}/{total}
          </span>
        )}
      </div>

      {total > 0 && (
        <Progress
          value={completedCount}
          max={total}
          color={progress === 100 ? 'success' : 'primary'}
        />
      )}

      {/* Subtask list */}
      <div className="space-y-1">
        <AnimatePresence initial={false}>
          {subtasks.map((subtask) => (
            <motion.div
              key={subtask.id}
              variants={staggerItem}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
              className="group flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <input
                type="checkbox"
                checked={subtask.completed}
                onChange={() => onToggle(subtask.id)}
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-indigo-500 focus:ring-indigo-500 cursor-pointer"
              />
              <span
                className={cn(
                  'flex-1 text-sm',
                  subtask.completed
                    ? 'line-through text-slate-400 dark:text-slate-500'
                    : 'text-slate-700 dark:text-slate-300'
                )}
              >
                {subtask.title}
              </span>
              <button
                onClick={() => onRemove(subtask.id)}
                className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-red-500 transition-all"
                aria-label="Alt görevi kaldır"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add subtask */}
      {adding ? (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Alt görev başlığı"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdd();
              if (e.key === 'Escape') {
                setAdding(false);
                setNewTitle('');
              }
            }}
            className="flex-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <button
            onClick={handleAdd}
            className="text-sm text-indigo-500 hover:text-indigo-600 font-medium"
          >
            Ekle
          </button>
          <button
            onClick={() => {
              setAdding(false);
              setNewTitle('');
            }}
            className="text-sm text-slate-400 hover:text-slate-600"
          >
            İptal
          </button>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-500 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          Alt görev ekle
        </button>
      )}
    </div>
  );
}
