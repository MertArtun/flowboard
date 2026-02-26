'use client';

import { useState, useCallback } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Dropdown } from '@/components/ui/dropdown';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type SortField = 'priority' | 'dueDate' | 'createdAt' | 'updatedAt' | 'title';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

interface SortMenuProps {
  value: SortConfig | null;
  onChange: (sort: SortConfig | null) => void;
  className?: string;
}

const SORT_OPTIONS: { field: SortField; label: string }[] = [
  { field: 'priority', label: 'Öncelik' },
  { field: 'dueDate', label: 'Son Tarih' },
  { field: 'createdAt', label: 'Oluşturulma' },
  { field: 'updatedAt', label: 'Güncellenme' },
  { field: 'title', label: 'Başlık' },
];

export function SortMenu({ value, onChange, className }: SortMenuProps) {
  const handleSelect = useCallback(
    (field: SortField) => {
      if (value?.field === field) {
        // Toggle direction
        onChange({
          field,
          direction: value.direction === 'asc' ? 'desc' : 'asc',
        });
      } else {
        onChange({ field, direction: 'asc' });
      }
    },
    [value, onChange]
  );

  const items = SORT_OPTIONS.map((opt) => ({
    id: opt.field,
    label: opt.label,
    icon:
      value?.field === opt.field ? (
        value.direction === 'asc' ? (
          <ArrowUp className="h-4 w-4 text-indigo-500" />
        ) : (
          <ArrowDown className="h-4 w-4 text-indigo-500" />
        )
      ) : undefined,
    onClick: () => handleSelect(opt.field),
  }));

  if (value) {
    items.push(
      { id: 'divider', label: '', divider: true } as never,
      {
        id: 'clear',
        label: 'Sıralamayı temizle',
        danger: true,
        onClick: () => onChange(null),
      } as never
    );
  }

  return (
    <Dropdown
      trigger={
        <Button
          variant="outline"
          size="sm"
          leftIcon={<ArrowUpDown className="h-3.5 w-3.5" />}
          className={cn(value && 'border-indigo-300 dark:border-indigo-700')}
        >
          Sırala
        </Button>
      }
      items={items}
      align="right"
      className={className}
    />
  );
}
