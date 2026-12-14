import React from 'react';

interface AstrolabeEmblemProps {
  size?: number;
  className?: string;
}

/**
 * Multi-layered bespoke Astrolabe & Möbius Hourglass SVG emblem:
 * - Outer horology bezel with 24 precision degree tick-marks
 * - Hairline cardinal crosshairs
 * - Dual counter-rotating orbital arcs
 * - Interlocking Möbius Hourglass symbolizing reciprocal 1-hour peer exchange
 */
export const AstrolabeEmblem: React.FC<AstrolabeEmblemProps> = ({
  size = 68,
  className = '',
}) => {
  const ticks = Array.from({ length: 24 }, (_, i) => i * 15);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle inner vellum / slate disc */}
      <circle
        cx="60"
        cy="60"
        r="54"
        className="fill-[#FDFCF9] dark:fill-[#191C1F] stroke-[#DCD7CC] dark:stroke-[#2A2E33]"
        strokeWidth="1"
      />

      {/* Precision Horology Bezel Tick Marks */}
      <g className="stroke-[#B45309] dark:stroke-[#F59E0B]">
        {ticks.map((deg) => {
          const isCardinal = deg % 90 === 0;
          const isMajor = deg % 30 === 0;
          const rOuter = 52;
          const rInner = isCardinal ? 45 : isMajor ? 47.5 : 49.5;
          const rad = (deg * Math.PI) / 180;
          const x1 = 60 + rInner * Math.cos(rad);
          const y1 = 60 + rInner * Math.sin(rad);
          const x2 = 60 + rOuter * Math.cos(rad);
          const y2 = 60 + rOuter * Math.sin(rad);
          return (
            <line
              key={deg}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth={isCardinal ? 1.4 : isMajor ? 1 : 0.6}
              strokeOpacity={isCardinal ? 0.9 : isMajor ? 0.65 : 0.4}
            />
          );
        })}
      </g>

      {/* Hairline Cardinal Crosshairs */}
      <g className="stroke-[#DCD7CC] dark:stroke-[#2A2E33]" strokeWidth="0.75">
        <line x1="60" y1="8" x2="60" y2="112" strokeDasharray="2 2" />
        <line x1="8" y1="60" x2="112" y2="60" strokeDasharray="2 2" />
      </g>

      {/* Outer Counter-Rotating Orbital Arc */}
      <g className="origin-center animate-spin-slow">
        <circle
          cx="60"
          cy="60"
          r="41"
          className="stroke-[#0B5D51] dark:stroke-[#2DD4BF]"
          strokeWidth="1.2"
          strokeDasharray="48 16 14 16"
          strokeLinecap="round"
        />
        <circle
          cx="60"
          cy="19"
          r="2.2"
          className="fill-[#B45309] dark:fill-[#F59E0B]"
        />
      </g>

      {/* Inner Counter-Rotating Astrolabe Arc */}
      <g className="origin-center animate-spin-reverse-slow">
        <circle
          cx="60"
          cy="60"
          r="33"
          className="stroke-[#B45309] dark:stroke-[#F59E0B]"
          strokeWidth="0.9"
          strokeOpacity="0.75"
          strokeDasharray="34 22"
        />
        <circle
          cx="93"
          cy="60"
          r="1.8"
          className="fill-[#0B5D51] dark:fill-[#2DD4BF]"
        />
      </g>

      {/* Interlocking Möbius Hourglass (Reciprocal Exchange Symbol) */}
      <path
        d="M44 36 H76 C76 47 64 54 60 60 C56 66 44 73 44 84 H76 C76 73 64 66 60 60 C56 54 44 47 44 36 Z"
        className="stroke-[#0B5D51] dark:stroke-[#2DD4BF]"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Secondary Interlaced Ribbon Accent */}
      <path
        d="M48 39 H72 C70 47 62 53 60 60 C58 67 50 73 48 81 H72"
        className="stroke-[#B45309] dark:stroke-[#F59E0B]"
        strokeWidth="0.95"
        strokeOpacity="0.85"
        strokeLinecap="round"
        fill="none"
      />

      {/* Center Horology Pivot Jewel */}
      <circle
        cx="60"
        cy="60"
        r="3.2"
        className="fill-[#FDFCF9] dark:fill-[#191C1F] stroke-[#B45309] dark:stroke-[#F59E0B]"
        strokeWidth="1.5"
      />
      <circle
        cx="60"
        cy="60"
        r="1.1"
        className="fill-[#0B5D51] dark:fill-[#2DD4BF]"
      />
    </svg>
  );
};

/**
 * Ultra-fine geometric guilloché & banknote coordinate watermark for the hero header.
 */
export const GuillocheWatermark: React.FC = () => {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07] dark:opacity-[0.08]"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="guilloche-grid"
          width="72"
          height="72"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 72 0 L 0 0 0 72"
            fill="none"
            className="stroke-[#0B5D51] dark:stroke-[#2DD4BF]"
            strokeWidth="0.6"
          />
          <circle
            cx="36"
            cy="36"
            r="28"
            fill="none"
            className="stroke-[#B45309] dark:stroke-[#F59E0B]"
            strokeWidth="0.55"
          />
          <circle
            cx="36"
            cy="36"
            r="16"
            fill="none"
            className="stroke-[#0B5D51] dark:stroke-[#2DD4BF]"
            strokeWidth="0.45"
            strokeDasharray="2 2"
          />
          <path
            d="M0 36 Q36 8 72 36 Q36 64 0 36 Z"
            fill="none"
            className="stroke-[#B45309] dark:stroke-[#F59E0B]"
            strokeWidth="0.45"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#guilloche-grid)" />
    </svg>
  );
};
