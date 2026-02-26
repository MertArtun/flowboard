import { cn } from '@/lib/utils';

interface KbdProps {
  keys: string[];
  className?: string;
}

const KEY_DISPLAY: Record<string, string> = {
  Meta: '\u2318',
  Control: 'Ctrl',
  Shift: '\u21E7',
  Alt: '\u2325',
  Enter: '\u21B5',
  Escape: 'Esc',
  ArrowUp: '\u2191',
  ArrowDown: '\u2193',
  ArrowLeft: '\u2190',
  ArrowRight: '\u2192',
  Backspace: '\u232B',
  Delete: '\u2326',
  Tab: '\u21E5',
  Space: '\u2423',
};

function formatKey(key: string): string {
  return KEY_DISPLAY[key] || key.toUpperCase();
}

export function Kbd({ keys, className }: KbdProps) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {keys.map((key, index) => (
        <kbd
          key={`${key}-${index}`}
          className={cn(
            'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5',
            'rounded border border-slate-300 dark:border-slate-600',
            'bg-slate-100 dark:bg-slate-700',
            'text-[10px] font-medium text-slate-500 dark:text-slate-400',
            'font-mono leading-none'
          )}
        >
          {formatKey(key)}
        </kbd>
      ))}
    </span>
  );
}
