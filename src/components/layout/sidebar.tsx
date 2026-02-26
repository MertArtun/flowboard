'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Settings,
  Sun,
  Moon,
  Star,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeft,
  LayoutDashboard,
  Plus,
  HelpCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { sidebarVariants } from '@/lib/animations';
import { useUIStore } from '@/stores/ui-store';
import { useProjectStore } from '@/stores/project-store';
import { useBoardStore } from '@/stores/board-store';
import { useSettingsStore } from '@/stores/settings-store';
import { Avatar } from '@/components/ui/avatar';
import { Tooltip } from '@/components/ui/tooltip';

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, setCommandPaletteOpen } = useUIStore();
  const { projects } = useProjectStore();
  const { getBoardsByProjectId } = useBoardStore();
  const { settings, updateSettings } = useSettingsStore();
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

  const favoriteProjects = useMemo(
    () => projects.filter((p) => p.isFavorite && p.status === 'active'),
    [projects]
  );

  const activeProjects = useMemo(
    () => projects.filter((p) => p.status === 'active'),
    [projects]
  );

  const toggleTheme = () => {
    const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: newTheme });
  };

  const toggleProject = (projectId: string) => {
    setExpandedProjects((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) {
        next.delete(projectId);
      } else {
        next.add(projectId);
      }
      return next;
    });
  };

  const isActive = (path: string) => pathname === path;

  return (
    <motion.aside
      className={cn(
        'fixed left-0 top-0 z-40 flex h-screen flex-col',
        'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl',
        'border-r border-transparent',
        'before:absolute before:right-0 before:top-0 before:h-full before:w-px before:bg-gradient-to-b before:from-indigo-500/40 before:via-violet-500/40 before:to-indigo-500/40'
      )}
      variants={sidebarVariants}
      animate={sidebarCollapsed ? 'collapsed' : 'expanded'}
      initial={false}
    >
      {/* Logo area */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-700">
        <AnimatePresence mode="wait">
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <span className="text-xs font-bold text-white">F</span>
              </div>
              <span className="text-base font-bold bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">
                FlowBoard
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        {sidebarCollapsed && (
          <div className="mx-auto h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
            <span className="text-xs font-bold text-white">F</span>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <div className="px-3 py-2">
        <Tooltip content={sidebarCollapsed ? 'Kenar çubuğunu genişlet' : 'Kenar çubuğunu daralt'} position="right">
          <button
            onClick={toggleSidebar}
            className={cn(
              'flex items-center gap-2 w-full rounded-md px-2 py-1.5 text-sm',
              'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300',
              'hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
              sidebarCollapsed && 'justify-center'
            )}
          >
            {sidebarCollapsed ? (
              <PanelLeft className="h-4 w-4 shrink-0" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4 shrink-0" />
                <span>Daralt</span>
              </>
            )}
          </button>
        </Tooltip>
      </div>

      {/* Search */}
      <div className="px-3 pb-2">
        <Tooltip content="Ara (Cmd+K)" position="right">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className={cn(
              'flex items-center gap-2 w-full rounded-md px-2 py-1.5 text-sm',
              'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300',
              'hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
              sidebarCollapsed && 'justify-center'
            )}
          >
            <Search className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Ara</span>}
          </button>
        </Tooltip>
      </div>

      {/* Dashboard link */}
      <div className="px-3 pb-2">
        <Tooltip content="Gösterge Paneli" position="right">
          <Link
            href="/"
            className={cn(
              'flex items-center gap-2 w-full rounded-md px-2 py-1.5 text-sm',
              'transition-colors',
              sidebarCollapsed && 'justify-center',
              isActive('/')
                ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-l-2 border-indigo-500'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            )}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Gösterge Paneli</span>}
          </Link>
        </Tooltip>
      </div>

      {/* Scrollable nav content */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        {/* Favorites section */}
        {favoriteProjects.length > 0 && !sidebarCollapsed && (
          <div>
            <h3 className="px-2 mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Favoriler
            </h3>
            <div className="space-y-0.5">
              {favoriteProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/project/${project.id}`}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm',
                    'transition-colors',
                    isActive(`/project/${project.id}`)
                      ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-l-2 border-indigo-500'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  )}
                >
                  <Star className="h-3.5 w-3.5 shrink-0 text-amber-400 fill-amber-400" />
                  <span className="truncate">{project.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Projects section */}
        {!sidebarCollapsed && (
          <div>
            <h3 className="px-2 mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Projeler
            </h3>
            <div className="space-y-0.5">
              {activeProjects.map((project) => {
                const boards = getBoardsByProjectId(project.id);
                const isExpanded = expandedProjects.has(project.id);
                const projectPath = `/project/${project.id}`;

                return (
                  <div key={project.id}>
                    <div className="flex items-center">
                      <button
                        onClick={() => toggleProject(project.id)}
                        className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <Link
                        href={projectPath}
                        className={cn(
                          'flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm',
                          'transition-colors',
                          pathname.startsWith(projectPath)
                            ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        )}
                      >
                        <span
                          className="h-4 w-4 rounded shrink-0 flex items-center justify-center text-[10px]"
                          style={{ backgroundColor: project.color }}
                        >
                          {project.icon}
                        </span>
                        <span className="truncate">{project.name}</span>
                      </Link>
                    </div>
                    <AnimatePresence>
                      {isExpanded && boards.length > 0 && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="ml-6 space-y-0.5 mt-0.5">
                            {boards.map((board) => {
                              const boardPath = `/project/${project.id}/board/${board.id}`;
                              return (
                                <Link
                                  key={board.id}
                                  href={boardPath}
                                  className={cn(
                                    'flex items-center gap-2 rounded-md px-2 py-1 text-sm',
                                    'transition-colors',
                                    isActive(boardPath)
                                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20'
                                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                  )}
                                >
                                  <FolderOpen className="h-3.5 w-3.5 shrink-0" />
                                  <span className="truncate">{board.name}</span>
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Collapsed project icons */}
        {sidebarCollapsed && (
          <div className="space-y-1">
            {activeProjects.map((project) => (
              <Tooltip key={project.id} content={project.name} position="right">
                <Link
                  href={`/project/${project.id}`}
                  className={cn(
                    'flex items-center justify-center w-full rounded-md py-1.5',
                    'transition-colors',
                    pathname.startsWith(`/project/${project.id}`)
                      ? 'bg-indigo-50 dark:bg-indigo-900/20'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  )}
                >
                  <span
                    className="h-6 w-6 rounded flex items-center justify-center text-xs"
                    style={{ backgroundColor: project.color }}
                  >
                    {project.icon}
                  </span>
                </Link>
              </Tooltip>
            ))}
          </div>
        )}
      </div>

      {/* Bottom section */}
      <div className="border-t border-slate-200 dark:border-slate-700 p-3 space-y-1">
        {/* Help */}
        <Tooltip content="Yardım" position="right">
          <Link
            href="/help"
            className={cn(
              'flex items-center gap-2 w-full rounded-md px-2 py-1.5 text-sm',
              'transition-colors',
              sidebarCollapsed && 'justify-center',
              isActive('/help')
                ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            )}
          >
            <HelpCircle className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Yardım</span>}
          </Link>
        </Tooltip>

        {/* Settings */}
        <Tooltip content="Ayarlar" position="right">
          <Link
            href="/settings"
            className={cn(
              'flex items-center gap-2 w-full rounded-md px-2 py-1.5 text-sm',
              'transition-colors',
              sidebarCollapsed && 'justify-center',
              isActive('/settings')
                ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            )}
          >
            <Settings className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Ayarlar</span>}
          </Link>
        </Tooltip>

        {/* Theme toggle */}
        <Tooltip content="Tema Değiştir" position="right">
          <button
            onClick={toggleTheme}
            className={cn(
              'flex items-center gap-2 w-full rounded-md px-2 py-1.5 text-sm',
              'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200',
              'hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
              sidebarCollapsed && 'justify-center'
            )}
          >
            {settings.theme === 'dark' ? (
              <Sun className="h-4 w-4 shrink-0" />
            ) : (
              <Moon className="h-4 w-4 shrink-0" />
            )}
            {!sidebarCollapsed && (
              <span>{settings.theme === 'dark' ? 'Aydınlık Mod' : 'Karanlık Mod'}</span>
            )}
          </button>
        </Tooltip>

        {/* User info */}
        <div
          className={cn(
            'flex items-center gap-2 rounded-md px-2 py-1.5',
            sidebarCollapsed && 'justify-center'
          )}
        >
          <Avatar
            name={settings.displayName}
            color={settings.avatarColor}
            size="sm"
          />
          {!sidebarCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                {settings.displayName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {settings.email}
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
