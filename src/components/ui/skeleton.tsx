'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { skeletonPulse } from '@/lib/animations';

type SkeletonVariant = 'line' | 'circle' | 'card' | 'paragraph';

interface SkeletonProps {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  lines?: number;
  className?: string;
}

function SkeletonBase({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <motion.div
      className={cn(
        'rounded-md bg-slate-200 dark:bg-slate-700 shimmer',
        className
      )}
      style={style}
      variants={skeletonPulse}
      initial="initial"
      animate="animate"
    />
  );
}

export function Skeleton({
  variant = 'line',
  width,
  height,
  lines = 3,
  className,
}: SkeletonProps) {
  switch (variant) {
    case 'circle':
      return (
        <SkeletonBase
          className={cn('rounded-full', className)}
          style={{
            width: width || 40,
            height: height || 40,
          }}
        />
      );

    case 'card':
      return (
        <div className={cn('space-y-3', className)}>
          <SkeletonBase
            style={{ width: '100%', height: height || 120 }}
            className="rounded-lg"
          />
          <SkeletonBase style={{ width: '75%', height: 16 }} />
          <SkeletonBase style={{ width: '50%', height: 14 }} />
        </div>
      );

    case 'paragraph':
      return (
        <div className={cn('space-y-2', className)}>
          {Array.from({ length: lines }).map((_, i) => (
            <SkeletonBase
              key={i}
              style={{
                width: i === lines - 1 ? '60%' : '100%',
                height: height || 14,
              }}
            />
          ))}
        </div>
      );

    case 'line':
    default:
      return (
        <SkeletonBase
          className={className}
          style={{
            width: width || '100%',
            height: height || 14,
          }}
        />
      );
  }
}
