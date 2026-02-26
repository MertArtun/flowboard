'use client';

import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { getGreeting } from '@/lib/utils';
import { useSettingsStore } from '@/stores/settings-store';
import { fadeIn } from '@/lib/animations';

export function WelcomeHeader() {
  const { settings } = useSettingsStore();
  const greeting = getGreeting();
  const displayName = settings.displayName || 'User';
  const firstName = displayName.split(' ')[0];
  const today = format(new Date(), 'd MMMM yyyy, EEEE', { locale: tr });

  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className="mb-8"
    >
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
        {greeting}, {firstName}
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {today}
      </p>
    </motion.div>
  );
}
