'use client';

import { useState } from 'react';
import { Plus, Trash2, Columns3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useBoardStore } from '@/stores/board-store';
import { useTaskStore } from '@/stores/task-store';
import { useToast } from '@/components/ui/toast-provider';
import { DEFAULT_COLUMNS } from '@/lib/constants';
import type { Board } from '@/types';

interface BoardManagerProps {
  projectId: string;
}

export function BoardManager({ projectId }: BoardManagerProps) {
  const { boards, addBoard, updateBoard, deleteBoard, addColumn } = useBoardStore();
  const { tasks } = useTaskStore();
  const { toast } = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [deletingBoard, setDeletingBoard] = useState<Board | null>(null);

  const projectBoards = boards.filter((b) => b.projectId === projectId);

  const getTaskCount = (boardId: string) => {
    return tasks.filter((t) => t.boardId === boardId).length;
  };

  const handleCreateBoard = () => {
    const board = addBoard({
      projectId,
      name: 'Yeni Pano',
      view: 'kanban',
    });
    DEFAULT_COLUMNS.forEach((col, index) => {
      addColumn({
        boardId: board.id,
        name: col.name,
        color: col.color,
        order: index,
        wipLimit: null,
      });
    });
    toast({ type: 'success', title: 'Pano oluşturuldu' });
  };

  const handleStartEdit = (board: Board) => {
    setEditingId(board.id);
    setEditName(board.name);
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) return;
    updateBoard(id, { name: editName.trim() });
    setEditingId(null);
    toast({ type: 'success', title: 'Pano yeniden adlandırıldı' });
  };

  const handleDeleteBoard = () => {
    if (!deletingBoard) return;
    deleteBoard(deletingBoard.id);
    setDeletingBoard(null);
    toast({ type: 'success', title: 'Pano silindi' });
  };

  return (
    <div className="space-y-4">
      {projectBoards.map((board) => (
        <Card key={board.id} padding="md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Columns3 className="h-4 w-4 shrink-0 text-slate-400" />
              {editingId === board.id ? (
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  inputSize="sm"
                  className="max-w-xs"
                  onBlur={() => handleSaveEdit(board.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit(board.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  autoFocus
                />
              ) : (
                <button
                  onClick={() => handleStartEdit(board)}
                  className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-500 transition-colors text-left truncate"
                >
                  {board.name}
                </button>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {getTaskCount(board.id)} görev
              </span>
              <button
                onClick={() => setDeletingBoard(board)}
                className="p-1 text-slate-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Card>
      ))}

      {projectBoards.length === 0 && (
        <p className="text-sm text-slate-400 dark:text-slate-500">
          Henüz pano yok. Görevleri yönetmeye başlamak için bir tane oluşturun.
        </p>
      )}

      <Button
        variant="outline"
        size="sm"
        leftIcon={<Plus className="h-4 w-4" />}
        onClick={handleCreateBoard}
      >
        Pano Oluştur
      </Button>

      <ConfirmDialog
        open={!!deletingBoard}
        title="Panoyu Sil"
        message={`"${deletingBoard?.name}" panosunu silmek istediğinize emin misiniz? Bu panodaki tüm görevler de silinecek. Bu işlem geri alınamaz.`}
        confirmLabel="Sil"
        danger
        onConfirm={handleDeleteBoard}
        onCancel={() => setDeletingBoard(null)}
      />
    </div>
  );
}
