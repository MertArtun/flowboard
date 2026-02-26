'use client';

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui-store';
import { Sidebar } from './sidebar';
import { BottomNav } from '@/components/mobile/bottom-nav';
import { FabButton } from '@/components/mobile/fab-button';
import { NewProjectModal } from '@/components/project/new-project-modal';

interface PageWrapperProps {
  children: ReactNode;
  className?: string;
}

export function PageWrapper({ children, className }: PageWrapperProps) {
  const { sidebarCollapsed, activeModal, setActiveModal } = useUIStore();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900">
      {/* Sidebar - hidden on mobile */}
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <main
        className={cn(
          'flex-1 overflow-y-auto pb-16 md:pb-0 transition-[margin-left] duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]',
          'ml-0',
          sidebarCollapsed ? 'md:ml-16' : 'md:ml-64',
          className
        )}
      >
        {children}
      </main>
      {/* Mobile only */}
      <BottomNav />
      <FabButton />

      {/* Global modals triggered via activeModal state */}
      <NewProjectModal
        open={activeModal === 'new-project'}
        onClose={() => setActiveModal(null)}
      />
    </div>
  );
}
