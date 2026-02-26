'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useProjectStore } from '@/stores/project-store';
import { useBoardStore } from '@/stores/board-store';
import { useTaskStore } from '@/stores/task-store';
import { useMemberStore } from '@/stores/member-store';
import { useActivityStore } from '@/stores/activity-store';
import { useSettingsStore } from '@/stores/settings-store';
import { OnboardingModal } from '@/components/onboarding/onboarding-modal';

interface StoreProviderProps {
  children: ReactNode;
}

export function StoreProvider({ children }: StoreProviderProps) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Hydrate all persisted stores
    const stores = [
      useProjectStore,
      useBoardStore,
      useTaskStore,
      useMemberStore,
      useActivityStore,
      useSettingsStore,
    ];

    // Rehydrate each store from localStorage
    for (const store of stores) {
      store.persist.rehydrate();
    }

    // Check if stores are empty and seed data might be needed
    const hasProjects = useProjectStore.getState().projects.length > 0;

    if (!hasProjects) {
      // Load seed data dynamically
      import('@/lib/seed-data')
        .then((module) => {
          if (typeof module.initializeSeedData === 'function') {
            module.initializeSeedData();
          }
        })
        .catch(() => {
          console.log('Seed data could not be loaded');
        });
    }

    setHydrated(true);
  }, []);

  if (!hydrated) {
    return null;
  }

  return (
    <>
      {children}
      <OnboardingModal />
    </>
  );
}
