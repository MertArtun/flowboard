'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Bell,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  UserPlus,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { slideInFromRight } from '@/lib/animations';
import { Button } from '@/components/ui/button';

interface Notification {
  id: string;
  icon: React.ReactNode;
  text: string;
  timestamp: string;
  read: boolean;
}

interface NotificationPanelProps {
  open: boolean;
  onClose: () => void;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    icon: <CheckCircle className="h-4 w-4 text-emerald-500" />,
    text: '"Ana sayfa tasarımı" görevi tamamlandı',
    timestamp: '5 dk önce',
    read: false,
  },
  {
    id: '2',
    icon: <MessageSquare className="h-4 w-4 text-blue-500" />,
    text: 'Alex "API entegrasyonu" görevine yorum ekledi',
    timestamp: '15 dk önce',
    read: false,
  },
  {
    id: '3',
    icon: <UserPlus className="h-4 w-4 text-violet-500" />,
    text: 'Sarah "Gösterge paneli yenileme" görevine atandı',
    timestamp: '1 saat önce',
    read: false,
  },
  {
    id: '4',
    icon: <AlertCircle className="h-4 w-4 text-amber-500" />,
    text: '"Kullanıcı kimlik doğrulama" görevinin son tarihi yarın',
    timestamp: '2 saat önce',
    read: true,
  },
  {
    id: '5',
    icon: <Clock className="h-4 w-4 text-slate-400" />,
    text: '"Hafta 12" sprinti 2 gün sonra bitiyor',
    timestamp: '3 saat önce',
    read: true,
  },
  {
    id: '6',
    icon: <CheckCircle className="h-4 w-4 text-emerald-500" />,
    text: '"CI/CD Kurulumu" görevinin tüm alt görevleri tamamlandı',
    timestamp: 'Dün',
    read: true,
  },
];

export function NotificationPanel({ open, onClose }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const toggleRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed right-0 top-0 z-50 h-screen w-96 max-w-full bg-white dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700 shadow-xl flex flex-col"
            variants={slideInFromRight}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-slate-700 dark:text-slate-300" />
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Bildirimler
                </h2>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-indigo-500 text-[10px] font-medium text-white">
                    {unreadCount}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Notifications list */}
            <div className="flex-1 overflow-y-auto">
              {notifications.map((notification) => (
                <button
                  key={notification.id}
                  onClick={() => toggleRead(notification.id)}
                  className={cn(
                    'flex w-full items-start gap-3 px-6 py-4 text-left border-b border-slate-100 dark:border-slate-700/50',
                    'hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors',
                    !notification.read && 'bg-indigo-50/50 dark:bg-indigo-900/10'
                  )}
                >
                  <span className="shrink-0 mt-0.5">{notification.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        'text-sm',
                        notification.read
                          ? 'text-slate-500 dark:text-slate-400'
                          : 'text-slate-900 dark:text-slate-100 font-medium'
                      )}
                    >
                      {notification.text}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      {notification.timestamp}
                    </p>
                  </div>
                  {!notification.read && (
                    <span className="h-2 w-2 rounded-full bg-indigo-500 shrink-0 mt-2" />
                  )}
                </button>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-700">
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                onClick={() => {
                  setNotifications((prev) =>
                    prev.map((n) => ({ ...n, read: true }))
                  );
                }}
              >
                Tümünü okundu işaretle
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
