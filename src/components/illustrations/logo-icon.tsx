'use client';

export function LogoIcon({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#logoGrad)" />
      <path d="M8 11H24M8 16H20M8 21H16" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="21" r="3" fill="white" opacity="0.8" />
    </svg>
  );
}
