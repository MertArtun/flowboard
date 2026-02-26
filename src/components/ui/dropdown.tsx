'use client';

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useClickOutside } from '@/hooks/use-click-outside';
import { dropdownVariants } from '@/lib/animations';

interface DropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
  onClick?: () => void;
}

interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  className?: string;
}

export function Dropdown({ trigger, items, align = 'left', className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => setOpen(false), open);

  const actionableItems = items.filter((item) => !item.divider && !item.disabled);

  const handleToggle = useCallback(() => {
    setOpen((prev) => !prev);
    setFocusedIndex(-1);
  }, []);

  const handleItemClick = useCallback(
    (item: DropdownItem) => {
      if (item.disabled) return;
      item.onClick?.();
      setOpen(false);
    },
    []
  );

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent) => {
      if (!open) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
          e.preventDefault();
          setOpen(true);
          setFocusedIndex(0);
        }
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setFocusedIndex((prev) => {
            const next = prev + 1;
            return next >= actionableItems.length ? 0 : next;
          });
          break;
        case 'ArrowUp':
          e.preventDefault();
          setFocusedIndex((prev) => {
            const next = prev - 1;
            return next < 0 ? actionableItems.length - 1 : next;
          });
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (focusedIndex >= 0 && focusedIndex < actionableItems.length) {
            handleItemClick(actionableItems[focusedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          setOpen(false);
          break;
      }
    },
    [open, focusedIndex, actionableItems, handleItemClick]
  );

  useEffect(() => {
    if (!open) {
      setFocusedIndex(-1);
    }
  }, [open]);

  return (
    <div
      ref={containerRef}
      className={cn('relative inline-block', className)}
      onKeyDown={handleKeyDown}
    >
      <div onClick={handleToggle} role="button" tabIndex={0} aria-haspopup="true" aria-expanded={open}>
        {trigger}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            className={cn(
              'absolute z-50 mt-1 min-w-[180px] rounded-lg',
              'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700',
              'shadow-md py-1',
              align === 'right' ? 'right-0' : 'left-0'
            )}
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="menu"
          >
            {items.map((item, index) => {
              if (item.divider) {
                return (
                  <div
                    key={item.id}
                    className="my-1 border-t border-slate-200 dark:border-slate-700"
                  />
                );
              }

              const actionIndex = actionableItems.indexOf(item);

              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  disabled={item.disabled}
                  role="menuitem"
                  tabIndex={-1}
                  className={cn(
                    'flex w-full items-center gap-2 px-3 py-2 text-sm',
                    'transition-colors duration-100',
                    item.danger
                      ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700',
                    item.disabled && 'opacity-50 cursor-not-allowed',
                    actionIndex === focusedIndex && (item.danger
                      ? 'bg-red-50 dark:bg-red-900/20'
                      : 'bg-slate-100 dark:bg-slate-700')
                  )}
                >
                  {item.icon && <span className="shrink-0 h-4 w-4">{item.icon}</span>}
                  {item.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
