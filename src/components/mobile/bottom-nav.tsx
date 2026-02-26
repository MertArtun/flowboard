'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/ui-store';

const tabs = [
  { href: '/', icon: Home, label: 'Ana Sayfa' },
  { href: '#search', icon: Search, label: 'Ara' },
  { href: '/settings', icon: Settings, label: 'Ayarlar' },
];

export function BottomNav() {
  const pathname = usePathname();
  const { setCommandPaletteOpen } = useUIStore();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/90 dark:bg-gray-950/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-14">
        {tabs.map((tab) => {
          const isSearch = tab.href === '#search';
          const isActive = !isSearch && pathname === tab.href;

          if (isSearch) {
            return (
              <button
                key={tab.href}
                onClick={() => setCommandPaletteOpen(true)}
                className="flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-slate-500 dark:text-slate-400"
              >
                <tab.icon className="h-5 w-5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 px-3 py-1',
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              <tab.icon className={cn('h-5 w-5', isActive && 'fill-indigo-100 dark:fill-indigo-900/30')} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
