'use client';

import { useCallback, useRef, useState } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { staggerContainer, dragFeedback } from '@/lib/animations';
import { useBoardStore } from '@/stores/board-store';
import { useTaskStore } from '@/stores/task-store';
import { useActivityStore } from '@/stores/activity-store';
import { ColumnHeader } from './column-header';
import { TaskCard } from './task-card';
import { AddTaskInline } from './add-task-inline';
import type { Column, Task, Label, Status } from '@/types';

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  labels: Label[];
  projectId: string;
  index: number;
}

export function KanbanColumn({
  column,
  tasks,
  labels,
  projectId,
  index,
}: KanbanColumnProps) {
  const updateColumn = useBoardStore((s) => s.updateColumn);
  const removeColumn = useBoardStore((s) => s.removeColumn);
  const addTask = useTaskStore((s) => s.addTask);
  const deleteTasksBulk = useTaskStore((s) => s.bulkDelete);
  const addActivity = useActivityStore((s) => s.addActivity);

  const [addTaskExpanded, setAddTaskExpanded] = useState(false);

  // Infer status from column name (supports Turkish and English names)
  const getStatusForColumn = useCallback((): Status => {
    const name = column.name.toLowerCase();
    // Turkish column names
    if (name.includes('beklemede')) return 'backlog';
    if (name.includes('yapılacak') || name.includes('yapilacak')) return 'todo';
    if (name.includes('devam')) return 'in_progress';
    if (name.includes('inceleme') || name.includes('İnceleme'.toLowerCase())) return 'in_review';
    if (name.includes('tamamlan')) return 'done';
    // English fallback
    if (name.includes('backlog')) return 'backlog';
    if (name.includes('progress')) return 'in_progress';
    if (name.includes('review')) return 'in_review';
    if (name.includes('done') || name.includes('complete')) return 'done';
    return 'todo';
  }, [column.name]);

  const handleAddTask = useCallback(
    (title: string) => {
      const status = getStatusForColumn();
      const task = addTask({
        boardId: column.boardId,
        columnId: column.id,
        title,
        description: '',
        status,
        priority: 'none',
        order: tasks.length,
        assigneeIds: [],
        labelIds: [],
        startDate: null,
        dueDate: null,
        estimatedHours: null,
      });

      addActivity({
        projectId,
        taskId: task.id,
        memberId: 'current-user',
        type: 'task_created',
        description: `"${title}" görevi oluşturuldu`,
      });
    },
    [column.boardId, column.id, tasks.length, projectId, addTask, addActivity, getStatusForColumn]
  );

  const handleRename = useCallback(
    (name: string) => {
      updateColumn(column.id, { name });
    },
    [column.id, updateColumn]
  );

  const handleSetColor = useCallback(
    (color: string) => {
      updateColumn(column.id, { color });
    },
    [column.id, updateColumn]
  );

  const handleSetWipLimit = useCallback(
    (limit: number | null) => {
      updateColumn(column.id, { wipLimit: limit });
    },
    [column.id, updateColumn]
  );

  const handleDelete = useCallback(() => {
    // Delete all tasks in this column
    const taskIds = tasks.map((t) => t.id);
    if (taskIds.length > 0) {
      deleteTasksBulk(taskIds);
    }
    removeColumn(column.id);
  }, [column.id, tasks, removeColumn, deleteTasksBulk]);

  return (
    <Draggable draggableId={`column-${column.id}`} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className="flex-shrink-0 w-[85vw] md:w-[300px]"
        >
          <div className="flex flex-col h-full rounded-lg bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            {/* Column Header - drag handle */}
            <div {...provided.dragHandleProps}>
              <ColumnHeader
                column={column}
                taskCount={tasks.length}
                onRename={handleRename}
                onSetColor={handleSetColor}
                onSetWipLimit={handleSetWipLimit}
                onDelete={handleDelete}
                onAddTask={() => setAddTaskExpanded(true)}
              />
            </div>

            {/* Droppable task area */}
            <Droppable droppableId={column.id} type="task">
              {(droppableProvided, snapshot) => (
                <div
                  ref={droppableProvided.innerRef}
                  {...droppableProvided.droppableProps}
                  className={cn(
                    'flex-1 overflow-y-auto px-2 py-2 space-y-2 min-h-[80px] transition-colors',
                    snapshot.isDraggingOver && 'bg-indigo-50/50 dark:bg-indigo-900/10'
                  )}
                >
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="space-y-2"
                  >
                    {tasks.map((task, taskIndex) => (
                      <Draggable
                        key={task.id}
                        draggableId={task.id}
                        index={taskIndex}
                      >
                        {(dragProvided, dragSnapshot) => (
                          <div
                            ref={dragProvided.innerRef}
                            {...dragProvided.draggableProps}
                            {...dragProvided.dragHandleProps}
                            style={dragProvided.draggableProps.style}
                          >
                            <motion.div
                              variants={dragFeedback}
                              animate={dragSnapshot.isDragging ? 'dragging' : 'rest'}
                            >
                              <TaskCard
                                task={task}
                                labels={labels}
                                projectId={projectId}
                              />
                            </motion.div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                  </motion.div>
                  {droppableProvided.placeholder}
                </div>
              )}
            </Droppable>

            {/* Add task inline */}
            <AddTaskInline onAdd={handleAddTask} />
          </div>
        </div>
      )}
    </Draggable>
  );
}
