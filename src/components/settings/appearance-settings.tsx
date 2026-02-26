'use client';

import { Sun, Moon, Monitor } from 'lucide-react';
import { Toggle } from '@/components/ui/toggle';
import { Select } from '@/components/ui/select';
import { useSettingsStore } from '@/stores/settings-store';
import { cn } from '@/lib/utils';
import { STORAGE_KEYS } from '@/lib/storage';
import type { ViewType } from '@/types';

const VIEW_OPTIONS = [
  { value: 'kanban', label: 'Kanban' },
  { value: 'list', label: 'Liste' },
  { value: 'timeline', label: 'Zaman Çizelgesi' },
  { value: 'calendar', label: 'Takvim' },
];

const themeOptions = [
  { value: 'light' as const, label: 'Aydınlık', icon: Sun },
  { value: 'dark' as const, label: 'Karanlık', icon: Moon },
  { value: 'system' as const, label: 'Sistem', icon: Monitor },
];

export function AppearanceSettings() {
  const { settings, updateSettings } = useSettingsStore();

  return (
    <div className="space-y-8 max-w-lg">
      {/* Theme selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Tema
        </label>
        <div className="flex gap-2">
          {themeOptions.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => updateSettings({ theme: value })}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-all',
                settings.theme === value
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Sidebar default */}
      <div>
        <Toggle
          label="Kenar çubuğu varsayılan olarak daraltılsın"
          checked={settings.sidebarCollapsed}
          onChange={(checked) => updateSettings({ sidebarCollapsed: checked })}
        />
      </div>

      {/* Default view */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Varsayılan Pano Görünümü
        </label>
        <Select
          options={VIEW_OPTIONS}
          value={settings.defaultView}
          onChange={(val) => {
            if (val) updateSettings({ defaultView: val as ViewType });
          }}
        />
      </div>

      {/* Compact mode */}
      <div>
        <Toggle
          label="Kompakt mod"
          checked={settings.compactMode}
          onChange={(checked) => updateSettings({ compactMode: checked })}
        />
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 ml-12">
          Daha sıkı aralık ve küçük yazı tipi
        </p>
      </div>

      {/* Restart onboarding tour */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Turu Tekrar Başlat
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Uygulamayı tanıma turunu baştan başlatın
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem(STORAGE_KEYS.ONBOARDING);
              window.location.reload();
            }}
            className="px-3 py-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-md transition-colors"
          >
            Başlat
          </button>
        </div>
      </div>
    </div>
  );
}
