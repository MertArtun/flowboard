'use client';

import { useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { subDays, addDays, differenceInDays, parseISO, startOfWeek, startOfMonth } from 'date-fns';
import { cn } from '@/lib/utils';
import { truncate } from '@/lib/utils';
import { useTaskStore } from '@/stores/task-store';
import { useUIStore } from '@/stores/ui-store';
import { useMemberStore } from '@/stores/member-store';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { InlineTip } from '@/components/ui/inline-tip';
import { TimelineZoom, type ZoomLevel } from './timeline-zoom';
import { TimelineDateAxis, getTodayOffset } from './timeline-date-axis';
import { TimelineBar } from './timeline-bar';
import { UnscheduledSection } from './unscheduled-section';
import { fadeIn } from '@/lib/animations';
import { GanttChart } from 'lucide-react';
import type { Task, Member } from '@/types';

interface TimelineViewProps {
  boardId: string;
}

// Cell widths per zoom level
const CELL_WIDTH: Record<ZoomLevel, number> = {
  day: 40,
  week: 120,
  month: 180,
};

// Number of cells per zoom level
const CELL_COUNT: Record<ZoomLevel, number> = {
  day: 60,
  week: 16,
  month: 12,
};

const LEFT_PANEL_WIDTH = 250;

export function TimelineView({ boardId }: TimelineViewProps) {
  const tasks = useTaskStore((s) => s.tasks);
  const members = useMemberStore((s) => s.members);
  const filterState = useUIStore((s) => s.filterState);
  const setSelectedTaskId = useUIStore((s) => s.setSelectedTaskId);

  const [zoom, setZoom] = useState<ZoomLevel>('day');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Filter tasks for this board
  const boardTasks = useMemo(
    () => tasks.filter((t) => t.boardId === boardId),
    [tasks, boardId]
  );

  // Apply filters
  const filteredTasks = useMemo(() => {
    let result = boardTasks;

    if (filterState.search) {
      const term = filterState.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term)
      );
    }

    if (filterState.assigneeIds.length > 0) {
      result = result.filter((t) =>
        t.assigneeIds.some((id) => filterState.assigneeIds.includes(id))
      );
    }

    if (filterState.priorities.length > 0) {
      result = result.filter((t) =>
        filterState.priorities.includes(t.priority)
      );
    }

    if (filterState.labelIds.length > 0) {
      result = result.filter((t) =>
        t.labelIds.some((id) => filterState.labelIds.includes(id))
      );
    }

    if (filterState.dateRange.start) {
      result = result.filter(
        (t) => t.dueDate && t.dueDate >= filterState.dateRange.start!
      );
    }
    if (filterState.dateRange.end) {
      result = result.filter(
        (t) => t.dueDate && t.dueDate <= filterState.dateRange.end!
      );
    }

    return result;
  }, [boardTasks, filterState]);

  // Split into scheduled and unscheduled
  const scheduledTasks = useMemo(
    () => filteredTasks.filter((t) => t.startDate || t.dueDate),
    [filteredTasks]
  );

  const unscheduledTasks = useMemo(
    () => filteredTasks.filter((t) => !t.startDate && !t.dueDate),
    [filteredTasks]
  );

  // Calculate timeline range
  const timelineStart = useMemo(() => {
    const today = new Date();
    switch (zoom) {
      case 'day':
        return subDays(today, 7);
      case 'week':
        return startOfWeek(subDays(today, 14), { weekStartsOn: 1 });
      case 'month':
        return startOfMonth(subDays(today, 30));
    }
  }, [zoom]);

  const cellWidth = CELL_WIDTH[zoom];
  const cellCount = CELL_COUNT[zoom];
  const totalWidth = cellWidth * cellCount;

  // Calculate bar positions
  const getBarPosition = (task: Task): { left: number; width: number } | null => {
    const start = task.startDate ? parseISO(task.startDate) : task.dueDate ? parseISO(task.dueDate) : null;
    const end = task.dueDate ? parseISO(task.dueDate) : task.startDate ? addDays(parseISO(task.startDate), 1) : null;

    if (!start || !end) return null;

    const startOffset = differenceInDays(start, timelineStart);
    const duration = Math.max(differenceInDays(end, start), 1);

    let pixelsPerDay: number;
    switch (zoom) {
      case 'day':
        pixelsPerDay = cellWidth;
        break;
      case 'week':
        pixelsPerDay = cellWidth / 7;
        break;
      case 'month':
        pixelsPerDay = cellWidth / 30;
        break;
    }

    return {
      left: startOffset * pixelsPerDay,
      width: duration * pixelsPerDay,
    };
  };

  // Today line position
  const todayOffset = getTodayOffset(timelineStart, cellWidth, zoom);

  // Row height
  const ROW_HEIGHT = 48;

  if (filteredTasks.length === 0) {
    return (
      <EmptyState
        icon={GanttChart}
        title="Görüntülenecek görev yok"
        description="Zaman çizelgesinde görmek için tarihi olan görevler oluşturun"
      />
    );
  }

  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className="flex flex-col h-full"
    >
      <InlineTip
        id="timeline-date-tip"
        title="Zaman Çizelgesi"
        description="Görevlerin başlangıç ve bitiş tarihlerini belirleyerek zaman çizelgesinde görüntüleyin"
        className="mx-4 mb-3"
      />

      {/* Zoom controls */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
          {scheduledTasks.length} zamanlanmış görev
        </span>
        <TimelineZoom value={zoom} onChange={setZoom} />
      </div>

      {/* Timeline area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel: task names */}
        <div
          className="shrink-0 border-r border-slate-200 dark:border-slate-700 overflow-y-auto"
          style={{ width: `${LEFT_PANEL_WIDTH}px` }}
        >
          {/* Header spacer */}
          <div className="h-[52px] border-b border-slate-200 dark:border-slate-700 flex items-center px-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Görevler
            </span>
          </div>

          {/* Task rows */}
          {scheduledTasks.map((task) => {
            const assignee = task.assigneeIds.length > 0
              ? members.find((m) => m.id === task.assigneeIds[0])
              : undefined;

            return (
              <div
                key={task.id}
                className="flex items-center gap-2 px-4 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 cursor-pointer transition-colors"
                style={{ height: `${ROW_HEIGHT}px` }}
                onClick={() => setSelectedTaskId(task.id)}
              >
                {assignee && (
                  <Avatar
                    name={assignee.name}
                    color={assignee.avatarColor}
                    size="sm"
                    className="shrink-0"
                  />
                )}
                <span className="text-sm text-slate-700 dark:text-slate-300 truncate">
                  {truncate(task.title, 28)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Right panel: timeline bars */}
        <div ref={scrollRef} className="flex-1 overflow-auto relative">
          {/* Date axis header */}
          <TimelineDateAxis
            startDate={timelineStart}
            cellCount={cellCount}
            cellWidth={cellWidth}
            zoom={zoom}
          />

          {/* Grid + bars */}
          <div className="relative" style={{ width: `${totalWidth}px` }}>
            {/* Grid lines */}
            {Array.from({ length: cellCount }).map((_, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-0 border-r border-slate-100 dark:border-slate-800"
                style={{
                  left: `${i * cellWidth}px`,
                  height: `${scheduledTasks.length * ROW_HEIGHT}px`,
                }}
              />
            ))}

            {/* Today line */}
            {todayOffset !== null && todayOffset >= 0 && todayOffset <= totalWidth && (
              <div
                className="absolute top-0 w-0.5 bg-red-500 z-10"
                style={{
                  left: `${todayOffset}px`,
                  height: `${scheduledTasks.length * ROW_HEIGHT}px`,
                }}
              />
            )}

            {/* Task bars */}
            {scheduledTasks.map((task, index) => {
              const pos = getBarPosition(task);
              if (!pos) return null;

              const assignee = task.assigneeIds.length > 0
                ? members.find((m) => m.id === task.assigneeIds[0])
                : undefined;

              return (
                <div
                  key={task.id}
                  className="relative border-b border-slate-50 dark:border-slate-800/50"
                  style={{ height: `${ROW_HEIGHT}px` }}
                >
                  <TimelineBar
                    task={task}
                    left={pos.left}
                    width={pos.width}
                    assignee={assignee}
                    onClick={() => setSelectedTaskId(task.id)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Unscheduled section */}
      <UnscheduledSection
        tasks={unscheduledTasks}
        members={members}
        onTaskClick={(taskId) => setSelectedTaskId(taskId)}
      />
    </motion.div>
  );
}
