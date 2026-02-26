'use client';

export function NoResultsIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="90" cy="70" r="35" className="fill-slate-100 dark:fill-slate-800" stroke="#94A3B8" strokeWidth="2" />
      <circle cx="90" cy="70" r="22" className="fill-slate-50 dark:fill-slate-900" stroke="#94A3B8" strokeWidth="1.5" />
      <path d="M115 95 L140 120" stroke="#6366F1" strokeWidth="6" strokeLinecap="round" />
      <path d="M115 95 L140 120" stroke="#818CF8" strokeWidth="3" strokeLinecap="round" />
      <text x="82" y="76" fontSize="20" className="fill-slate-300 dark:fill-slate-600" fontFamily="system-ui">?</text>
    </svg>
  );
}
