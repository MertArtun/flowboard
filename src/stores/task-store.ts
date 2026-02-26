import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Task, Subtask, Comment, Status } from '@/types';
import { createId } from '@/lib/id';
import { STORAGE_KEYS } from '@/lib/storage';
import { isOverdue } from '@/lib/date';

interface TaskState {
  tasks: Task[];

  // CRUD
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'subtasks' | 'comments' | 'attachments' | 'loggedHours' | 'completedAt'>) => Task;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;

  // Move and reorder
  moveTask: (taskId: string, targetColumnId: string, targetStatus: Status) => void;
  reorderTask: (taskId: string, targetColumnId: string, newOrder: number) => void;

  // Subtasks
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  removeSubtask: (taskId: string, subtaskId: string) => void;

  // Comments
  addComment: (taskId: string, memberId: string, content: string) => void;
  removeComment: (taskId: string, commentId: string) => void;

  // Bulk actions
  bulkUpdateStatus: (taskIds: string[], status: Status) => void;
  bulkAssign: (taskIds: string[], assigneeId: string) => void;
  bulkDelete: (taskIds: string[]) => void;

  // Selectors
  getTasksByBoardId: (boardId: string) => Task[];
  getTasksByColumnId: (columnId: string) => Task[];
  getTasksByAssignee: (assigneeId: string) => Task[];
  getOverdueTasks: () => Task[];
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],

      addTask: (taskData) => {
        const now = new Date().toISOString();
        const task: Task = {
          ...taskData,
          id: createId(),
          subtasks: [],
          comments: [],
          attachments: [],
          loggedHours: 0,
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          tasks: [...state.tasks, task],
        }));
        return task;
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? { ...t, ...updates, updatedAt: new Date().toISOString() }
              : t
          ),
        }));
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        }));
      },

      moveTask: (taskId, targetColumnId, targetStatus) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  columnId: targetColumnId,
                  status: targetStatus,
                  completedAt: targetStatus === 'done' ? new Date().toISOString() : null,
                  updatedAt: new Date().toISOString(),
                }
              : t
          ),
        }));
      },

      reorderTask: (taskId, targetColumnId, newOrder) => {
        set((state) => {
          const task = state.tasks.find((t) => t.id === taskId);
          if (!task) return state;

          const updatedTasks = state.tasks.map((t) => {
            if (t.id === taskId) {
              return {
                ...t,
                columnId: targetColumnId,
                order: newOrder,
                updatedAt: new Date().toISOString(),
              };
            }
            // Shift other tasks in the target column
            if (t.columnId === targetColumnId && t.id !== taskId && t.order >= newOrder) {
              return { ...t, order: t.order + 1 };
            }
            return t;
          });

          return { tasks: updatedTasks };
        });
      },

      addSubtask: (taskId, title) => {
        const subtask: Subtask = {
          id: createId(),
          title,
          completed: false,
        };
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: [...t.subtasks, subtask],
                  updatedAt: new Date().toISOString(),
                }
              : t
          ),
        }));
      },

      toggleSubtask: (taskId, subtaskId) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId
                      ? { ...st, completed: !st.completed }
                      : st
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : t
          ),
        }));
      },

      removeSubtask: (taskId, subtaskId) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.filter((st) => st.id !== subtaskId),
                  updatedAt: new Date().toISOString(),
                }
              : t
          ),
        }));
      },

      addComment: (taskId, memberId, content) => {
        const comment: Comment = {
          id: createId(),
          memberId,
          content,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  comments: [...t.comments, comment],
                  updatedAt: new Date().toISOString(),
                }
              : t
          ),
        }));
      },

      removeComment: (taskId, commentId) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  comments: t.comments.filter((c) => c.id !== commentId),
                  updatedAt: new Date().toISOString(),
                }
              : t
          ),
        }));
      },

      bulkUpdateStatus: (taskIds, status) => {
        const now = new Date().toISOString();
        set((state) => ({
          tasks: state.tasks.map((t) =>
            taskIds.includes(t.id)
              ? {
                  ...t,
                  status,
                  completedAt: status === 'done' ? now : null,
                  updatedAt: now,
                }
              : t
          ),
        }));
      },

      bulkAssign: (taskIds, assigneeId) => {
        const now = new Date().toISOString();
        set((state) => ({
          tasks: state.tasks.map((t) =>
            taskIds.includes(t.id)
              ? {
                  ...t,
                  assigneeIds: t.assigneeIds.includes(assigneeId)
                    ? t.assigneeIds
                    : [...t.assigneeIds, assigneeId],
                  updatedAt: now,
                }
              : t
          ),
        }));
      },

      bulkDelete: (taskIds) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => !taskIds.includes(t.id)),
        }));
      },

      getTasksByBoardId: (boardId) => {
        return get().tasks.filter((t) => t.boardId === boardId);
      },

      getTasksByColumnId: (columnId) => {
        return get()
          .tasks.filter((t) => t.columnId === columnId)
          .sort((a, b) => a.order - b.order);
      },

      getTasksByAssignee: (assigneeId) => {
        return get().tasks.filter((t) => t.assigneeIds.includes(assigneeId));
      },

      getOverdueTasks: () => {
        return get().tasks.filter(
          (t) => t.status !== 'done' && isOverdue(t.dueDate)
        );
      },
    }),
    {
      name: STORAGE_KEYS.TASKS,
      storage: createJSONStorage(() => {
        if (typeof window !== 'undefined') {
          return localStorage;
        }
        return {
          getItem: () => null,
          setItem: () => undefined,
          removeItem: () => undefined,
        };
      }),
      skipHydration: true,
    }
  )
);
