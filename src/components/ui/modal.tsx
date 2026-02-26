'use client';

import { useEffect, useCallback, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { modalOverlay, modalContent } from '@/lib/animations';

type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  size?: ModalSize;
  closeOnOverlay?: boolean;
  closeOnEsc?: boolean;
  children: ReactNode;
  className?: string;
}

interface ModalHeaderProps {
  children: ReactNode;
  onClose?: () => void;
  className?: string;
}

interface ModalBodyProps {
  children: ReactNode;
  className?: string;
}

interface ModalFooterProps {
  children: ReactNode;
  className?: string;
}

const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-sm max-md:max-w-none max-md:h-full max-md:rounded-none max-md:m-0',
  md: 'max-w-md max-md:max-w-none max-md:h-full max-md:rounded-none max-md:m-0',
  lg: 'max-w-lg max-md:max-w-none max-md:h-full max-md:rounded-none max-md:m-0',
  xl: 'max-w-xl max-md:max-w-none max-md:h-full max-md:rounded-none max-md:m-0',
  full: 'max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)] max-md:max-w-none max-md:max-h-none max-md:h-full max-md:rounded-none max-md:m-0',
};

export function Modal({
  open,
  onClose,
  size = 'md',
  closeOnOverlay = true,
  closeOnEsc = true,
  children,
  className,
}: ModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeOnEsc) {
        onClose();
      }
    },
    [onClose, closeOnEsc]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, handleKeyDown]);

  if (typeof window === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            variants={modalOverlay}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={closeOnOverlay ? onClose : undefined}
          />
          <motion.div
            className={cn(
              'relative z-10 w-full rounded-lg bg-white dark:bg-slate-800',
              'border border-slate-200 dark:border-slate-700 shadow-xl',
              sizeClasses[size],
              className
            )}
            variants={modalContent}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="true"
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function ModalHeader({ children, onClose, className }: ModalHeaderProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between px-6 py-4',
        'border-b border-slate-200 dark:border-slate-700',
        className
      )}
    >
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        {children}
      </h2>
      {onClose && (
        <button
          onClick={onClose}
          className="rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          aria-label="Kapat"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

export function ModalBody({ children, className }: ModalBodyProps) {
  return (
    <div className={cn('px-6 py-4', className)}>
      {children}
    </div>
  );
}

export function ModalFooter({ children, className }: ModalFooterProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-3 px-6 py-4',
        'border-t border-slate-200 dark:border-slate-700',
        className
      )}
    >
      {children}
    </div>
  );
}
