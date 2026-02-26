'use client';

import { useState, useCallback } from 'react';
import { Clock, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TimeLoggerProps {
  estimatedHours: number | null;
  loggedHours: number;
  onLogTime: (hours: number) => void;
  onEstimateChange: (hours: number | null) => void;
  className?: string;
}

export function TimeLogger({
  estimatedHours,
  loggedHours,
  onLogTime,
  onEstimateChange,
  className,
}: TimeLoggerProps) {
  const [logging, setLogging] = useState(false);
  const [hoursInput, setHoursInput] = useState('');

  const handleLog = useCallback(() => {
    const hours = parseFloat(hoursInput);
    if (!isNaN(hours) && hours > 0) {
      onLogTime(hours);
      setHoursInput('');
      setLogging(false);
    }
  }, [hoursInput, onLogTime]);

  const progress =
    estimatedHours && estimatedHours > 0
      ? Math.min(100, (loggedHours / estimatedHours) * 100)
      : 0;

  return (
    <div className={cn('space-y-3', className)}>
      {/* Estimated hours */}
      <div>
        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
          Tahmini Saat
        </label>
        <input
          type="number"
          min={0}
          step={0.5}
          value={estimatedHours ?? ''}
          onChange={(e) => {
            const val = e.target.value;
            onEstimateChange(val ? parseFloat(val) : null);
          }}
          placeholder="0"
          className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* Logged hours display */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Kaydedilen Saat
          </span>
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {loggedHours}h
            {estimatedHours ? ` / ${estimatedHours}h` : ''}
          </span>
        </div>
        {estimatedHours !== null && estimatedHours > 0 && (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300',
                progress >= 100 ? 'bg-red-500' : progress >= 75 ? 'bg-amber-500' : 'bg-indigo-500'
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {/* Log time */}
      {logging ? (
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0.25}
            step={0.25}
            value={hoursInput}
            onChange={(e) => setHoursInput(e.target.value)}
            placeholder="Saat"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleLog();
              if (e.key === 'Escape') setLogging(false);
            }}
            className="flex-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <Button size="sm" onClick={handleLog}>
            Kaydet
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setLogging(false)}>
            İptal
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          variant="outline"
          leftIcon={<Clock className="h-3.5 w-3.5" />}
          onClick={() => setLogging(true)}
          fullWidth
        >
          <Plus className="h-3 w-3 mr-1" />
          Süre Kaydet
        </Button>
      )}
    </div>
  );
}
