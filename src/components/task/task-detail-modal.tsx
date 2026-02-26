'use client';

import { useState, useCallback, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatRelativeDate } from '@/lib/utils';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useTaskStore } from '@/stores/task-store';
import { useBoardStore } from '@/stores/board-store';
import { useUIStore } from '@/stores/ui-store';
import { useActivityStore } from '@/stores/activity-store';
import { PrioritySelect } from './priority-select';
import { StatusSelect } from './status-select';
import { AssigneeSelect } from './assignee-select';
import { LabelSelect } from './label-select';
import { DatePickerField } from './date-picker-field';
import { TimeLogger } from './time-logger';
import { SubtaskList } from './subtask-list';
import { CommentSection } from './comment-section';
import { ActivityLog } from './activity-log';
import type { Priority, Status, Label } from '@/types';

export function TaskDetailModal() {
  const selectedTaskId = useUIStore((s) => s.selectedTaskId);
  const setSelectedTaskId = useUIStore((s) => s.setSelectedTaskId);
  const tasks = useTaskStore((s) => s.tasks);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const addSubtask = useTaskStore((s) => s.addSubtask);
  const toggleSubtask = useTaskStore((s) => s.toggleSubtask);
  const removeSubtask = useTaskStore((s) => s.removeSubtask);
  const addComment = useTaskStore((s) => s.addComment);
  const removeComment = useTaskStore((s) => s.removeComment);
  const addActivity = useActivityStore((s) => s.addActivity);
  const boards = useBoardStore((s) => s.boards);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [editingDescription, setEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState('');

  // Local labels state (since there is no label store yet)
  const [projectLabels, setProjectLabels] = useState<Label[]>([]);

  const task = tasks.find((t) => t.id === selectedTaskId);
  const board = task ? boards.find((b) => b.id === task.boardId) : null;

  const isOpen = !!selectedTaskId && !!task;

  const handleClose = useCallback(() => {
    setSelectedTaskId(null);
    setEditingTitle(false);
    setEditingDescription(false);
  }, [setSelectedTaskId]);

  // Sync drafts when task changes
  useEffect(() => {
    if (task) {
      setTitleDraft(task.title);
      setDescriptionDraft(task.description);
    }
  }, [task]);

  const handleTitleSave = useCallback(() => {
    if (!task || !titleDraft.trim()) return;
    updateTask(task.id, { title: titleDraft.trim() });
    setEditingTitle(false);
  }, [task, titleDraft, updateTask]);

  const handleDescriptionSave = useCallback(() => {
    if (!task) return;
    updateTask(task.id, { description: descriptionDraft });
    setEditingDescription(false);
  }, [task, descriptionDraft, updateTask]);

  const handleStatusChange = useCallback(
    (status: Status) => {
      if (!task) return;
      updateTask(task.id, {
        status,
        completedAt: status === 'done' ? new Date().toISOString() : null,
      });
      if (status === 'done') {
        addActivity({
          projectId: board?.projectId ?? '',
          taskId: task.id,
          memberId: 'current-user',
          type: 'task_completed',
          description: `"${task.title}" görevi tamamlandı`,
        });
      }
    },
    [task, updateTask, addActivity, board]
  );

  const handlePriorityChange = useCallback(
    (priority: Priority) => {
      if (!task) return;
      updateTask(task.id, { priority });
    },
    [task, updateTask]
  );

  const handleDelete = useCallback(() => {
    if (!task) return;
    addActivity({
      projectId: board?.projectId ?? '',
      taskId: task.id,
      memberId: 'current-user',
      type: 'task_deleted',
      description: `"${task.title}" görevi silindi`,
    });
    deleteTask(task.id);
    setConfirmDelete(false);
    handleClose();
  }, [task, deleteTask, addActivity, board, handleClose]);

  const handleAddComment = useCallback(
    (content: string) => {
      if (!task) return;
      addComment(task.id, 'current-user', content);
      addActivity({
        projectId: board?.projectId ?? '',
        taskId: task.id,
        memberId: 'current-user',
        type: 'comment_added',
        description: `"${task.title}" görevine yorum eklendi`,
      });
    },
    [task, addComment, addActivity, board]
  );

  const handleCreateLabel = useCallback((label: Label) => {
    setProjectLabels((prev) => [...prev, label]);
  }, []);

  if (!task) return null;

  return (
    <>
      <Modal
        open={isOpen}
        onClose={handleClose}
        size="full"
        className="max-w-4xl max-h-[85vh] max-md:max-w-none max-md:max-h-none max-md:h-full overflow-hidden flex flex-col"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
            {board && (
              <span>{board.name}</span>
            )}
          </div>
          <button
            onClick={handleClose}
            className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content: responsive two-column layout (stacked on mobile) */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* Left column - 65% */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 space-y-6 min-w-0">
            {/* Title */}
            {editingTitle ? (
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={handleTitleSave}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleTitleSave();
                  if (e.key === 'Escape') {
                    setTitleDraft(task.title);
                    setEditingTitle(false);
                  }
                }}
                autoFocus
                className="w-full text-xl font-semibold text-slate-900 dark:text-slate-100 bg-transparent border-b-2 border-indigo-500 focus:outline-none pb-1"
              />
            ) : (
              <h2
                className="text-xl font-semibold text-slate-900 dark:text-slate-100 cursor-pointer hover:text-indigo-500 transition-colors"
                onClick={() => setEditingTitle(true)}
              >
                {task.title}
              </h2>
            )}

            {/* Description */}
            {editingDescription ? (
              <div className="space-y-2">
                <textarea
                  value={descriptionDraft}
                  onChange={(e) => setDescriptionDraft(e.target.value)}
                  placeholder="Açıklama ekleyin..."
                  autoFocus
                  className="w-full min-h-[100px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleDescriptionSave}>
                    Kaydet
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setDescriptionDraft(task.description);
                      setEditingDescription(false);
                    }}
                  >
                    İptal
                  </Button>
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  'text-sm rounded-md p-3 cursor-pointer transition-colors',
                  task.description
                    ? 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    : 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700'
                )}
                onClick={() => setEditingDescription(true)}
              >
                {task.description || 'Açıklama eklemek için tıklayın...'}
              </div>
            )}

            {/* Subtasks */}
            <SubtaskList
              subtasks={task.subtasks}
              onAdd={(title) => addSubtask(task.id, title)}
              onToggle={(subtaskId) => toggleSubtask(task.id, subtaskId)}
              onRemove={(subtaskId) => removeSubtask(task.id, subtaskId)}
            />

            {/* Comments */}
            <CommentSection
              comments={task.comments}
              currentMemberId="current-user"
              onAdd={handleAddComment}
              onRemove={(commentId) => removeComment(task.id, commentId)}
            />

            {/* Activity Log */}
            <ActivityLog taskId={task.id} />
          </div>

          {/* Right column - 35% */}
          <div
            className="border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-700 overflow-y-auto px-5 py-5 space-y-5 shrink-0 w-full md:w-[35%] md:max-w-[35%]"
          >
            {/* Status */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Durum
              </label>
              <StatusSelect value={task.status} onChange={handleStatusChange} />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Öncelik
              </label>
              <PrioritySelect value={task.priority} onChange={handlePriorityChange} />
            </div>

            {/* Assignees */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Atananlar
              </label>
              <AssigneeSelect
                value={task.assigneeIds}
                onChange={(ids) => updateTask(task.id, { assigneeIds: ids })}
              />
            </div>

            {/* Labels */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Etiketler
              </label>
              <LabelSelect
                labels={projectLabels}
                value={task.labelIds}
                onChange={(ids) => updateTask(task.id, { labelIds: ids })}
                onCreateLabel={handleCreateLabel}
              />
            </div>

            {/* Due Date */}
            <DatePickerField
              label="Son Tarih"
              value={task.dueDate}
              onChange={(date) => updateTask(task.id, { dueDate: date })}
            />

            {/* Start Date */}
            <DatePickerField
              label="Başlangıç Tarihi"
              value={task.startDate}
              onChange={(date) => updateTask(task.id, { startDate: date })}
            />

            {/* Time tracking */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                Süre Takibi
              </label>
              <TimeLogger
                estimatedHours={task.estimatedHours}
                loggedHours={task.loggedHours}
                onLogTime={(hours) =>
                  updateTask(task.id, { loggedHours: task.loggedHours + hours })
                }
                onEstimateChange={(hours) =>
                  updateTask(task.id, { estimatedHours: hours })
                }
              />
            </div>

            {/* Metadata */}
            <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 dark:text-slate-500">Oluşturuldu</span>
                <span className="text-slate-600 dark:text-slate-400">
                  {formatRelativeDate(task.createdAt)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 dark:text-slate-500">Güncellendi</span>
                <span className="text-slate-600 dark:text-slate-400">
                  {formatRelativeDate(task.updatedAt)}
                </span>
              </div>
            </div>

            {/* Delete button */}
            <Button
              variant="ghost"
              size="sm"
              fullWidth
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setConfirmDelete(true)}
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              Görevi Sil
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Görevi Sil"
        message={`"${task.title}" görevini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`}
        confirmLabel="Sil"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
        danger
      />
    </>
  );
}
