import React from 'react';

interface ChipLogoProps {
  size?: number;
  showWordmark?: boolean;
}

export const ChipLogo: React.FC<ChipLogoProps> = ({ size = 34, showWordmark = true }) => {
  const gradId = React.useId();

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer IC package */}
        <rect
          x="9"
          y="9"
          width="22"
          height="22"
          rx="4"
          className="fill-surface stroke-primary"
          strokeWidth="2"
        />
        {/* Silicon die */}
        <rect x="14" y="14" width="12" height="12" rx="2" fill={`url(#${gradId})`} />
        {/* Die bond trace */}
        <path
          d="M17 20h6M20 17v6"
          stroke="#06070B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Top & bottom pins */}
        <path
          d="M14 4v5M20 4v5M26 4v5M14 31v5M20 31v5M26 31v5"
          className="stroke-primary"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Left & right pins */}
        <path
          d="M4 14h5M4 20h5M4 26h5M31 14h5M31 20h5M31 26h5"
          className="stroke-primary-light"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id={gradId} x1="14" y1="14" x2="26" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8A6BFF" />
            <stop offset="1" stopColor="#B49CFF" />
          </linearGradient>
        </defs>
      </svg>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-heading text-lg font-bold tracking-tight text-text">
            CHIP<span className="text-primary">PATH</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
            EC / ECE Guidance
          </span>
        </div>
      )}
    </div>
  );
};
