'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { useActivityStore } from '@/stores/activity-store';
import { useMemberStore } from '@/stores/member-store';
import { staggerContainer, staggerItem } from '@/lib/animations';
import { formatRelativeDate } from '@/lib/utils';

export function RecentActivity() {
  const { activities } = useActivityStore();
  const { getMemberById } = useMemberStore();

  const recentActivities = useMemo(() => {
    return activities.slice(0, 15);
  }, [activities]);

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Son Aktiviteler
        </h2>
      </div>
      {recentActivities.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-400 dark:text-slate-500">
          Henüz aktivite yok
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="px-4 py-3 max-h-[400px] overflow-y-auto"
        >
          <div className="relative">
            {/* Vertical timeline line */}
            <div className="absolute left-[15px] top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-700" />

            <div className="space-y-4">
              {recentActivities.map((activity) => {
                const member = getMemberById(activity.memberId);
                return (
                  <motion.div
                    key={activity.id}
                    variants={staggerItem}
                    className="relative flex gap-3 pl-1"
                  >
                    <div className="relative z-10 shrink-0">
                      <Avatar
                        name={member?.name || 'Bilinmeyen'}
                        color={member?.avatarColor}
                        size="sm"
                      />
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-medium">{member?.name || 'Bilinmeyen'}</span>{' '}
                        {activity.description}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        {formatRelativeDate(activity.createdAt)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </Card>
  );
}
