'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useProjectStore } from '@/stores/project-store';
import { ProjectCard } from '@/components/project/project-card';
import { NewProjectModal } from '@/components/project/new-project-modal';
import { EmptyState } from '@/components/ui/empty-state';
import { EmptyProjectsIllustration } from '@/components/illustrations/empty-projects';
import { staggerContainer, staggerItem } from '@/lib/animations';
import { FolderOpen } from 'lucide-react';

export function ProjectsOverview() {
  const { projects } = useProjectStore();
  const [showNewProject, setShowNewProject] = useState(false);

  const activeProjects = projects.filter((p) => p.status === 'active');

  if (activeProjects.length === 0) {
    return (
      <>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Projeler
          </h2>
        </div>
        <EmptyState
          icon={FolderOpen}
          illustration={<EmptyProjectsIllustration className="w-full h-full" />}
          title="Henüz proje yok"
          description="Yeni bir proje oluşturarak görevlerinizi organize etmeye başlayın"
          action={
            <button
              onClick={() => setShowNewProject(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Yeni Proje
            </button>
          }
        />
        <NewProjectModal
          open={showNewProject}
          onClose={() => setShowNewProject(false)}
        />
      </>
    );
  }

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Projeler
        </h2>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          {activeProjects.length} aktif
        </span>
      </div>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {activeProjects.map((project) => (
          <motion.div key={project.id} variants={staggerItem}>
            <ProjectCard project={project} />
          </motion.div>
        ))}
        <motion.div variants={staggerItem}>
          <button
            onClick={() => setShowNewProject(true)}
            className="flex h-full min-h-[140px] w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span className="text-sm font-medium">Yeni Proje</span>
          </button>
        </motion.div>
      </motion.div>

      <NewProjectModal
        open={showNewProject}
        onClose={() => setShowNewProject(false)}
      />
    </>
  );
}
