'use client';

export function EmptyTasksIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect x="50" y="20" width="100" height="120" rx="8" className="fill-slate-100 dark:fill-slate-800" />
      <rect x="62" y="38" width="12" height="12" rx="3" className="fill-emerald-200 dark:fill-emerald-800" />
      <path d="M65 44 L68 47 L73 41" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="80" y="40" width="55" height="4" rx="2" className="fill-slate-200 dark:fill-slate-700" />
      <rect x="80" y="48" width="35" height="3" rx="1.5" className="fill-slate-200 dark:fill-slate-700" />
      <rect x="62" y="62" width="12" height="12" rx="3" className="fill-emerald-200 dark:fill-emerald-800" />
      <path d="M65 68 L68 71 L73 65" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="80" y="64" width="45" height="4" rx="2" className="fill-slate-200 dark:fill-slate-700" />
      <rect x="80" y="72" width="50" height="3" rx="1.5" className="fill-slate-200 dark:fill-slate-700" />
      <rect x="62" y="86" width="12" height="12" rx="3" className="fill-slate-200 dark:fill-slate-700" strokeDasharray="3 2" stroke="#94A3B8" strokeWidth="1" />
      <rect x="80" y="88" width="40" height="4" rx="2" className="fill-slate-200 dark:fill-slate-700" opacity="0.5" />
      <rect x="62" y="106" width="12" height="12" rx="3" className="fill-slate-200 dark:fill-slate-700" strokeDasharray="3 2" stroke="#94A3B8" strokeWidth="1" />
      <rect x="80" y="108" width="50" height="4" rx="2" className="fill-slate-200 dark:fill-slate-700" opacity="0.5" />
    </svg>
  );
}
