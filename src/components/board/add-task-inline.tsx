'use client';

import { useState, useCallback, useRef } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { slideInFromBottom } from '@/lib/animations';

interface AddTaskInlineProps {
  onAdd: (title: string) => void;
  className?: string;
}

export function AddTaskInline({ onAdd, className }: AddTaskInlineProps) {
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(() => {
    if (!title.trim()) return;
    onAdd(title.trim());
    setTitle('');
    // Keep input focused for rapid entry
    inputRef.current?.focus();
  }, [title, onAdd]);

  const handleCancel = useCallback(() => {
    setTitle('');
    setExpanded(false);
  }, []);

  return (
    <div className={cn('px-2 pb-2', className)}>
      <AnimatePresence mode="wait">
        {expanded ? (
          <motion.div
            key="form"
            variants={slideInFromBottom}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Görev başlığı girin..."
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit();
                if (e.key === 'Escape') handleCancel();
              }}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={handleSubmit} disabled={!title.trim()}>
                Ekle
              </Button>
              <Button size="sm" variant="ghost" onClick={handleCancel}>
                İptal
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="trigger"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(true)}
            className="flex w-full items-center gap-1.5 rounded-md px-3 py-2 text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Görev Ekle
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
