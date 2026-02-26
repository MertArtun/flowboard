'use client';

import { forwardRef, useCallback, useRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  autoResize?: boolean;
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      label,
      error,
      autoResize = false,
      showCount = false,
      maxLength,
      disabled,
      className,
      id,
      onChange,
      value,
      ...props
    },
    ref
  ) {
    const internalRef = useRef<HTMLTextAreaElement | null>(null);
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');

    const adjustHeight = useCallback((el: HTMLTextAreaElement) => {
      if (autoResize) {
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
      }
    }, [autoResize]);

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (autoResize) {
          adjustHeight(e.target);
        }
        onChange?.(e);
      },
      [onChange, autoResize, adjustHeight]
    );

    const setRefs = useCallback(
      (node: HTMLTextAreaElement | null) => {
        internalRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
        if (node && autoResize) {
          adjustHeight(node);
        }
      },
      [ref, autoResize, adjustHeight]
    );

    const currentLength = typeof value === 'string' ? value.length : 0;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={setRefs}
          id={textareaId}
          disabled={disabled}
          maxLength={maxLength}
          value={value}
          onChange={handleChange}
          className={cn(
            'w-full min-h-[80px] rounded-md border bg-white dark:bg-slate-800 px-3 py-2',
            'text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500',
            'transition-colors duration-200 resize-y',
            'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            autoResize && 'resize-none overflow-hidden',
            error
              ? 'border-red-500 dark:border-red-500'
              : 'border-slate-200 dark:border-slate-700',
            className
          )}
          {...props}
        />
        <div className="flex items-center justify-between mt-1">
          {error && <p className="text-xs text-red-500">{error}</p>}
          {showCount && maxLength && (
            <p
              className={cn(
                'text-xs text-slate-400 dark:text-slate-500 ml-auto',
                currentLength >= maxLength && 'text-red-500'
              )}
            >
              {currentLength}/{maxLength}
            </p>
          )}
        </div>
      </div>
    );
  }
);
