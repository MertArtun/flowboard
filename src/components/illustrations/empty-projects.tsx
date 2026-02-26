'use client';

export function EmptyProjectsIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect x="30" y="30" width="140" height="100" rx="8" className="fill-slate-100 dark:fill-slate-800" />
      <rect x="40" y="45" width="50" height="6" rx="3" className="fill-slate-200 dark:fill-slate-700" />
      <rect x="40" y="57" width="80" height="4" rx="2" className="fill-slate-200 dark:fill-slate-700" />
      <rect x="40" y="67" width="60" height="4" rx="2" className="fill-slate-200 dark:fill-slate-700" />
      <rect x="40" y="82" width="120" height="35" rx="6" className="fill-slate-200/50 dark:fill-slate-700/50" stroke="#6366F1" strokeWidth="1.5" strokeDasharray="4 3" />
      <path d="M90 95 L110 95 M100 85 L100 105" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" />
      <circle cx="160" cy="40" r="12" className="fill-indigo-100 dark:fill-indigo-900/30" />
      <path d="M156 40 L164 40 M160 36 L160 44" stroke="#6366F1" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
