'use client';

import { PageWrapper } from '@/components/layout/page-wrapper';
import { WelcomeHeader } from '@/components/dashboard/welcome-header';
import { StatsGrid } from '@/components/dashboard/stats-grid';
import { MyTasks } from '@/components/dashboard/my-tasks';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { UpcomingDeadlines } from '@/components/dashboard/upcoming-deadlines';
import { WeeklyChart } from '@/components/dashboard/weekly-chart';
import { ProjectsOverview } from '@/components/dashboard/projects-overview';

export default function DashboardPage() {
  return (
    <PageWrapper>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        <WelcomeHeader />
        <StatsGrid />

        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Left column */}
          <div className="space-y-6">
            <MyTasks />
            <RecentActivity />
          </div>

          {/* Right column */}
          <div className="space-y-6">
            <UpcomingDeadlines />
            <WeeklyChart />
          </div>
        </div>

        {/* Projects overview */}
        <ProjectsOverview />
      </div>
    </PageWrapper>
  );
}
