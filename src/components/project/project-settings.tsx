'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ColorPicker } from '@/components/ui/color-picker';
import { useProjectStore } from '@/stores/project-store';
import { useToast } from '@/components/ui/toast-provider';
import type { Project } from '@/types';

const PROJECT_ICONS = [
  '📋', '🚀', '💡', '🎯', '🏗️', '🎨', '📊', '🔧',
  '📱', '🌐', '🛒', '📝', '🎮', '🎵', '📸', '🏠',
];

interface ProjectSettingsProps {
  project: Project;
}

export function ProjectSettings({ project }: ProjectSettingsProps) {
  const { updateProject } = useProjectStore();
  const { toast } = useToast();

  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);
  const [color, setColor] = useState(project.color);
  const [icon, setIcon] = useState(project.icon);

  useEffect(() => {
    setName(project.name);
    setDescription(project.description);
    setColor(project.color);
    setIcon(project.icon);
  }, [project]);

  const handleSave = () => {
    if (!name.trim()) return;
    updateProject(project.id, {
      name: name.trim(),
      description: description.trim(),
      color,
      icon,
    });
    toast({
      type: 'success',
      title: 'Proje güncellendi',
      description: 'Proje ayarları kaydedildi.',
    });
  };

  return (
    <div className="space-y-6 max-w-lg">
      <Input
        label="Proje Adı"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Textarea
        label="Açıklama"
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
      <Button onClick={handleSave} disabled={!name.trim()}>
        Değişiklikleri Kaydet
      </Button>
    </div>
  );
}
