'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, ArrowUp, ArrowDown, Minus, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTaskStore } from '@/stores/task-store';
import { useMemberStore } from '@/stores/member-store';
import { useProjectStore } from '@/stores/project-store';
import { useBoardStore } from '@/stores/board-store';
import { useUIStore } from '@/stores/ui-store';
import { useSettingsStore } from '@/stores/settings-store';
import { staggerContainer, staggerItem } from '@/lib/animations';
import { formatTaskDate, isOverdue, isToday } from '@/lib/date';
import { STATUS_CONFIG } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/ui/empty-state';
import { EmptyTasksIllustration } from '@/components/illustrations/empty-tasks';
import { ClipboardList } from 'lucide-react';
import type { Priority } from '@/types';

const priorityIcons: Record<Priority, React.ReactNode> = {
  urgent: <AlertCircle className="h-3.5 w-3.5" style={{ color: '#EF4444' }} />,
  high: <ArrowUp className="h-3.5 w-3.5" style={{ color: '#F97316' }} />,
  medium: <Minus className="h-3.5 w-3.5" style={{ color: '#EAB308' }} />,
  low: <ArrowDown className="h-3.5 w-3.5" style={{ color: '#3B82F6' }} />,
  none: null,
};

export function MyTasks() {
  const { tasks, updateTask } = useTaskStore();
  const { members } = useMemberStore();
  const { projects } = useProjectStore();
  const { boards } = useBoardStore();
  const { setSelectedTaskId } = useUIStore();
  const { settings } = useSettingsStore();

  const myTasks = useMemo(() => {
    // Use the first member as "me" or match by settings display name
    const me = members.find(
      (m) => m.name.toLowerCase() === settings.displayName.toLowerCase()
    ) || members[0];

    if (!me) return [];

    return tasks
      .filter((t) => t.assigneeIds.includes(me.id) && t.status !== 'done')
      .sort((a, b) => {
        // Sort by due date (nulls last)
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      })
      .slice(0, 8);
  }, [tasks, members, settings.displayName]);

  const getProjectName = (boardId: string): string => {
    const board = boards.find((b) => b.id === boardId);
    if (!board) return '';
    const project = projects.find((p) => p.id === board.projectId);
    return project?.name || '';
  };

  const handleToggleDone = (taskId: string) => {
    updateTask(taskId, {
      status: 'done',
      completedAt: new Date().toISOString(),
    });
  };

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Görevlerim
        </h2>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          {myTasks.length} görev
        </span>
      </div>
      {myTasks.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          illustration={<EmptyTasksIllustration className="w-full h-full" />}
          title="Henüz atanmış göreviniz yok"
          description="Size görev atandığında burada görünecektir"
          className="py-8"
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="divide-y divide-slate-100 dark:divide-slate-700/50"
        >
          {myTasks.map((task) => {
            const projectName = getProjectName(task.boardId);
            const dueDateStr = formatTaskDate(task.dueDate);
            const overdue = isOverdue(task.dueDate);
            const dueToday = isToday(task.dueDate);

            return (
              <motion.div
                key={task.id}
                variants={staggerItem}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                onClick={() => setSelectedTaskId(task.id)}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleDone(task.id);
                  }}
                  className="shrink-0 text-slate-300 dark:text-slate-600 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
                >
                  <Circle className="h-4 w-4" />
                </button>

                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 dark:text-slate-300 truncate">
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="status" className="text-[10px] px-1.5 py-0">
                      {STATUS_CONFIG[task.status].label}
                    </Badge>
                    {projectName && (
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                        {projectName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {priorityIcons[task.priority]}
                  {dueDateStr && (
                    <span
                      className={cn(
                        'text-xs',
                        overdue
                          ? 'text-red-500 font-medium'
                          : dueToday
                          ? 'text-amber-500 font-medium'
                          : 'text-slate-400 dark:text-slate-500'
                      )}
                    >
                      {dueDateStr}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
      {tasks.filter((t) => t.status !== 'done').length > 8 && (
        <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700/50">
          <Link
            href="/"
            className="text-xs text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium"
          >
            Tüm Görevleri Gör
          </Link>
        </div>
      )}
    </Card>
  );
}
