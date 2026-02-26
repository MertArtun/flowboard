'use client';

import { useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUp,
  Minus,
  ArrowDown,
  Circle,
  Calendar,
  MessageSquare,
  CheckSquare,
  Copy,
  Pencil,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatTaskDate, isOverdue, isToday } from '@/lib/date';
import { PRIORITY_CONFIG } from '@/lib/constants';
import { cardHover } from '@/lib/animations';
import { Badge } from '@/components/ui/badge';
import { AvatarGroup } from '@/components/ui/avatar';
import { ContextMenu } from '@/components/ui/context-menu';
import { useUIStore } from '@/stores/ui-store';
import { useTaskStore } from '@/stores/task-store';
import { useMemberStore } from '@/stores/member-store';
import { useActivityStore } from '@/stores/activity-store';
import { createId } from '@/lib/id';
import type { Task, Priority, Label } from '@/types';

interface TaskCardProps {
  task: Task;
  labels: Label[];
  projectId: string;
  className?: string;
}

const PRIORITY_ICON_MAP: Record<Priority, typeof AlertCircle> = {
  urgent: AlertCircle,
  high: ArrowUp,
  medium: Minus,
  low: ArrowDown,
  none: Circle,
};

export function TaskCard({ task, labels, projectId, className }: TaskCardProps) {
  const setSelectedTaskId = useUIStore((s) => s.setSelectedTaskId);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const addTask = useTaskStore((s) => s.addTask);
  const addActivity = useActivityStore((s) => s.addActivity);
  const members = useMemberStore((s) => s.members);

  const PriorityIcon = PRIORITY_ICON_MAP[task.priority];
  const priorityConfig = PRIORITY_CONFIG[task.priority];

  const taskLabels = useMemo(
    () => labels.filter((l) => task.labelIds.includes(l.id)).slice(0, 3),
    [labels, task.labelIds]
  );

  const assigneeAvatars = useMemo(
    () =>
      task.assigneeIds
        .map((id) => members.find((m) => m.id === id))
        .filter(Boolean)
        .map((m) => ({ name: m!.name, color: m!.avatarColor })),
    [task.assigneeIds, members]
  );

  const subtaskCompleted = task.subtasks.filter((s) => s.completed).length;
  const subtaskTotal = task.subtasks.length;

  const dueDateOverdue = isOverdue(task.dueDate);
  const dueDateToday = isToday(task.dueDate);

  const handleClick = useCallback(() => {
    setSelectedTaskId(task.id);
  }, [task.id, setSelectedTaskId]);

  const handleDuplicate = useCallback(() => {
    const duplicated = addTask({
      boardId: task.boardId,
      columnId: task.columnId,
      title: `${task.title} (kopya)`,
      description: task.description,
      status: task.status,
      priority: task.priority,
      order: task.order + 1,
      assigneeIds: [...task.assigneeIds],
      labelIds: [...task.labelIds],
      startDate: task.startDate,
      dueDate: task.dueDate,
      estimatedHours: task.estimatedHours,
    });
    addActivity({
      projectId,
      taskId: duplicated.id,
      memberId: 'current-user',
      type: 'task_created',
      description: `"${task.title}" görevi kopyalandı`,
    });
  }, [task, addTask, addActivity, projectId]);

  const handleDelete = useCallback(() => {
    addActivity({
      projectId,
      taskId: task.id,
      memberId: 'current-user',
      type: 'task_deleted',
      description: `"${task.title}" görevi silindi`,
    });
    deleteTask(task.id);
  }, [task, deleteTask, addActivity, projectId]);

  const contextMenuItems = [
    {
      id: 'edit',
      label: 'Düzenle',
      icon: <Pencil className="h-4 w-4" />,
      onClick: () => setSelectedTaskId(task.id),
    },
    {
      id: 'duplicate',
      label: 'Kopyala',
      icon: <Copy className="h-4 w-4" />,
      onClick: handleDuplicate,
    },
    { id: 'divider', label: '', divider: true },
    {
      id: 'delete',
      label: 'Sil',
      icon: <Trash2 className="h-4 w-4" />,
      danger: true,
      onClick: handleDelete,
    },
  ];

  return (
    <ContextMenu items={contextMenuItems}>
      <motion.div
        variants={cardHover}
        initial="rest"
        whileHover="hover"
        onClick={handleClick}
        className={cn(
          'rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 cursor-pointer',
          'transition-colors select-none min-h-[44px] touch-manipulation',
          className
        )}
      >
        {/* Labels */}
        {taskLabels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {taskLabels.map((label) => (
              <Badge key={label.id} variant="label" color={label.color} className="text-[10px] px-1.5 py-0">
                {label.name}
              </Badge>
            ))}
            {task.labelIds.length > 3 && (
              <span className="text-[10px] text-slate-400">+{task.labelIds.length - 3}</span>
            )}
          </div>
        )}

        {/* Title */}
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 line-clamp-2 mb-2">
          {task.title}
        </p>

        {/* Bottom row: metadata */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Priority icon */}
          {task.priority !== 'none' && (
            <PriorityIcon
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: priorityConfig.color }}
            />
          )}

          {/* Due date */}
          {task.dueDate && (
            <span
              className={cn(
                'flex items-center gap-1 text-xs',
                dueDateOverdue
                  ? 'text-red-500'
                  : dueDateToday
                  ? 'text-amber-500'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              <Calendar className="h-3 w-3" />
              {formatTaskDate(task.dueDate)}
            </span>
          )}

          {/* Subtask progress */}
          {subtaskTotal > 0 && (
            <span
              className={cn(
                'flex items-center gap-1 text-xs',
                subtaskCompleted === subtaskTotal
                  ? 'text-emerald-500'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              <CheckSquare className="h-3 w-3" />
              {subtaskCompleted}/{subtaskTotal}
            </span>
          )}

          {/* Comment count */}
          {task.comments.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <MessageSquare className="h-3 w-3" />
              {task.comments.length}
            </span>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Assignees */}
          {assigneeAvatars.length > 0 && (
            <AvatarGroup avatars={assigneeAvatars} size="sm" max={3} className="[&>div]:h-5 [&>div]:w-5 [&>div]:text-[9px]" />
          )}
        </div>
      </motion.div>
    </ContextMenu>
  );
}
