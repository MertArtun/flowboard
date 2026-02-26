'use client';

import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Card } from '@/components/ui/card';
import { useActivityStore } from '@/stores/activity-store';
import { useTaskStore } from '@/stores/task-store';

interface DayData {
  name: string;
  completed: number;
  created: number;
}

export function WeeklyChart() {
  const { activities } = useActivityStore();
  const { tasks } = useTaskStore();

  const chartData = useMemo<DayData[]>(() => {
    const today = new Date();
    const data: DayData[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = subDays(today, i);
      const dayStart = startOfDay(date).getTime();
      const dayEnd = endOfDay(date).getTime();

      // Count completed tasks from activities
      const completed = activities.filter((a) => {
        const activityTime = new Date(a.createdAt).getTime();
        return (
          a.type === 'task_completed' &&
          activityTime >= dayStart &&
          activityTime <= dayEnd
        );
      }).length;

      // Count created tasks from activities (or from tasks themselves)
      const created = activities.filter((a) => {
        const activityTime = new Date(a.createdAt).getTime();
        return (
          a.type === 'task_created' &&
          activityTime >= dayStart &&
          activityTime <= dayEnd
        );
      }).length;

      data.push({
        name: format(date, 'EEE', { locale: tr }),
        completed,
        created,
      });
    }

    return data;
  }, [activities, tasks]);

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Haftalık Özet
        </h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Tamamlanan
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              Oluşturulan
            </span>
          </div>
        </div>
      </div>
      <div className="px-2 py-4 h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="completedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="createdGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#94A3B8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94A3B8' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                border: 'none',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#E2E8F0',
              }}
            />
            <Area
              type="monotone"
              dataKey="completed"
              stroke="#10B981"
              strokeWidth={2}
              fill="url(#completedGradient)"
            />
            <Area
              type="monotone"
              dataKey="created"
              stroke="#6366F1"
              strokeWidth={2}
              fill="url(#createdGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
