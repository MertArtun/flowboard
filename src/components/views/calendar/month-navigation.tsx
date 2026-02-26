'use client';

import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MonthNavigationProps {
  currentDate: Date;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function MonthNavigation({ currentDate, onPrev, onNext, onToday }: MonthNavigationProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onPrev} aria-label="Önceki ay">
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 min-w-[180px] text-center">
          {format(currentDate, 'MMMM yyyy', { locale: tr })}
        </h2>

        <Button variant="ghost" size="sm" onClick={onNext} aria-label="Sonraki ay">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <Button variant="outline" size="sm" onClick={onToday}>
        Bugün
      </Button>
    </div>
  );
}
