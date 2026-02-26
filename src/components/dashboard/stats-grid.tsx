'use client';

import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ListTodo, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { useTaskStore } from '@/stores/task-store';
import { staggerContainer, staggerItem } from '@/lib/animations';
import { isOverdue } from '@/lib/date';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  accentColor: string;
}

function StatCard({ icon, label, value, accentColor }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (value === 0) { setDisplayValue(0); return; }
    const duration = 600;
    const steps = 20;
    const stepValue = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += stepValue;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <motion.div variants={staggerItem}>
      <Card hover padding="md" className="group">
        <div className="flex items-center gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
            style={{ backgroundColor: `${accentColor}15` }}
          >
            <span style={{ color: accentColor }}>{icon}</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {displayValue}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {label}
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function StatsGrid() {
  const { tasks } = useTaskStore();

  const stats = useMemo(() => {
    const totalTasks = tasks.length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const overdue = tasks.filter(
      (t) => t.status !== 'done' && isOverdue(t.dueDate)
    ).length;
    return { totalTasks, inProgress, completed, overdue };
  }, [tasks]);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
    >
      <StatCard
        icon={<ListTodo className="h-6 w-6" />}
        label="Toplam Görev"
        value={stats.totalTasks}
        accentColor="#6366F1"
      />
      <StatCard
        icon={<Loader2 className="h-6 w-6" />}
        label="Devam Eden"
        value={stats.inProgress}
        accentColor="#F59E0B"
      />
      <StatCard
        icon={<CheckCircle2 className="h-6 w-6" />}
        label="Tamamlanan"
        value={stats.completed}
        accentColor="#10B981"
      />
      <StatCard
        icon={<AlertTriangle className="h-6 w-6" />}
        label="Geciken"
        value={stats.overdue}
        accentColor="#EF4444"
      />
    </motion.div>
  );
}
