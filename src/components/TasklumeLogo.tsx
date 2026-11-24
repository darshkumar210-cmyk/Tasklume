import { useId } from 'react';

interface TasklumeLogoProps {
  size?: number;
  className?: string;
}

export function TasklumeLogo({ size = 28, className = '' }: TasklumeLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `tl-bg-${uid}`;
  const shineId = `tl-shine-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 drop-shadow-[0_2px_6px_rgba(37,99,235,0.28)] ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="52%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={shineId} x1="10" y1="6" x2="48" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${bgId})`} />
      <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="14.25" stroke={`url(#${shineId})`} strokeWidth="1.5" />
      <rect x="14" y="15" width="36" height="8" rx="4" fill="#FFFFFF" />
      <rect x="14" y="27" width="8.5" height="22" rx="4.25" fill="#FFFFFF" />
      <rect x="26.5" y="27" width="8.5" height="22" rx="4.25" fill="#FFFFFF" fillOpacity="0.45" />
      <path
        d="M44.5 29C44.5 29 45.7 35.4 47.4 37.1C49.1 38.8 55.5 40 55.5 40C55.5 40 49.1 41.2 47.4 42.9C45.7 44.6 44.5 51 44.5 51C44.5 51 43.3 44.6 41.6 42.9C39.9 41.2 33.5 40 33.5 40C33.5 40 39.9 38.8 41.6 37.1C43.3 35.4 44.5 29 44.5 29Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
