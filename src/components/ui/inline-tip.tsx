'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InlineTipProps {
  id: string;
  title: string;
  description: string;
  className?: string;
}

export function InlineTip({ id, title, description, className }: InlineTipProps) {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    const key = `flowboard_tip_${id}`;
    const wasDismissed = localStorage.getItem(key);
    if (!wasDismissed) {
      setDismissed(false);
    }
  }, [id]);

  const handleDismiss = () => {
    const key = `flowboard_tip_${id}`;
    localStorage.setItem(key, 'true');
    setDismissed(true);
  };

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className={cn(
            'flex items-start gap-3 p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/30',
            className
          )}
        >
          <Lightbulb className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-indigo-900 dark:text-indigo-100">
              {title}
            </p>
            <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-0.5">
              {description}
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-200 shrink-0"
            aria-label="İpucunu kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
