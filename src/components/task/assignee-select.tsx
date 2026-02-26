'use client';

import { useMemo } from 'react';
import { useMemberStore } from '@/stores/member-store';
import { Select } from '@/components/ui/select';
import { Avatar } from '@/components/ui/avatar';

interface AssigneeSelectProps {
  value: string[];
  onChange: (assigneeIds: string[]) => void;
  className?: string;
}

export function AssigneeSelect({ value, onChange, className }: AssigneeSelectProps) {
  const members = useMemberStore((s) => s.members);

  const options = useMemo(
    () =>
      members.map((m) => ({
        value: m.id,
        label: m.name,
      })),
    [members]
  );

  return (
    <Select
      multiple
      value={value}
      onChange={onChange}
      options={options}
      searchable
      placeholder="Üye ata..."
      className={className}
      renderOption={(option) => {
        const member = members.find((m) => m.id === option.value);
        return (
          <span className="flex items-center gap-2">
            <Avatar
              name={option.label}
              color={member?.avatarColor}
              size="sm"
              className="ring-0"
            />
            {option.label}
          </span>
        );
      }}
    />
  );
}
