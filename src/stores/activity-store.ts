import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Activity, ActivityType } from '@/types';
import { createId } from '@/lib/id';
import { STORAGE_KEYS } from '@/lib/storage';

const MAX_ACTIVITIES = 500;

interface ActivityState {
  activities: Activity[];

  // Actions
  addActivity: (activity: Omit<Activity, 'id' | 'createdAt'>) => void;

  // Selectors
  getActivitiesByProject: (projectId: string) => Activity[];
  getRecentActivities: (limit?: number) => Activity[];
}

export const useActivityStore = create<ActivityState>()(
  persist(
    (set, get) => ({
      activities: [],

      addActivity: (activityData) => {
        const activity: Activity = {
          ...activityData,
          id: createId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => {
          const updated = [activity, ...state.activities];
          // Auto-trim to MAX_ACTIVITIES
          return {
            activities: updated.length > MAX_ACTIVITIES
              ? updated.slice(0, MAX_ACTIVITIES)
              : updated,
          };
        });
      },

      getActivitiesByProject: (projectId) => {
        return get().activities.filter((a) => a.projectId === projectId);
      },

      getRecentActivities: (limit = 20) => {
        return get().activities.slice(0, limit);
      },
    }),
    {
      name: STORAGE_KEYS.ACTIVITIES,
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

// Re-export ActivityType for convenience
export type { ActivityType };
