'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, UserPlus, ArrowRightCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useTaskStore } from '@/stores/task-store';
import { useMemberStore } from '@/stores/member-store';
import { STATUS_CONFIG } from '@/lib/constants';
import { slideInFromBottom } from '@/lib/animations';
import type { Status } from '@/types';

interface BulkActionsProps {
  selectedIds: string[];
  onClearSelection: () => void;
}

export function BulkActions({ selectedIds, onClearSelection }: BulkActionsProps) {
  const bulkUpdateStatus = useTaskStore((s) => s.bulkUpdateStatus);
  const bulkAssign = useTaskStore((s) => s.bulkAssign);
  const bulkDelete = useTaskStore((s) => s.bulkDelete);
  const members = useMemberStore((s) => s.members);

  const [confirmDelete, setConfirmDelete] = useState(false);

  const statusOptions = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
    value,
    label: config.label,
  }));

  const memberOptions = members.map((m) => ({
    value: m.id,
    label: m.name,
  }));

  const handleStatusChange = useCallback(
    (value: string | null) => {
      if (value) {
        bulkUpdateStatus(selectedIds, value as Status);
        onClearSelection();
      }
    },
    [selectedIds, bulkUpdateStatus, onClearSelection]
  );

  const handleAssign = useCallback(
    (value: string | null) => {
      if (value) {
        bulkAssign(selectedIds, value);
        onClearSelection();
      }
    },
    [selectedIds, bulkAssign, onClearSelection]
  );

  const handleDelete = useCallback(() => {
    bulkDelete(selectedIds);
    setConfirmDelete(false);
    onClearSelection();
  }, [selectedIds, bulkDelete, onClearSelection]);

  const visible = selectedIds.length > 0;

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.div
            variants={slideInFromBottom}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="sticky bottom-4 mx-auto flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3 shadow-lg z-20 max-w-2xl"
          >
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              {selectedIds.length} seçili
            </span>

            <button
              onClick={onClearSelection}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              aria-label="Seçimi temizle"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-700" />

            {/* Change Status */}
            <div className="w-40">
              <Select
                value={null}
                onChange={handleStatusChange}
                options={statusOptions}
                placeholder="Durum değiştir"
              />
            </div>

            {/* Assign To */}
            {memberOptions.length > 0 && (
              <div className="w-40">
                <Select
                  value={null}
                  onChange={handleAssign}
                  options={memberOptions}
                  placeholder="Kişiye ata"
                />
              </div>
            )}

            {/* Delete */}
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => setConfirmDelete(true)}
            >
              Sil
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={confirmDelete}
        title="Görevleri Sil"
        message={`${selectedIds.length} görevi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`}
        confirmLabel="Sil"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
        danger
      />
    </>
  );
}
