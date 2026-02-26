import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { UserSettings } from '@/types';
import { STORAGE_KEYS } from '@/lib/storage';

const DEFAULT_SETTINGS: UserSettings = {
  displayName: 'User',
  email: 'user@flowboard.app',
  avatarColor: '#6366F1',
  theme: 'system',
  sidebarCollapsed: false,
  defaultView: 'kanban',
  compactMode: false,
  notifications: {
    taskAssigned: true,
    taskCommented: true,
    dueDateApproaching: true,
    dailySummary: false,
  },
};

interface SettingsState {
  settings: UserSettings;

  // Actions
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,

      updateSettings: (updates) => {
        set((state) => ({
          settings: {
            ...state.settings,
            ...updates,
            notifications: {
              ...state.settings.notifications,
              ...(updates.notifications ?? {}),
            },
          },
        }));
      },

      resetSettings: () => {
        set({ settings: DEFAULT_SETTINGS });
      },
    }),
    {
      name: STORAGE_KEYS.SETTINGS,
      storage: createJSONStorage(() => {
        if (typeof window !== 'undefined') {
          return localStorage;
        }
        return {
          getItem: () => null,
          setItem: () => undefined,
          removeItem: () => undefined,
        };
      }),
      skipHydration: true,
    }
  )
);

export { DEFAULT_SETTINGS };
