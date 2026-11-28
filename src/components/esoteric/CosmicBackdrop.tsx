import React from 'react';

interface CosmicBackdropProps {
  reducedMotion: boolean;
}

const STAR_POINTS = [
  { top: '8%', left: '12%', size: 2, delay: '0s' },
  { top: '16%', left: '78%', size: 2.5, delay: '1.1s' },
  { top: '28%', left: '34%', size: 1.5, delay: '2.2s' },
  { top: '42%', left: '88%', size: 2, delay: '0.6s' },
  { top: '61%', left: '18%', size: 2, delay: '1.8s' },
  { top: '74%', left: '66%', size: 1.5, delay: '2.7s' },
  { top: '86%', left: '44%', size: 2.5, delay: '0.9s' },
  { top: '22%', left: '54%', size: 1.5, delay: '3.1s' },
];

export const CosmicBackdrop: React.FC<CosmicBackdropProps> = ({ reducedMotion }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute inset-0 cosmic-canvas" />
      {!reducedMotion &&
        STAR_POINTS.map((s, idx) => (
          <span
            key={idx}
            className="animate-star-drift absolute rounded-full bg-[#e5c158]/60"
            style={{
              top: s.top,
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay,
            }}
          />
        ))}
    </div>
  );
};
