'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ClipboardList, FolderPlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui-store';

const actions = [
  { icon: ClipboardList, label: 'Yeni Görev', action: 'task' },
  { icon: FolderPlus, label: 'Yeni Proje', action: 'project' },
];

export function FabButton() {
  const [open, setOpen] = useState(false);
  const { setActiveModal, setCommandPaletteOpen } = useUIStore();

  const handleAction = (action: string) => {
    setOpen(false);
    if (action === 'task') {
      // Open the command palette for quick task creation
      setCommandPaletteOpen(true);
    } else if (action === 'project') {
      // Signal to open new project modal via activeModal state
      setActiveModal('new-project');
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-50 md:hidden">
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            {/* Action buttons */}
            {actions.map((item, i) => (
              <motion.button
                key={item.action}
                initial={{ scale: 0, opacity: 0, y: 0 }}
                animate={{
                  scale: 1,
                  opacity: 1,
                  y: -(i + 1) * 56,
                }}
                exit={{ scale: 0, opacity: 0, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20, delay: i * 0.05 }}
                onClick={() => handleAction(item.action)}
                className="absolute bottom-0 right-0 flex items-center gap-2"
              >
                <span className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium px-3 py-1.5 rounded-lg shadow-lg whitespace-nowrap">
                  {item.label}
                </span>
                <div className="h-12 w-12 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow-lg">
                  <item.icon className="h-5 w-5" />
                </div>
              </motion.button>
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Main FAB */}
      <motion.button
        onClick={() => setOpen(!open)}
        animate={{ rotate: open ? 45 : 0 }}
        transition={{ duration: 0.2 }}
        className="h-14 w-14 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white flex items-center justify-center shadow-xl hover:shadow-2xl transition-shadow"
      >
        <Plus className="h-6 w-6" />
      </motion.button>
    </div>
  );
}
