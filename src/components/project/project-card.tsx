'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTaskStore } from '@/stores/task-store';
import { useBoardStore } from '@/stores/board-store';
import type { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const router = useRouter();
  const { tasks } = useTaskStore();
  const { getBoardsByProjectId } = useBoardStore();

  const stats = useMemo(() => {
    const boards = getBoardsByProjectId(project.id);
    const boardIds = boards.map((b) => b.id);
    const projectTasks = tasks.filter((t) => boardIds.includes(t.boardId));
    const doneTasks = projectTasks.filter((t) => t.status === 'done');
    const total = projectTasks.length;
    const done = doneTasks.length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, percent };
  }, [project.id, tasks, getBoardsByProjectId]);

  return (
    <Card
      hover
      padding="md"
      onClick={() => router.push(`/project/${project.id}`)}
      className="relative overflow-hidden"
    >
      {/* Colored top border */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{ backgroundColor: project.color }}
      />
      <div className="pt-2">
        <div className="flex items-center gap-2 mb-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg text-base"
            style={{ backgroundColor: `${project.color}20` }}
          >
            {project.icon}
          </span>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {project.name}
          </h3>
        </div>
        {project.description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
            {project.description}
          </p>
        )}
        <Progress
          value={stats.done}
          max={stats.total || 1}
          color={stats.percent === 100 ? 'success' : 'primary'}
        />
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
          {stats.done}/{stats.total} görev tamamlandı
        </p>
      </div>
    </Card>
  );
}
