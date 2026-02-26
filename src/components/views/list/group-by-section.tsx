'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { STATUS_CONFIG, PRIORITY_CONFIG } from '@/lib/constants';
import { staggerContainer, staggerItem, fadeIn } from '@/lib/animations';
import { ListRow } from './list-row';
import type { Task, Member, Label, Status, Priority } from '@/types';

export type GroupBy = 'none' | 'status' | 'priority' | 'assignee';

interface GroupBySectionProps {
  tasks: Task[];
  members: Member[];
  labels: Label[];
  groupBy: GroupBy;
  onGroupByChange: (groupBy: GroupBy) => void;
  selectedIds: Set<string>;
  onToggleSelect: (taskId: string, checked: boolean) => void;
  onTaskClick: (taskId: string) => void;
  onStatusChange: (taskId: string, status: Status) => void;
}

interface TaskGroup {
  key: string;
  label: string;
  color?: string;
  tasks: Task[];
}

const GROUP_OPTIONS = [
  { value: 'none', label: 'Gruplama yok' },
  { value: 'status', label: 'Duruma Göre' },
  { value: 'priority', label: 'Önceliğe Göre' },
  { value: 'assignee', label: 'Atanana Göre' },
];

function CollapsibleGroup({
  group,
  members,
  labels,
  selectedIds,
  onToggleSelect,
  onTaskClick,
  onStatusChange,
}: {
  group: TaskGroup;
  members: Member[];
  labels: Label[];
  selectedIds: Set<string>;
  onToggleSelect: (taskId: string, checked: boolean) => void;
  onTaskClick: (taskId: string) => void;
  onStatusChange: (taskId: string, status: Status) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="mb-3">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center gap-2 px-4 py-2 w-full text-left hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors rounded-lg"
      >
        <motion.div
          animate={{ rotate: collapsed ? 0 : 90 }}
          transition={{ duration: 0.15 }}
        >
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </motion.div>
        {group.color && (
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: group.color }}
          />
        )}
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          {group.label}
        </span>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          ({group.tasks.length})
        </span>
      </button>

      <AnimatePresence>
        {!collapsed && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            {group.tasks.map((task) => (
              <ListRow
                key={task.id}
                task={task}
                members={members}
                labels={labels}
                selected={selectedIds.has(task.id)}
                onSelect={(checked) => onToggleSelect(task.id, checked)}
                onClick={() => onTaskClick(task.id)}
                onStatusChange={(status) => onStatusChange(task.id, status)}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function GroupBySection({
  tasks,
  members,
  labels,
  groupBy,
  onGroupByChange,
  selectedIds,
  onToggleSelect,
  onTaskClick,
  onStatusChange,
}: GroupBySectionProps) {
  const groups = useMemo<TaskGroup[]>(() => {
    if (groupBy === 'none') return [];

    if (groupBy === 'status') {
      const statusOrder: Status[] = ['backlog', 'todo', 'in_progress', 'in_review', 'done'];
      return statusOrder.map((status) => ({
        key: status,
        label: STATUS_CONFIG[status].label,
        color: STATUS_CONFIG[status].color,
        tasks: tasks.filter((t) => t.status === status),
      })).filter((g) => g.tasks.length > 0);
    }

    if (groupBy === 'priority') {
      const priorityOrder: Priority[] = ['urgent', 'high', 'medium', 'low', 'none'];
      return priorityOrder.map((priority) => ({
        key: priority,
        label: PRIORITY_CONFIG[priority].label,
        color: PRIORITY_CONFIG[priority].color,
        tasks: tasks.filter((t) => t.priority === priority),
      })).filter((g) => g.tasks.length > 0);
    }

    if (groupBy === 'assignee') {
      const grouped = new Map<string, Task[]>();
      const unassigned: Task[] = [];

      for (const task of tasks) {
        if (task.assigneeIds.length === 0) {
          unassigned.push(task);
        } else {
          // Group by primary assignee (first)
          const assigneeId = task.assigneeIds[0];
          const existing = grouped.get(assigneeId);
          if (existing) {
            existing.push(task);
          } else {
            grouped.set(assigneeId, [task]);
          }
        }
      }

      const result: TaskGroup[] = [];
      for (const [assigneeId, groupTasks] of grouped) {
        const member = members.find((m) => m.id === assigneeId);
        result.push({
          key: assigneeId,
          label: member?.name ?? 'Unknown',
          color: member?.avatarColor,
          tasks: groupTasks,
        });
      }

      if (unassigned.length > 0) {
        result.push({
          key: 'unassigned',
          label: 'Atanmamış',
          tasks: unassigned,
        });
      }

      return result;
    }

    return [];
  }, [tasks, groupBy, members]);

  return (
    <div>
      {/* Group By Toggle */}
      <div className="flex items-center gap-2 px-4 py-2">
        <Layers className="h-4 w-4 text-slate-400" />
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          Grupla
        </span>
        <div className="w-40">
          <Select
            value={groupBy}
            onChange={(val) => onGroupByChange((val ?? 'none') as GroupBy)}
            options={GROUP_OPTIONS}
          />
        </div>
      </div>

      {/* Grouped content */}
      {groupBy !== 'none' && groups.length > 0 && (
        <div className="mt-2">
          {groups.map((group) => (
            <CollapsibleGroup
              key={group.key}
              group={group}
              members={members}
              labels={labels}
              selectedIds={selectedIds}
              onToggleSelect={onToggleSelect}
              onTaskClick={onTaskClick}
              onStatusChange={onStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
