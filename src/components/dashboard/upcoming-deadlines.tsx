'use client';

import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { useTaskStore } from '@/stores/task-store';
import { useMemberStore } from '@/stores/member-store';
import { useProjectStore } from '@/stores/project-store';
import { useBoardStore } from '@/stores/board-store';
import { formatTaskDate, isOverdue, isToday, isThisWeek } from '@/lib/date';
import { cn } from '@/lib/utils';

export function UpcomingDeadlines() {
  const { tasks } = useTaskStore();
  const { getMemberById } = useMemberStore();
  const { projects } = useProjectStore();
  const { boards } = useBoardStore();

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter(
        (t) =>
          t.status !== 'done' &&
          t.dueDate &&
          (isThisWeek(t.dueDate) || isOverdue(t.dueDate) || isToday(t.dueDate))
      )
      .sort((a, b) => {
        if (!a.dueDate || !b.dueDate) return 0;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      })
      .slice(0, 8);
  }, [tasks]);

  const getProjectName = (boardId: string): string => {
    const board = boards.find((b) => b.id === boardId);
    if (!board) return '';
    const project = projects.find((p) => p.id === board.projectId);
    return project?.name || '';
  };

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Yaklaşan Son Tarihler
        </h2>
      </div>
      {upcomingTasks.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-400 dark:text-slate-500">
          Yaklaşan son tarih yok
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
          {upcomingTasks.map((task) => {
            const overdue = isOverdue(task.dueDate);
            const dueToday = isToday(task.dueDate);
            const projectName = getProjectName(task.boardId);
            const assignee = task.assigneeIds[0]
              ? getMemberById(task.assigneeIds[0])
              : null;

            return (
              <div
                key={task.id}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 dark:text-slate-300 truncate">
                    {task.title}
                  </p>
                  {projectName && (
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                      {projectName}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {assignee && (
                    <Avatar
                      name={assignee.name}
                      color={assignee.avatarColor}
                      size="sm"
                    />
                  )}
                  <span
                    className={cn(
                      'text-xs whitespace-nowrap',
                      overdue
                        ? 'text-red-500 font-semibold'
                        : dueToday
                        ? 'text-amber-500 font-medium'
                        : 'text-slate-400 dark:text-slate-500'
                    )}
                  >
                    {overdue
                      ? 'Gecikmiş'
                      : dueToday
                      ? 'Bugün'
                      : formatTaskDate(task.dueDate)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
