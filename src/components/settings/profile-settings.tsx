'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ColorPicker } from '@/components/ui/color-picker';
import { useSettingsStore } from '@/stores/settings-store';
import { useToast } from '@/components/ui/toast-provider';

export function ProfileSettings() {
  const { settings, updateSettings } = useSettingsStore();
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState(settings.displayName);
  const [email, setEmail] = useState(settings.email);
  const [avatarColor, setAvatarColor] = useState(settings.avatarColor);

  useEffect(() => {
    setDisplayName(settings.displayName);
    setEmail(settings.email);
    setAvatarColor(settings.avatarColor);
  }, [settings]);

  const handleSave = () => {
    updateSettings({
      displayName: displayName.trim() || 'User',
      email: email.trim(),
      avatarColor,
    });
    toast({
      type: 'success',
      title: 'Profil güncellendi',
      description: 'Profil ayarlarınız kaydedildi.',
    });
  };

  return (
    <div className="space-y-6 max-w-lg">
      <Input
        label="Görünen Ad"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        placeholder="Adınızı girin"
      />
      <Input
        label="E-posta"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="E-posta adresinizi girin"
        type="email"
      />
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Avatar Rengi
        </label>
        <ColorPicker value={avatarColor} onChange={setAvatarColor} />
      </div>
      <Button onClick={handleSave}>Değişiklikleri Kaydet</Button>
    </div>
  );
}
