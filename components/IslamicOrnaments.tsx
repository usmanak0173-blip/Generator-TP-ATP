import React from 'react';

export const RubElHizbIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="7"
      y="7"
      width="18"
      height="18"
      stroke="currentColor"
      strokeWidth="1.25"
    />
    <rect
      x="7"
      y="7"
      width="18"
      height="18"
      transform="rotate(45 16 16)"
      stroke="currentColor"
      strokeWidth="1.25"
    />
    <circle cx="16" cy="16" r="2.25" fill="currentColor" />
  </svg>
);

export const IslamicDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold-400/60" />
    <RubElHizbIcon className="w-4 h-4 text-gold-500 shrink-0" />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold-400/60" />
  </div>
);

export const CrestEmblem: React.FC<{
  src: string;
  alt: string;
  sizeClass?: string;
}> = ({ src, alt, sizeClass = 'w-20 h-20' }) => {
  const [failed, setFailed] = React.useState(false);

  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden bg-emeraldRoyal-900 border border-gold-400/60 flex items-center justify-center shrink-0`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <RubElHizbIcon className="w-1/2 h-1/2 text-gold-300" />
      )}
    </div>
  );
};
