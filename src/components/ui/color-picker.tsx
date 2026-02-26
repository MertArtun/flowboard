'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LABEL_COLORS } from '@/lib/constants';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  showCustomInput?: boolean;
  className?: string;
}

export function ColorPicker({
  value,
  onChange,
  showCustomInput = false,
  className,
}: ColorPickerProps) {
  const [customColor, setCustomColor] = useState('');

  return (
    <div className={cn('space-y-3', className)}>
      <div className="grid grid-cols-6 gap-2">
        {LABEL_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            className={cn(
              'h-8 w-8 rounded-full transition-transform duration-150',
              'hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-800 focus:ring-indigo-500',
              value === color && 'ring-2 ring-offset-2 dark:ring-offset-slate-800 ring-indigo-500'
            )}
            style={{ backgroundColor: color }}
            aria-label={`Color ${color}`}
          >
            {value === color && (
              <Check className="h-4 w-4 text-white mx-auto" />
            )}
          </button>
        ))}
      </div>
      {showCustomInput && (
        <div className="flex items-center gap-2">
          <div
            className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-700 shrink-0"
            style={{ backgroundColor: customColor || '#808080' }}
          />
          <input
            type="text"
            placeholder="#HEX"
            value={customColor}
            onChange={(e) => {
              setCustomColor(e.target.value);
              if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                onChange(e.target.value);
              }
            }}
            className={cn(
              'flex-1 h-8 rounded-md border px-3 text-sm',
              'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700',
              'text-slate-900 dark:text-slate-100 placeholder:text-slate-400',
              'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
            )}
          />
        </div>
      )}
    </div>
  );
}
