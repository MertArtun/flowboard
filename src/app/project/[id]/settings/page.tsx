'use client';

import { useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Settings, Users, Tags, Columns3 } from 'lucide-react';
import { PageWrapper } from '@/components/layout/page-wrapper';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { Tabs, TabPanel } from '@/components/ui/tabs';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { ProjectSettings } from '@/components/project/project-settings';
import { MemberManager } from '@/components/project/member-manager';
import { LabelManager } from '@/components/project/label-manager';
import { BoardManager } from '@/components/project/board-manager';
import { useProjectStore } from '@/stores/project-store';
import type { Label } from '@/types';

// Simple in-memory label store for the project
// In a real app, this would be in a separate Zustand store or part of the project store
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/lib/storage';

interface LabelState {
  labels: Label[];
  addLabel: (label: Label) => void;
  updateLabel: (id: string, updates: Partial<Label>) => void;
  deleteLabel: (id: string) => void;
  getLabelsByProject: (projectId: string) => Label[];
}

const useLabelStore = create<LabelState>()(
  persist(
    (set, get) => ({
      labels: [],
      addLabel: (label) => {
        set((state) => ({ labels: [...state.labels, label] }));
      },
      updateLabel: (id, updates) => {
        set((state) => ({
          labels: state.labels.map((l) =>
            l.id === id ? { ...l, ...updates } : l
          ),
        }));
      },
      deleteLabel: (id) => {
        set((state) => ({
          labels: state.labels.filter((l) => l.id !== id),
        }));
      },
      getLabelsByProject: (projectId) => {
        return get().labels.filter((l) => l.projectId === projectId);
      },
    }),
    {
      name: STORAGE_KEYS.LABELS,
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
      skipHydration: false,
    }
  )
);

const SETTINGS_TABS = [
  { id: 'general', label: 'Genel', icon: <Settings className="h-4 w-4" /> },
  { id: 'members', label: 'Üyeler', icon: <Users className="h-4 w-4" /> },
  { id: 'labels', label: 'Etiketler', icon: <Tags className="h-4 w-4" /> },
  { id: 'boards', label: 'Panolar', icon: <Columns3 className="h-4 w-4" /> },
];

export default function ProjectSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const [activeTab, setActiveTab] = useState('general');

  const { getProjectById } = useProjectStore();
  const { addLabel, updateLabel, deleteLabel, getLabelsByProject } =
    useLabelStore();

  const project = getProjectById(projectId);
  const projectLabels = getLabelsByProject(projectId);

  const handleAddLabel = useCallback(
    (label: Label) => addLabel(label),
    [addLabel]
  );

  const handleUpdateLabel = useCallback(
    (id: string, updates: Partial<Label>) => updateLabel(id, updates),
    [updateLabel]
  );

  const handleDeleteLabel = useCallback(
    (id: string) => deleteLabel(id),
    [deleteLabel]
  );

  if (!project) {
    return (
      <PageWrapper>
        <div className="p-6 lg:p-8">
          <EmptyState
            icon={Settings}
            title="Proje bulunamadı"
            description="Bu proje mevcut değil veya silinmiş."
            action={
              <Button onClick={() => router.push('/')}>Gösterge Paneline Dön</Button>
            }
          />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="p-6 lg:p-8 max-w-4xl mx-auto">
        <Breadcrumb
          items={[
            { label: 'FlowBoard', href: '/' },
            { label: project.name, href: `/project/${project.id}` },
            { label: 'Ayarlar' },
          ]}
          className="mb-4"
        />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-6">
          Proje Ayarları
        </h1>
        <Tabs
          tabs={SETTINGS_TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
        >
          <TabPanel tabId="general" activeTab={activeTab}>
            <ProjectSettings project={project} />
          </TabPanel>
          <TabPanel tabId="members" activeTab={activeTab}>
            <MemberManager />
          </TabPanel>
          <TabPanel tabId="labels" activeTab={activeTab}>
            <LabelManager
              projectId={projectId}
              labels={projectLabels}
              onAdd={handleAddLabel}
              onUpdate={handleUpdateLabel}
              onDelete={handleDeleteLabel}
            />
          </TabPanel>
          <TabPanel tabId="boards" activeTab={activeTab}>
            <BoardManager projectId={projectId} />
          </TabPanel>
        </Tabs>
      </div>
    </PageWrapper>
  );
}
