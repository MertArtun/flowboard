'use client';

import { useMemo } from 'react';
import type { Status } from '@/types';
import { STATUS_CONFIG } from '@/lib/constants';
import { Select } from '@/components/ui/select';

interface StatusSelectProps {
  value: Status;
  onChange: (status: Status) => void;
  className?: string;
}

export function StatusSelect({ value, onChange, className }: StatusSelectProps) {
  const options = useMemo(
    () =>
      (Object.keys(STATUS_CONFIG) as Status[]).map((s) => ({
        value: s,
        label: STATUS_CONFIG[s].label,
      })),
    []
  );

  return (
    <Select
      value={value}
      onChange={(v) => {
        if (v) onChange(v as Status);
      }}
      options={options}
      className={className}
      renderOption={(option) => (
        <span className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: STATUS_CONFIG[option.value as Status].color }}
          />
          {option.label}
        </span>
      )}
    />
  );
}
