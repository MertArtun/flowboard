'use client';

import { useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Settings,
  Sun,
  Moon,
  FolderOpen,
  LayoutGrid,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { modalOverlay } from '@/lib/animations';
import { useUIStore } from '@/stores/ui-store';
import { useProjectStore } from '@/stores/project-store';
import { useBoardStore } from '@/stores/board-store';
import { useSettingsStore } from '@/stores/settings-store';
import { Kbd } from '@/components/ui/kbd';

export function CommandPalette() {
  const router = useRouter();
  const { commandPaletteOpen, setCommandPaletteOpen, setActiveModal } = useUIStore();
  const { projects } = useProjectStore();
  const { boards } = useBoardStore();
  const { settings, updateSettings } = useSettingsStore();

  const activeProjects = useMemo(
    () => projects.filter((p) => p.status === 'active'),
    [projects]
  );

  const runAction = useCallback(
    (action: () => void) => {
      setCommandPaletteOpen(false);
      // Delay action slightly to allow dialog to close
      setTimeout(action, 100);
    },
    [setCommandPaletteOpen]
  );

  // Handle keyboard shortcut to open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            variants={modalOverlay}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setCommandPaletteOpen(false)}
          />
          <div className="fixed inset-0 flex items-start justify-center pt-[20vh]">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-lg"
            >
              <Command
                className={cn(
                  'rounded-xl border border-slate-200 dark:border-slate-700',
                  'bg-white dark:bg-slate-800 shadow-2xl overflow-hidden'
                )}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setCommandPaletteOpen(false);
                  }
                }}
              >
                <div className="flex items-center gap-2 px-4 border-b border-slate-200 dark:border-slate-700">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <Command.Input
                    placeholder="Komut veya sayfa ara..."
                    className="flex-1 h-12 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                  />
                  <Kbd keys={['Escape']} />
                </div>
                <Command.List className="max-h-80 overflow-y-auto p-2">
                  <Command.Empty className="py-8 text-center text-sm text-slate-400">
                    Sonuç bulunamadı.
                  </Command.Empty>

                  {/* Quick Actions */}
                  <Command.Group
                    heading="Hızlı İşlemler"
                    className="mb-2"
                  >
                    <Command.Item
                      onSelect={() =>
                        runAction(() => setActiveModal('new-task'))
                      }
                      className="flex items-center gap-3 px-3 py-2 text-sm rounded-md cursor-pointer text-slate-700 dark:text-slate-300 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700"
                    >
                      <Plus className="h-4 w-4 text-slate-400" />
                      <span>Yeni Görev</span>
                      <Kbd keys={['Meta', 'Shift', 'n']} className="ml-auto" />
                    </Command.Item>
                    <Command.Item
                      onSelect={() =>
                        runAction(() => setActiveModal('new-project'))
                      }
                      className="flex items-center gap-3 px-3 py-2 text-sm rounded-md cursor-pointer text-slate-700 dark:text-slate-300 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700"
                    >
                      <Plus className="h-4 w-4 text-slate-400" />
                      <span>Yeni Proje</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() =>
                        runAction(() => router.push('/settings'))
                      }
                      className="flex items-center gap-3 px-3 py-2 text-sm rounded-md cursor-pointer text-slate-700 dark:text-slate-300 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700"
                    >
                      <Settings className="h-4 w-4 text-slate-400" />
                      <span>Ayarlara Git</span>
                    </Command.Item>
                    <Command.Item
                      onSelect={() =>
                        runAction(() => {
                          const newTheme =
                            settings.theme === 'dark' ? 'light' : 'dark';
                          updateSettings({ theme: newTheme });
                        })
                      }
                      className="flex items-center gap-3 px-3 py-2 text-sm rounded-md cursor-pointer text-slate-700 dark:text-slate-300 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700"
                    >
                      {settings.theme === 'dark' ? (
                        <Sun className="h-4 w-4 text-slate-400" />
                      ) : (
                        <Moon className="h-4 w-4 text-slate-400" />
                      )}
                      <span>Tema Değiştir</span>
                    </Command.Item>
                  </Command.Group>

                  {/* Projects */}
                  {activeProjects.length > 0 && (
                    <Command.Group heading="Projeler" className="mb-2">
                      {activeProjects.map((project) => (
                        <Command.Item
                          key={project.id}
                          value={`project ${project.name}`}
                          onSelect={() =>
                            runAction(() =>
                              router.push(`/project/${project.id}`)
                            )
                          }
                          className="flex items-center gap-3 px-3 py-2 text-sm rounded-md cursor-pointer text-slate-700 dark:text-slate-300 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700"
                        >
                          <span
                            className="h-4 w-4 rounded shrink-0 flex items-center justify-center text-[10px]"
                            style={{ backgroundColor: project.color }}
                          >
                            {project.icon}
                          </span>
                          <span>{project.name}</span>
                        </Command.Item>
                      ))}
                    </Command.Group>
                  )}

                  {/* Boards */}
                  {boards.length > 0 && (
                    <Command.Group heading="Panolar" className="mb-2">
                      {boards.map((board) => {
                        const project = projects.find(
                          (p) => p.id === board.projectId
                        );
                        return (
                          <Command.Item
                            key={board.id}
                            value={`board ${board.name} ${project?.name || ''}`}
                            onSelect={() =>
                              runAction(() =>
                                router.push(
                                  `/project/${board.projectId}/board/${board.id}`
                                )
                              )
                            }
                            className="flex items-center gap-3 px-3 py-2 text-sm rounded-md cursor-pointer text-slate-700 dark:text-slate-300 aria-selected:bg-slate-100 dark:aria-selected:bg-slate-700"
                          >
                            <LayoutGrid className="h-4 w-4 text-slate-400" />
                            <span>{board.name}</span>
                            {project && (
                              <span className="ml-auto text-xs text-slate-400">
                                {project.name}
                              </span>
                            )}
                          </Command.Item>
                        );
                      })}
                    </Command.Group>
                  )}
                </Command.List>
              </Command>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
