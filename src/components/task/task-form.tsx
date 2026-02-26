'use client';

import { useState, useCallback, useMemo } from 'react';
import type { Priority, Status } from '@/types';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { useTaskStore } from '@/stores/task-store';
import { useBoardStore } from '@/stores/board-store';
import { useActivityStore } from '@/stores/activity-store';
import { PrioritySelect } from './priority-select';
import { AssigneeSelect } from './assignee-select';
import { DatePickerField } from './date-picker-field';
import { STATUS_CONFIG } from '@/lib/constants';

interface TaskFormProps {
  open: boolean;
  onClose: () => void;
  boardId: string;
  projectId: string;
  /** Pre-selected column ID */
  defaultColumnId?: string;
}

export function TaskForm({
  open,
  onClose,
  boardId,
  projectId,
  defaultColumnId,
}: TaskFormProps) {
  const addTask = useTaskStore((s) => s.addTask);
  const getColumnsByBoardId = useBoardStore((s) => s.getColumnsByBoardId);
  const addActivity = useActivityStore((s) => s.addActivity);
  const columns = getColumnsByBoardId(boardId);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('none');
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState<string | null>(null);
  const [columnId, setColumnId] = useState<string>(
    defaultColumnId ?? columns[0]?.id ?? ''
  );

  const columnOptions = useMemo(
    () => columns.map((c) => ({ value: c.id, label: c.name })),
    [columns]
  );

  // Determine status from the column
  const getStatusForColumn = useCallback(
    (colId: string): Status => {
      const col = columns.find((c) => c.id === colId);
      if (!col) return 'todo';
      // Infer status from column name (supports both Turkish and English names)
      const name = col.name.toLowerCase();
      if (name.includes('backlog') || name.includes('beklemede')) return 'backlog';
      if (name.includes('progress') || name.includes('devam')) return 'in_progress';
      if (name.includes('review') || name.includes('inceleme')) return 'in_review';
      if (name.includes('done') || name.includes('complete') || name.includes('tamamlan')) return 'done';
      if (name.includes('yapılacak') || name.includes('todo')) return 'todo';
      return 'todo';
    },
    [columns]
  );

  const handleSubmit = useCallback(() => {
    if (!title.trim() || !columnId) return;

    const status = getStatusForColumn(columnId);
    const task = addTask({
      boardId,
      columnId,
      title: title.trim(),
      description,
      status,
      priority,
      order: 0,
      assigneeIds,
      labelIds: [],
      startDate: null,
      dueDate,
      estimatedHours: null,
    });

    addActivity({
      projectId,
      taskId: task.id,
      memberId: 'current-user',
      type: 'task_created',
      description: `"${task.title}" görevi oluşturuldu`,
    });

    // Reset form
    setTitle('');
    setDescription('');
    setPriority('none');
    setAssigneeIds([]);
    setDueDate(null);
    onClose();
  }, [
    title,
    columnId,
    description,
    priority,
    assigneeIds,
    dueDate,
    boardId,
    projectId,
    addTask,
    addActivity,
    getStatusForColumn,
    onClose,
  ]);

  return (
    <Modal open={open} onClose={onClose} size="lg">
      <ModalHeader onClose={onClose}>Yeni Görev</ModalHeader>
      <ModalBody className="space-y-4">
        <Input
          label="Başlık"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Görev başlığı"
          autoFocus
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />

        <Textarea
          label="Açıklama"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Görev açıklaması (isteğe bağlı)"
          autoResize
        />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Öncelik
            </label>
            <PrioritySelect value={priority} onChange={setPriority} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Sütun
            </label>
            <Select
              value={columnId}
              onChange={(v) => {
                if (v) setColumnId(v);
              }}
              options={columnOptions}
              renderOption={(option) => {
                const col = columns.find((c) => c.id === option.value);
                const status = col ? getStatusForColumn(col.id) : 'todo';
                return (
                  <span className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: STATUS_CONFIG[status].color }}
                    />
                    {option.label}
                  </span>
                );
              }}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Atananlar
          </label>
          <AssigneeSelect value={assigneeIds} onChange={setAssigneeIds} />
        </div>

        <DatePickerField
          label="Son Tarih"
          value={dueDate}
          onChange={setDueDate}
        />
      </ModalBody>
      <ModalFooter>
        <Button variant="ghost" onClick={onClose}>
          İptal
        </Button>
        <Button onClick={handleSubmit} disabled={!title.trim()}>
          Görev Oluştur
        </Button>
      </ModalFooter>
    </Modal>
  );
}
