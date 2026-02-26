'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';

type InlineEditType = 'text' | 'select';

interface SelectOption {
  value: string;
  label: string;
  color?: string;
}

interface InlineEditBaseProps {
  className?: string;
}

interface InlineEditTextProps extends InlineEditBaseProps {
  type: 'text';
  value: string;
  onSave: (value: string) => void;
  placeholder?: string;
  renderDisplay?: (value: string) => React.ReactNode;
}

interface InlineEditSelectProps extends InlineEditBaseProps {
  type: 'select';
  value: string;
  options: SelectOption[];
  onSave: (value: string) => void;
  renderDisplay?: (value: string, option?: SelectOption) => React.ReactNode;
}

type InlineEditProps = InlineEditTextProps | InlineEditSelectProps;

export function InlineEdit(props: InlineEditProps) {
  const { type, value, onSave, className } = props;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (editing) {
      if (type === 'text') {
        inputRef.current?.focus();
        inputRef.current?.select();
      } else {
        selectRef.current?.focus();
      }
    }
  }, [editing, type]);

  const handleSave = useCallback(() => {
    if (type === 'text') {
      const trimmed = draft.trim();
      if (trimmed && trimmed !== value) {
        onSave(trimmed);
      }
    } else {
      if (draft !== value) {
        onSave(draft);
      }
    }
    setEditing(false);
  }, [draft, value, onSave, type]);

  const handleCancel = useCallback(() => {
    setDraft(value);
    setEditing(false);
  }, [value]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSave();
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCancel();
      }
    },
    [handleSave, handleCancel]
  );

  if (editing) {
    if (type === 'text') {
      return (
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          placeholder={props.placeholder}
          className={cn(
            'w-full rounded border border-indigo-400 bg-white dark:bg-slate-800 px-2 py-1 text-sm',
            'text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500',
            className
          )}
        />
      );
    }

    // Select mode
    const selectProps = props as InlineEditSelectProps;
    return (
      <select
        ref={selectRef}
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          onSave(e.target.value);
          setEditing(false);
        }}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={cn(
          'w-full rounded border border-indigo-400 bg-white dark:bg-slate-800 px-2 py-1 text-sm',
          'text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500',
          className
        )}
      >
        {selectProps.options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }

  // Display mode
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(true);
  };

  if (type === 'text') {
    const textProps = props as InlineEditTextProps;
    return (
      <div
        onClick={handleClick}
        className={cn(
          'cursor-pointer rounded px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors',
          className
        )}
      >
        {textProps.renderDisplay ? textProps.renderDisplay(value) : (
          <span className="text-sm text-slate-900 dark:text-slate-100">
            {value || textProps.placeholder || 'Düzenlemek için tıkla'}
          </span>
        )}
      </div>
    );
  }

  const selectProps = props as InlineEditSelectProps;
  const currentOption = selectProps.options.find((o) => o.value === value);

  return (
    <div
      onClick={handleClick}
      className={cn(
        'cursor-pointer rounded px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors',
        className
      )}
    >
      {selectProps.renderDisplay
        ? selectProps.renderDisplay(value, currentOption)
        : (
          <span className="text-sm text-slate-900 dark:text-slate-100">
            {currentOption?.label ?? value}
          </span>
        )}
    </div>
  );
}
