'use client';

import { useState, useRef, useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { tabFade } from '@/lib/animations';

interface Tab {
  id: string;
  label: string;
  icon?: ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  children: ReactNode;
  className?: string;
}

interface TabPanelProps {
  tabId: string;
  activeTab: string;
  children: ReactNode;
  className?: string;
}

export function TabList({
  tabs,
  activeTab,
  onChange,
  className,
}: Omit<TabsProps, 'children'>) {
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
  }>({ left: 0, width: 0 });
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const activeElement = tabRefs.current.get(activeTab);
    if (activeElement) {
      const parent = activeElement.parentElement;
      if (parent) {
        setIndicatorStyle({
          left: activeElement.offsetLeft,
          width: activeElement.offsetWidth,
        });
      }
    }
  }, [activeTab]);

  return (
    <div
      className={cn(
        'relative flex items-center gap-1 border-b border-slate-200 dark:border-slate-700',
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          ref={(el) => {
            if (el) {
              tabRefs.current.set(tab.id, el);
            }
          }}
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium',
            'transition-colors duration-200',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-0',
            activeTab === tab.id
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
          )}
        >
          {tab.icon && <span className="h-4 w-4">{tab.icon}</span>}
          {tab.label}
        </button>
      ))}
      <motion.div
        className="absolute bottom-0 h-0.5 bg-indigo-500"
        animate={{
          left: indicatorStyle.left,
          width: indicatorStyle.width,
        }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      />
    </div>
  );
}

export function TabPanel({ tabId, activeTab, children, className }: TabPanelProps) {
  return (
    <AnimatePresence mode="wait">
      {tabId === activeTab && (
        <motion.div
          key={tabId}
          role="tabpanel"
          variants={tabFade}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={cn('py-4', className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Tabs({ tabs, activeTab, onChange, children, className }: TabsProps) {
  return (
    <div className={className}>
      <TabList tabs={tabs} activeTab={activeTab} onChange={onChange} />
      {children}
    </div>
  );
}
