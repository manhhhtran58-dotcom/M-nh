import { PlantType } from '../../pvz/types';

export function SunIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="5.5" fill="#fde047" stroke="#92400e" strokeWidth="1.5" />
      <g stroke="#fbbf24" strokeWidth="2" strokeLinecap="round">
        <line x1="12" y1="2" x2="12" y2="4.5" />
        <line x1="12" y1="19.5" x2="12" y2="22" />
        <line x1="2" y1="12" x2="4.5" y2="12" />
        <line x1="19.5" y1="12" x2="22" y2="12" />
        <line x1="4.9" y1="4.9" x2="6.7" y2="6.7" />
        <line x1="17.3" y1="17.3" x2="19.1" y2="19.1" />
        <line x1="19.1" y1="4.9" x2="17.3" y2="6.7" />
        <line x1="6.7" y1="17.3" x2="4.9" y2="19.1" />
      </g>
    </svg>
  );
}

export function PlantFoodLeafIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M4 18C4 10.5 10.5 4.5 19.5 4.5C19.5 13.5 13.5 19.5 6 19.5C5.2 19.5 4.5 18.9 4 18Z"
        fill="#22c55e"
        stroke="#fef08a"
        strokeWidth="1.6"
      />
      <path
        d="M5.5 17.5C8.5 14 12.5 10.5 17 7.5"
        stroke="#dcfce7"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M17.5 2L18.3 4.2L20.5 5L18.3 5.8L17.5 8L16.7 5.8L14.5 5L16.7 4.2Z"
        fill="#fef08a"
      />
    </svg>
  );
}

export function PlantIcon({
  type,
  className = 'w-8 h-8',
}: {
  type: PlantType;
  className?: string;
}) {
  switch (type) {
    case 'sunflower':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M16 18V28" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="16" cy="12" r="9.5" fill="#facc15" stroke="#b45309" strokeWidth="1.5" />
          <circle cx="16" cy="12" r="5.5" fill="#78350f" />
          <circle cx="14.2" cy="11" r="1" fill="#fef3c7" />
          <circle cx="17.8" cy="11" r="1" fill="#fef3c7" />
        </svg>
      );
    case 'peashooter':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M14 18V28" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="14" cy="12" r="7.5" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
          <rect x="18" y="8.5" width="9" height="6.5" rx="2.5" fill="#4ade80" stroke="#14532d" strokeWidth="1.5" />
          <circle cx="16" cy="10" r="1.4" fill="#0f172a" />
        </svg>
      );
    case 'snowpea':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M14 18V28" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
          <polygon points="7,7 11,11 6,13" fill="#bae6fd" stroke="#0369a1" strokeWidth="1" />
          <circle cx="14" cy="12" r="7.5" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.5" />
          <rect x="18" y="8.5" width="9" height="6.5" rx="2.5" fill="#7dd3fc" stroke="#0c4a6e" strokeWidth="1.5" />
          <circle cx="16" cy="10" r="1.4" fill="#0f172a" />
        </svg>
      );
    case 'wallnut':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="16" cy="16.5" rx="9.5" ry="11.5" fill="#b45309" stroke="#451a03" strokeWidth="1.8" />
          <circle cx="12.5" cy="13.5" r="2" fill="#ffffff" />
          <circle cx="19.5" cy="13.5" r="2" fill="#ffffff" />
          <circle cx="12.8" cy="13.5" r="1" fill="#0f172a" />
          <circle cx="19.8" cy="13.5" r="1" fill="#0f172a" />
        </svg>
      );
    case 'snapdragon':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path d="M15 19V28" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
          <polygon points="6,10 12,7 11,14" fill="#f97316" />
          <ellipse cx="16" cy="13" rx="8.5" ry="6.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
          <polygon points="20,11 28,9 24,15" fill="#fb923c" />
          <circle cx="17" cy="11" r="1.6" fill="#fef08a" />
        </svg>
      );
  }
}
