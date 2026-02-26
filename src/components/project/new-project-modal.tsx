'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ColorPicker } from '@/components/ui/color-picker';
import { useProjectStore } from '@/stores/project-store';
import { useBoardStore } from '@/stores/board-store';
import { DEFAULT_COLUMNS } from '@/lib/constants';

const PROJECT_ICONS = [
  '📋', '🚀', '💡', '🎯', '🏗️', '🎨', '📊', '🔧',
  '📱', '🌐', '🛒', '📝', '🎮', '🎵', '📸', '🏠',
];

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export function NewProjectModal({ open, onClose }: NewProjectModalProps) {
  const router = useRouter();
  const { addProject } = useProjectStore();
  const { addBoard, addColumn } = useBoardStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#6366F1');
  const [icon, setIcon] = useState('📋');

  const handleCreate = () => {
    if (!name.trim()) return;

    // Create the project
    const project = addProject({
      name: name.trim(),
      description: description.trim(),
      icon,
      color,
      status: 'active',
      isFavorite: false,
    });

    // Create a default board
    const board = addBoard({
      projectId: project.id,
      name: 'Ana Pano',
      view: 'kanban',
    });

    // Create 5 default columns
    DEFAULT_COLUMNS.forEach((col, index) => {
      addColumn({
        boardId: board.id,
        name: col.name,
        color: col.color,
        order: index,
        wipLimit: null,
      });
    });

    // Reset form
    setName('');
    setDescription('');
    setColor('#6366F1');
    setIcon('📋');
    onClose();

    // Navigate to the new project
    router.push(`/project/${project.id}`);
  };

  const handleClose = () => {
    setName('');
    setDescription('');
    setColor('#6366F1');
    setIcon('📋');
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} size="lg">
      <ModalHeader onClose={handleClose}>Yeni Proje Oluştur</ModalHeader>
      <ModalBody className="space-y-4">
        <Input
          label="Proje Adı"
          placeholder="Proje adını girin..."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Textarea
          label="Açıklama"
          placeholder="Bu proje ne hakkında?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          showCount
        />
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Simge
          </label>
          <div className="grid grid-cols-8 gap-2">
            {PROJECT_ICONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setIcon(emoji)}
                className={`flex h-10 w-10 items-center justify-center rounded-lg text-xl transition-all ${
                  icon === emoji
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 ring-2 ring-indigo-500'
                    : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Renk
          </label>
          <ColorPicker value={color} onChange={setColor} />
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="ghost" onClick={handleClose}>
          İptal
        </Button>
        <Button onClick={handleCreate} disabled={!name.trim()}>
          Proje Oluştur
        </Button>
      </ModalFooter>
    </Modal>
  );
}
