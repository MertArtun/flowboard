'use client';

import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUp,
  Minus,
  ArrowDown,
  Circle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate, truncate } from '@/lib/utils';
import { isOverdue } from '@/lib/date';
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/lib/constants';
import { Badge } from '@/components/ui/badge';
import { AvatarGroup } from '@/components/ui/avatar';
import { Tooltip } from '@/components/ui/tooltip';
import { InlineEdit } from './inline-edit';
import { staggerItem } from '@/lib/animations';
import type { Task, Member, Label, Status } from '@/types';

interface ListRowProps {
  task: Task;
  members: Member[];
  labels: Label[];
  selected: boolean;
  onSelect: (checked: boolean) => void;
  onClick: () => void;
  onStatusChange: (status: Status) => void;
}

const PRIORITY_ICONS = {
  urgent: AlertCircle,
  high: ArrowUp,
  medium: Minus,
  low: ArrowDown,
  none: Circle,
};

const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
  value,
  label: config.label,
  color: config.color,
}));

export function ListRow({
  task,
  members,
  labels,
  selected,
  onSelect,
  onClick,
  onStatusChange,
}: ListRowProps) {
  const PriorityIcon = PRIORITY_ICONS[task.priority];
  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const statusConfig = STATUS_CONFIG[task.status];

  const assignees = task.assigneeIds
    .map((id) => members.find((m) => m.id === id))
    .filter((m): m is Member => !!m);

  const taskLabels = task.labelIds
    .map((id) => labels.find((l) => l.id === id))
    .filter((l): l is Label => !!l);

  const overdue = isOverdue(task.dueDate);

  return (
    <motion.div
      variants={staggerItem}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800',
        'hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer transition-colors',
        selected && 'bg-indigo-50 dark:bg-indigo-900/10'
      )}
    >
      {/* Checkbox */}
      <div className="w-8 shrink-0 flex items-center justify-center">
        <input
          type="checkbox"
          checked={selected}
          onChange={(e) => {
            e.stopPropagation();
            onSelect(e.target.checked);
          }}
          onClick={(e) => e.stopPropagation()}
          className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-indigo-500 focus:ring-indigo-500 cursor-pointer"
          aria-label={`${task.title} seç`}
        />
      </div>

      {/* Title */}
      <div className="flex-1 min-w-[200px]">
        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
          {truncate(task.title, 60)}
        </span>
      </div>

      {/* Status */}
      <div className="w-[120px] shrink-0">
        <InlineEdit
          type="select"
          value={task.status}
          options={STATUS_OPTIONS}
          onSave={(val) => onStatusChange(val as Status)}
          renderDisplay={(_val, _opt) => (
            <Badge variant="status" dot color={statusConfig.color}>
              {statusConfig.label}
            </Badge>
          )}
        />
      </div>

      {/* Priority */}
      <div className="w-[100px] shrink-0">
        <Tooltip content={priorityConfig.label}>
          <div className="flex items-center gap-1.5">
            <PriorityIcon
              className="h-4 w-4"
              style={{ color: priorityConfig.color }}
            />
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {priorityConfig.label}
            </span>
          </div>
        </Tooltip>
      </div>

      {/* Assignee */}
      <div className="w-[140px] shrink-0">
        {assignees.length > 0 ? (
          <AvatarGroup
            avatars={assignees.map((m) => ({ name: m.name, color: m.avatarColor }))}
            size="sm"
            max={3}
          />
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Atanmamış
          </span>
        )}
      </div>

      {/* Due Date */}
      <div className="w-[120px] shrink-0">
        {task.dueDate ? (
          <span
            className={cn(
              'text-sm',
              overdue
                ? 'text-red-500 font-medium'
                : 'text-slate-600 dark:text-slate-400'
            )}
          >
            {formatDate(task.dueDate)}
          </span>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Tarih yok
          </span>
        )}
      </div>

      {/* Labels */}
      <div className="w-[160px] shrink-0 flex flex-wrap gap-1">
        {taskLabels.length > 0 ? (
          taskLabels.slice(0, 2).map((label) => (
            <Badge key={label.id} variant="label" color={label.color}>
              {truncate(label.name, 12)}
            </Badge>
          ))
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500">-</span>
        )}
        {taskLabels.length > 2 && (
          <span className="text-xs text-slate-400">+{taskLabels.length - 2}</span>
        )}
      </div>

      {/* Created */}
      <div className="w-[120px] shrink-0">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {formatDate(task.createdAt)}
        </span>
      </div>
    </motion.div>
  );
}
