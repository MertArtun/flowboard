'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useClickOutside } from '@/hooks/use-click-outside';
import { dropdownVariants } from '@/lib/animations';
import { LABEL_COLORS } from '@/lib/constants';
import { createId } from '@/lib/id';
import { Badge } from '@/components/ui/badge';
import type { Label } from '@/types';

interface LabelSelectProps {
  /** Available labels for the project */
  labels: Label[];
  /** Currently selected label IDs */
  value: string[];
  /** Called when selection changes */
  onChange: (labelIds: string[]) => void;
  /** Called when a new label is created */
  onCreateLabel?: (label: Label) => void;
  className?: string;
}

export function LabelSelect({
  labels,
  value,
  onChange,
  onCreateLabel,
  className,
}: LabelSelectProps) {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(LABEL_COLORS[0]);
  const containerRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => {
    setOpen(false);
    setCreating(false);
  }, open);

  const selectedLabels = useMemo(
    () => labels.filter((l) => value.includes(l.id)),
    [labels, value]
  );

  const toggleLabel = useCallback(
    (labelId: string) => {
      if (value.includes(labelId)) {
        onChange(value.filter((id) => id !== labelId));
      } else {
        onChange([...value, labelId]);
      }
    },
    [value, onChange]
  );

  const handleCreateLabel = useCallback(() => {
    if (!newName.trim()) return;
    const label: Label = {
      id: createId(),
      projectId: '',
      name: newName.trim(),
      color: newColor,
    };
    onCreateLabel?.(label);
    onChange([...value, label.id]);
    setNewName('');
    setCreating(false);
  }, [newName, newColor, onCreateLabel, onChange, value]);

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          'flex w-full items-center gap-2 rounded-md border px-3 py-2 text-sm text-left min-h-[36px]',
          'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700',
          'hover:border-slate-300 dark:hover:border-slate-600',
          'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
          'transition-colors duration-200'
        )}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1">
          {selectedLabels.length > 0 ? (
            selectedLabels.map((label) => (
              <Badge key={label.id} variant="label" color={label.color}>
                {label.name}
              </Badge>
            ))
          ) : (
            <span className="text-slate-400 dark:text-slate-500">Etiket seç...</span>
          )}
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute z-50 mt-1 w-full rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md overflow-hidden"
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="max-h-48 overflow-y-auto py-1">
              {labels.map((label) => {
                const selected = value.includes(label.id);
                return (
                  <button
                    key={label.id}
                    type="button"
                    onClick={() => toggleLabel(label.id)}
                    className={cn(
                      'flex w-full items-center gap-2 px-3 py-2 text-sm text-left',
                      'transition-colors duration-100',
                      'hover:bg-slate-100 dark:hover:bg-slate-700',
                      selected && 'bg-slate-50 dark:bg-slate-700/50'
                    )}
                  >
                    <span
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: label.color }}
                    />
                    <span className="flex-1 text-slate-700 dark:text-slate-300">
                      {label.name}
                    </span>
                    {selected && (
                      <span className="text-indigo-500 text-xs">&#10003;</span>
                    )}
                  </button>
                );
              })}
              {labels.length === 0 && !creating && (
                <div className="px-3 py-4 text-center text-sm text-slate-400">
                  Henüz etiket yok
                </div>
              )}
            </div>

            {creating ? (
              <div className="border-t border-slate-200 dark:border-slate-700 p-3 space-y-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Etiket adı"
                  className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateLabel();
                    if (e.key === 'Escape') setCreating(false);
                  }}
                  autoFocus
                />
                <div className="flex gap-1 flex-wrap">
                  {LABEL_COLORS.slice(0, 8).map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewColor(color)}
                      className={cn(
                        'h-5 w-5 rounded-full',
                        newColor === color && 'ring-2 ring-offset-1 ring-indigo-500'
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCreateLabel}
                    className="text-xs text-indigo-500 hover:text-indigo-600 font-medium"
                  >
                    Oluştur
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreating(false)}
                    className="text-xs text-slate-400 hover:text-slate-600"
                  >
                    İptal
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCreating(true)}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm border-t border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Yeni etiket oluştur
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
