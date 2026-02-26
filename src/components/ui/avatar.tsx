'use client';

import { cn } from '@/lib/utils';
import { getInitials, generateAvatarColor } from '@/lib/utils';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  name: string;
  color?: string;
  size?: AvatarSize;
  className?: string;
}

interface AvatarGroupProps {
  avatars: { name: string; color?: string }[];
  size?: AvatarSize;
  max?: number;
  className?: string;
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'h-6 w-6 text-xs',
  md: 'h-8 w-8 text-sm',
  lg: 'h-10 w-10 text-base',
  xl: 'h-12 w-12 text-lg',
};

export function Avatar({ name, color, size = 'md', className }: AvatarProps) {
  const bgColor = color || generateAvatarColor(name);
  const initials = getInitials(name);

  return (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-full font-medium text-white shrink-0',
        'ring-2 ring-white dark:ring-slate-800',
        sizeClasses[size],
        className
      )}
      style={{ backgroundColor: bgColor }}
      title={name}
      aria-label={name}
    >
      {initials}
    </div>
  );
}

export function AvatarGroup({
  avatars,
  size = 'md',
  max = 4,
  className,
}: AvatarGroupProps) {
  const visible = avatars.slice(0, max);
  const overflow = avatars.length - max;

  return (
    <div className={cn('flex items-center -space-x-2', className)}>
      {visible.map((avatar, index) => (
        <Avatar
          key={`${avatar.name}-${index}`}
          name={avatar.name}
          color={avatar.color}
          size={size}
        />
      ))}
      {overflow > 0 && (
        <div
          className={cn(
            'inline-flex items-center justify-center rounded-full font-medium shrink-0',
            'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300',
            'ring-2 ring-white dark:ring-slate-800',
            sizeClasses[size]
          )}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
