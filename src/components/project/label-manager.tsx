'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ColorPicker } from '@/components/ui/color-picker';
import { useToast } from '@/components/ui/toast-provider';
import { createId } from '@/lib/id';
import type { Label } from '@/types';

interface LabelManagerProps {
  projectId: string;
  labels: Label[];
  onAdd: (label: Label) => void;
  onUpdate: (id: string, updates: Partial<Label>) => void;
  onDelete: (id: string) => void;
}

export function LabelManager({
  projectId,
  labels,
  onAdd,
  onUpdate,
  onDelete,
}: LabelManagerProps) {
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#6366F1');
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');

  const handleAdd = () => {
    if (!newName.trim()) return;
    const label: Label = {
      id: createId(),
      projectId,
      name: newName.trim(),
      color: newColor,
    };
    onAdd(label);
    setNewName('');
    setNewColor('#6366F1');
    setShowAddForm(false);
    toast({ type: 'success', title: 'Etiket oluşturuldu' });
  };

  const handleStartEdit = (label: Label) => {
    setEditingId(label.id);
    setEditName(label.name);
    setEditColor(label.color);
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) return;
    onUpdate(id, { name: editName.trim(), color: editColor });
    setEditingId(null);
    toast({ type: 'success', title: 'Etiket güncellendi' });
  };

  const handleDelete = (id: string) => {
    onDelete(id);
    toast({ type: 'success', title: 'Etiket silindi' });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {labels.map((label) =>
          editingId === label.id ? (
            <div
              key={label.id}
              className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 p-3"
            >
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                inputSize="sm"
                className="w-32"
              />
              <ColorPicker value={editColor} onChange={setEditColor} />
              <button
                onClick={() => handleSaveEdit(label.id)}
                className="p-1 text-emerald-500 hover:text-emerald-600"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={() => setEditingId(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div
              key={label.id}
              className="flex items-center gap-2 group"
            >
              <Badge variant="label" color={label.color}>
                {label.name}
              </Badge>
              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleStartEdit(label)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  onClick={() => handleDelete(label.id)}
                  className="p-1 text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          )
        )}
      </div>

      {labels.length === 0 && !showAddForm && (
        <p className="text-sm text-slate-400 dark:text-slate-500">
          Henüz etiket yok. Görevlerinizi düzenlemek için bir tane oluşturun.
        </p>
      )}

      {showAddForm ? (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-3">
          <Input
            label="Etiket Adı"
            placeholder="örn. Hata, Özellik, İyileştirme"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Renk
            </label>
            <ColorPicker value={newColor} onChange={setNewColor} />
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleAdd} disabled={!newName.trim()}>
              Etiket Oluştur
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowAddForm(false)}>
              İptal
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setShowAddForm(true)}
        >
          Yeni Etiket
        </Button>
      )}
    </div>
  );
}
