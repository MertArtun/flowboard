'use client';

import { useMemo } from 'react';
import {
  Plus,
  ArrowRight,
  CheckCircle2,
  Trash2,
  MessageSquare,
  UserPlus,
  UserMinus,
  Tag,
  Edit,
  FolderPlus,
  LayoutGrid,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatRelativeDate } from '@/lib/utils';
import { useActivityStore } from '@/stores/activity-store';
import type { ActivityType } from '@/types';

interface ActivityLogProps {
  taskId: string;
  limit?: number;
  className?: string;
}

const ACTIVITY_ICONS: Record<ActivityType, React.ReactNode> = {
  task_created: <Plus className="h-3.5 w-3.5 text-emerald-500" />,
  task_updated: <Edit className="h-3.5 w-3.5 text-indigo-500" />,
  task_moved: <ArrowRight className="h-3.5 w-3.5 text-amber-500" />,
  task_completed: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
  task_deleted: <Trash2 className="h-3.5 w-3.5 text-red-500" />,
  comment_added: <MessageSquare className="h-3.5 w-3.5 text-blue-500" />,
  member_added: <UserPlus className="h-3.5 w-3.5 text-indigo-500" />,
  member_removed: <UserMinus className="h-3.5 w-3.5 text-slate-500" />,
  project_created: <FolderPlus className="h-3.5 w-3.5 text-indigo-500" />,
  board_created: <LayoutGrid className="h-3.5 w-3.5 text-indigo-500" />,
  label_added: <Tag className="h-3.5 w-3.5 text-purple-500" />,
  label_removed: <Tag className="h-3.5 w-3.5 text-slate-400" />,
};

export function ActivityLog({ taskId, limit = 10, className }: ActivityLogProps) {
  const activities = useActivityStore((s) => s.activities);

  const taskActivities = useMemo(
    () =>
      activities
        .filter((a) => a.taskId === taskId)
        .slice(0, limit),
    [activities, taskId, limit]
  );

  if (taskActivities.length === 0) {
    return (
      <div className={cn('py-4 text-center text-sm text-slate-400 dark:text-slate-500', className)}>
        Henüz aktivite yok
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100">
        Aktivite
      </h4>
      <div className="space-y-2">
        {taskActivities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start gap-2.5"
          >
            <div className="mt-0.5 shrink-0">
              {ACTIVITY_ICONS[activity.type]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {activity.description}
              </p>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {formatRelativeDate(activity.createdAt)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
