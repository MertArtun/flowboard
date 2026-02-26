'use client';

import { useMemo } from 'react';
import { AlertCircle, ArrowUp, Minus, ArrowDown, Circle } from 'lucide-react';
import type { Priority } from '@/types';
import { PRIORITY_CONFIG } from '@/lib/constants';
import { Select } from '@/components/ui/select';

interface PrioritySelectProps {
  value: Priority;
  onChange: (priority: Priority) => void;
  className?: string;
}

const PRIORITY_ICONS: Record<Priority, React.ReactNode> = {
  urgent: <AlertCircle className="h-3.5 w-3.5" style={{ color: PRIORITY_CONFIG.urgent.color }} />,
  high: <ArrowUp className="h-3.5 w-3.5" style={{ color: PRIORITY_CONFIG.high.color }} />,
  medium: <Minus className="h-3.5 w-3.5" style={{ color: PRIORITY_CONFIG.medium.color }} />,
  low: <ArrowDown className="h-3.5 w-3.5" style={{ color: PRIORITY_CONFIG.low.color }} />,
  none: <Circle className="h-3.5 w-3.5" style={{ color: PRIORITY_CONFIG.none.color }} />,
};

export function PrioritySelect({ value, onChange, className }: PrioritySelectProps) {
  const options = useMemo(
    () =>
      (Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => ({
        value: p,
        label: PRIORITY_CONFIG[p].label,
      })),
    []
  );

  return (
    <Select
      value={value}
      onChange={(v) => {
        if (v) onChange(v as Priority);
      }}
      options={options}
      className={className}
      renderOption={(option) => (
        <span className="flex items-center gap-2">
          {PRIORITY_ICONS[option.value as Priority]}
          {option.label}
        </span>
      )}
    />
  );
}
