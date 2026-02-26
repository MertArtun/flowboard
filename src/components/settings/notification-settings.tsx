'use client';

import { Toggle } from '@/components/ui/toggle';
import { useSettingsStore } from '@/stores/settings-store';

export function NotificationSettings() {
  const { settings, updateSettings } = useSettingsStore();

  const handleToggle = (
    key: keyof typeof settings.notifications,
    checked: boolean
  ) => {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: checked,
      },
    });
  };

  return (
    <div className="space-y-6 max-w-lg">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Hangi bildirimleri almak istediğinizi yapılandırın.
      </p>
      <div className="space-y-4">
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Görev Atama
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Size yeni bir görev atandığında bildirim alın
            </p>
          </div>
          <Toggle
            checked={settings.notifications.taskAssigned}
            onChange={(checked) => handleToggle('taskAssigned', checked)}
          />
        </div>
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Yorum
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Görevlerinize yorum yapıldığında bildirim alın
            </p>
          </div>
          <Toggle
            checked={settings.notifications.taskCommented}
            onChange={(checked) => handleToggle('taskCommented', checked)}
          />
        </div>
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Son Tarih Yaklaşıyor
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Görev son tarihi yaklaştığında hatırlatma alın
            </p>
          </div>
          <Toggle
            checked={settings.notifications.dueDateApproaching}
            onChange={(checked) => handleToggle('dueDateApproaching', checked)}
          />
        </div>
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Günlük Özet
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Her gün proje aktivite özetinizi alın
            </p>
          </div>
          <Toggle
            checked={settings.notifications.dailySummary}
            onChange={(checked) => handleToggle('dailySummary', checked)}
          />
        </div>
      </div>
    </div>
  );
}
