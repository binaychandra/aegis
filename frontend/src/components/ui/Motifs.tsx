import React, { useId } from 'react';

/** Subtle chocolate-bar square pattern; fills its positioned parent. */
export const ChocolateGrid: React.FC<{ className?: string; opacity?: number }> = ({ className = '', opacity = 1 }) => {
  const id = useId();
  return (
    <svg aria-hidden className={`absolute inset-0 w-full h-full pointer-events-none ${className}`} style={{ opacity }}>
      <defs>
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
          <rect x="2" y="2" width="24" height="24" rx="4" fill="none" stroke="rgb(var(--c-caramel))" strokeOpacity=".12" strokeWidth="1.5" />
          <rect x="6" y="6" width="16" height="16" rx="2" fill="rgb(var(--c-caramel))" fillOpacity=".04" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
};

/** Melted-caramel drip for hero corners. */
export const CaramelDrip: React.FC<{ className?: string }> = ({ className = '' }) => {
  const id = useId();
  return (
    <svg aria-hidden viewBox="0 0 360 120" className={`pointer-events-none ${className}`}>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor="#D9A441" stopOpacity="0" />
          <stop offset=".4" stopColor="#B5702B" stopOpacity=".55" />
          <stop offset="1" stopColor="#D9A441" stopOpacity=".85" />
        </linearGradient>
      </defs>
      <path d="M0 0H360V30C340 30 335 70 320 70S300 35 285 35 270 95 250 95 232 40 215 40 200 60 185 60 170 30 150 30 130 85 110 85 95 45 80 45 65 65 50 65 30 30 0 30Z" fill={`url(#${id})`} />
    </svg>
  );
};

/** Stylised cocoa bean used as a decorative accent / empty-state glyph. */
export const CocoaBean: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg aria-hidden viewBox="0 0 40 56" className={className}>
    <ellipse cx="20" cy="28" rx="16" ry="25" fill="currentColor" opacity=".9" />
    <path d="M20 5c-6 8-6 38 0 46" stroke="rgb(0 0 0 / .25)" strokeWidth="2" fill="none" strokeLinecap="round" />
  </svg>
);
