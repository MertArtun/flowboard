'use client';

import { use } from 'react';
import { useBoardStore } from '@/stores/board-store';
import { useProjectStore } from '@/stores/project-store';
import { PageWrapper } from '@/components/layout/page-wrapper';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { BoardView } from '@/components/board/board-view';
import type { ViewType } from '@/types';

interface BoardPageProps {
  params: Promise<{ id: string; boardId: string }>;
  searchParams: Promise<{ view?: string }>;
}

export default function BoardPage({ params, searchParams }: BoardPageProps) {
  const { id: projectId, boardId } = use(params);
  const { view: viewParam } = use(searchParams);

  const boards = useBoardStore((s) => s.boards);
  const projects = useProjectStore((s) => s.projects);

  const board = boards.find((b) => b.id === boardId);
  const project = projects.find((p) => p.id === projectId);

  // Validate view parameter
  const validViews: ViewType[] = ['kanban', 'list', 'timeline', 'calendar'];
  const view: ViewType = validViews.includes(viewParam as ViewType)
    ? (viewParam as ViewType)
    : 'kanban';

  if (!board) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center h-full">
          <p className="text-sm text-slate-400 dark:text-slate-500">
            Pano bulunamadı
          </p>
        </div>
      </PageWrapper>
    );
  }

  const breadcrumbItems = [
    { label: 'FlowBoard', href: '/' },
    { label: project?.name ?? 'Proje', href: `/project/${projectId}` },
    { label: board.name },
  ];

  return (
    <PageWrapper className="flex flex-col overflow-hidden">
      {/* Top bar with breadcrumb */}
      <div className="px-6 pt-4 pb-0">
        <Breadcrumb items={breadcrumbItems} />
      </div>

      {/* Board view fills remaining space */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <BoardView
          boardId={boardId}
          projectId={projectId}
          view={view}
        />
      </div>
    </PageWrapper>
  );
}
