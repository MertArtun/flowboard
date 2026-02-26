'use client';

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Settings, Columns3, Plus } from 'lucide-react';
import Link from 'next/link';
import { PageWrapper } from '@/components/layout/page-wrapper';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { EmptyState } from '@/components/ui/empty-state';
import { useProjectStore } from '@/stores/project-store';
import { useBoardStore } from '@/stores/board-store';
import { useTaskStore } from '@/stores/task-store';
import { useMemberStore } from '@/stores/member-store';
import { DEFAULT_COLUMNS } from '@/lib/constants';
import { staggerContainer, staggerItem } from '@/lib/animations';

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const { getProjectById } = useProjectStore();
  const { boards, getBoardsByProjectId, addBoard, addColumn } = useBoardStore();
  const { tasks } = useTaskStore();
  const { members } = useMemberStore();

  const project = getProjectById(projectId);
  const projectBoards = getBoardsByProjectId(projectId);

  const stats = useMemo(() => {
    const boardIds = projectBoards.map((b) => b.id);
    const projectTasks = tasks.filter((t) => boardIds.includes(t.boardId));
    const total = projectTasks.length;
    const done = projectTasks.filter((t) => t.status === 'done').length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, percent, memberCount: members.length };
  }, [projectBoards, tasks, members]);

  const handleCreateBoard = () => {
    if (!project) return;
    const board = addBoard({
      projectId: project.id,
      name: 'Yeni Pano',
      view: 'kanban',
    });
    DEFAULT_COLUMNS.forEach((col, index) => {
      addColumn({
        boardId: board.id,
        name: col.name,
        color: col.color,
        order: index,
        wipLimit: null,
      });
    });
  };

  if (!project) {
    return (
      <PageWrapper>
        <div className="p-6 lg:p-8">
          <EmptyState
            icon={Columns3}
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
      <div className="p-6 lg:p-8 max-w-5xl mx-auto">
        <Breadcrumb
          items={[
            { label: 'FlowBoard', href: '/' },
            { label: project.name },
          ]}
          className="mb-4"
        />

        {/* Project header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-3">
            <span
              className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
              style={{ backgroundColor: `${project.color}20` }}
            >
              {project.icon}
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {project.name}
              </h1>
              {project.description && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {project.description}
                </p>
              )}
            </div>
          </div>
          <Link href={`/project/${project.id}/settings`}>
            <Button variant="ghost" size="sm" leftIcon={<Settings className="h-4 w-4" />}>
              Ayarlar
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card padding="md">
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {stats.total}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Toplam Görev</p>
          </Card>
          <Card padding="md">
            <div className="mb-2">
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {stats.percent}%
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Tamamlanma</p>
            </div>
            <Progress value={stats.done} max={stats.total || 1} color="success" />
          </Card>
          <Card padding="md">
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {stats.memberCount}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Üyeler</p>
          </Card>
        </div>

        {/* Boards */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Panolar
          </h2>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={handleCreateBoard}
          >
            Yeni Pano
          </Button>
        </div>

        {projectBoards.length === 0 ? (
          <EmptyState
            icon={Columns3}
            title="Henüz pano yok"
            description="Görevlerinizi organize etmeye başlamak için bir pano oluşturun."
            action={
              <Button
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={handleCreateBoard}
              >
                Pano Oluştur
              </Button>
            }
          />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {projectBoards.map((board) => {
              const boardTasks = tasks.filter((t) => t.boardId === board.id);
              const doneTasks = boardTasks.filter((t) => t.status === 'done');

              return (
                <motion.div key={board.id} variants={staggerItem}>
                  <Card
                    hover
                    padding="md"
                    onClick={() =>
                      router.push(`/project/${project.id}/board/${board.id}`)
                    }
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Columns3 className="h-4 w-4 text-slate-400" />
                      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {board.name}
                      </h3>
                    </div>
                    <Progress
                      value={doneTasks.length}
                      max={boardTasks.length || 1}
                      color="primary"
                    />
                    <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                      {doneTasks.length}/{boardTasks.length} görev tamamlandı
                    </p>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </PageWrapper>
  );
}
