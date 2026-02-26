'use client';

import {
  useState,
  useRef,
  useCallback,
  useMemo,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, X, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useClickOutside } from '@/hooks/use-click-outside';
import { dropdownVariants } from '@/lib/animations';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectBaseProps {
  options: SelectOption[];
  placeholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  className?: string;
  renderOption?: (option: SelectOption) => ReactNode;
}

interface SingleSelectProps extends SelectBaseProps {
  multiple?: false;
  value: string | null;
  onChange: (value: string | null) => void;
}

interface MultiSelectProps extends SelectBaseProps {
  multiple: true;
  value: string[];
  onChange: (value: string[]) => void;
}

type SelectProps = SingleSelectProps | MultiSelectProps;

export function Select(props: SelectProps) {
  const {
    options,
    placeholder = 'Seçiniz...',
    searchable = false,
    disabled = false,
    multiple = false,
    className,
    renderOption,
  } = props;

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useClickOutside(containerRef, () => {
    setOpen(false);
    setSearch('');
  }, open);

  const filteredOptions = useMemo(() => {
    if (!search) return options;
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase())
    );
  }, [options, search]);

  const isSelected = useCallback(
    (value: string) => {
      if (multiple && props.multiple) {
        return (props.value as string[]).includes(value);
      }
      return (props.value as string | null) === value;
    },
    [props.value, multiple]
  );

  const handleSelect = useCallback(
    (optionValue: string) => {
      if (multiple && props.multiple) {
        const current = props.value as string[];
        if (current.includes(optionValue)) {
          (props.onChange as (v: string[]) => void)(
            current.filter((v) => v !== optionValue)
          );
        } else {
          (props.onChange as (v: string[]) => void)([...current, optionValue]);
        }
      } else {
        (props.onChange as (v: string | null) => void)(optionValue);
        setOpen(false);
        setSearch('');
      }
    },
    [multiple, props]
  );

  const handleRemove = useCallback(
    (optionValue: string) => {
      if (multiple && props.multiple) {
        const current = props.value as string[];
        (props.onChange as (v: string[]) => void)(
          current.filter((v) => v !== optionValue)
        );
      }
    },
    [multiple, props]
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
          setFocusedIndex((prev) =>
            prev + 1 >= filteredOptions.length ? 0 : prev + 1
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setFocusedIndex((prev) =>
            prev - 1 < 0 ? filteredOptions.length - 1 : prev - 1
          );
          break;
        case 'Enter':
          e.preventDefault();
          if (focusedIndex >= 0 && focusedIndex < filteredOptions.length) {
            handleSelect(filteredOptions[focusedIndex].value);
          }
          break;
        case 'Escape':
          e.preventDefault();
          setOpen(false);
          setSearch('');
          break;
      }
    },
    [open, focusedIndex, filteredOptions, handleSelect]
  );

  const getDisplayLabel = () => {
    if (multiple && props.multiple) {
      return null; // Multi-select uses pills
    }
    const selected = options.find((o) => o.value === props.value);
    return selected?.label || null;
  };

  const selectedValues = multiple && props.multiple ? (props.value as string[]) : [];

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full', className)}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setOpen(!open);
          if (!open && searchable) {
            setTimeout(() => inputRef.current?.focus(), 50);
          }
        }}
        className={cn(
          'flex w-full items-center gap-2 rounded-md border px-3 py-2 text-sm text-left',
          'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700',
          'hover:border-slate-300 dark:hover:border-slate-600',
          'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'transition-colors duration-200',
          'min-h-[36px]'
        )}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1">
          {multiple && selectedValues.length > 0 ? (
            selectedValues.map((val) => {
              const opt = options.find((o) => o.value === val);
              return (
                <span
                  key={val}
                  className="inline-flex items-center gap-1 rounded-md bg-indigo-100 dark:bg-indigo-900/40 px-2 py-0.5 text-xs text-indigo-700 dark:text-indigo-300"
                >
                  {opt?.label || val}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(val);
                    }}
                    className="hover:text-indigo-900 dark:hover:text-indigo-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              );
            })
          ) : (
            <span
              className={cn(
                getDisplayLabel()
                  ? 'text-slate-900 dark:text-slate-100'
                  : 'text-slate-400 dark:text-slate-500'
              )}
            >
              {getDisplayLabel() || placeholder}
            </span>
          )}
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute z-50 mt-1 w-full rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md overflow-hidden"
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {searchable && (
              <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-200 dark:border-slate-700">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setFocusedIndex(0);
                  }}
                  placeholder="Ara..."
                  className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            )}
            <div className="max-h-60 overflow-y-auto py-1">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-6 text-center text-sm text-slate-400">
                  Sonuç bulunamadı
                </div>
              ) : (
                filteredOptions.map((option, index) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={cn(
                      'flex w-full items-center gap-2 px-3 py-2 text-sm text-left',
                      'transition-colors duration-100',
                      'text-slate-700 dark:text-slate-300',
                      'hover:bg-slate-100 dark:hover:bg-slate-700',
                      index === focusedIndex && 'bg-slate-100 dark:bg-slate-700',
                      isSelected(option.value) && 'text-indigo-600 dark:text-indigo-400 font-medium'
                    )}
                  >
                    {renderOption ? renderOption(option) : option.label}
                    {isSelected(option.value) && (
                      <span className="ml-auto text-indigo-500">&#10003;</span>
                    )}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
