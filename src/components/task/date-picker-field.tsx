'use client';

import { useCallback } from 'react';
import { DatePicker } from '@/components/ui/date-picker';
import { cn } from '@/lib/utils';

interface DatePickerFieldProps {
  label: string;
  /** ISO string or null */
  value: string | null;
  /** Called with ISO string or null */
  onChange: (value: string | null) => void;
  className?: string;
}

export function DatePickerField({
  label,
  value,
  onChange,
  className,
}: DatePickerFieldProps) {
  const dateValue = value ? new Date(value) : null;

  const handleChange = useCallback(
    (date: Date | null) => {
      onChange(date ? date.toISOString() : null);
    },
    [onChange]
  );

  return (
    <div className={cn('w-full', className)}>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
        {label}
      </label>
      <DatePicker value={dateValue} onChange={handleChange} />
    </div>
  );
}
