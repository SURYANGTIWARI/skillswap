import React from 'react';

/**
 * Multi-layered counter-rotating 3D Astrolabe & Gyroscope rings
 * sitting behind the Hero Time-Credit Specimen Pass.
 */
export const GyroscopeAstrolabe3D: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ perspective: '1000px' }}
    >
      <div
        className="relative w-[360px] h-[360px] sm:w-[440px] sm:h-[440px]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Lightweight Radial Ambient Glow Core (no heavy CSS filter blur repaints) */}
        <div
          className="absolute inset-4 rounded-full opacity-80"
          style={{
            background:
              'radial-gradient(circle, var(--foil-a) 0%, var(--foil-b) 38%, transparent 70%)',
          }}
        />

        {/* Gyroscope Ring A */}
        <div className="absolute inset-0 rounded-full border border-[#0B5D51]/35 dark:border-[#2DD4BF]/40 animate-gyro-a">
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#B45309] dark:bg-[#F59E0B]" />
        </div>

        {/* Gyroscope Ring B */}
        <div className="absolute inset-7 rounded-full border border-dashed border-[#B45309]/45 dark:border-[#F59E0B]/45 animate-gyro-b">
          <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2 h-2 rounded-full bg-[#0B5D51] dark:bg-[#2DD4BF]" />
        </div>

        {/* Gyroscope Ring C */}
        <div className="absolute inset-14 rounded-full border border-[#0B5D51]/30 dark:border-[#2DD4BF]/35 animate-gyro-c" />
      </div>
    </div>
  );
};

/**
 * GPU-composited 3D Ambient Depth Layer rendered behind Hero and Workspace
 * without heavy full-screen CSS filter blurs so scrolling stays locked at 60fps.
 */
export const Ambient3DBackground: React.FC<{ variant?: 'hero' | 'workspace' }> = ({
  variant = 'workspace',
}) => {
  const isHero = variant === 'hero';

  return (
    <div
      aria-hidden="true"
      style={{ transform: 'translate3d(0, 0, 0)' }}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Lightweight Radial Gradient Ambient Tints */}
      <div
        className="absolute inset-0"
        style={{
          opacity: isHero ? 0.95 : 0.65,
          background:
            'radial-gradient(560px circle at 12% 14%, var(--foil-a), transparent 72%), radial-gradient(520px circle at 88% 42%, var(--foil-b), transparent 72%)',
        }}
      />

      {/* 3D Perspective Wireframe Horizon Grid Plane (Bottom) */}
      <div
        className="absolute inset-x-[-25%] bottom-[-14%] h-[58vh]"
        style={{ perspective: '800px' }}
      >
        <div
          className={`w-full h-full perspective-grid-plane ${
            isHero ? 'opacity-70 dark:opacity-75' : 'opacity-40 dark:opacity-45'
          }`}
          style={{
            transform: 'rotateX(68deg)',
            transformOrigin: 'center bottom',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 82%)',
            WebkitMaskImage:
              'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 82%)',
          }}
        />
      </div>

      {/* Floating Translucent 3D Isometric Time-Credit Coin (Left) */}
      <div
        className="hidden md:block absolute top-[22%] left-[4%] animate-coin-a opacity-60 dark:opacity-55"
        style={{ perspective: '600px' }}
      >
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <ellipse
            cx="32"
            cy="32"
            rx="24"
            ry="24"
            className="fill-[#FDFCF9]/65 dark:fill-[#191C1F]/70 stroke-[#B45309]/50 dark:stroke-[#F59E0B]/55"
            strokeWidth="1.2"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="17"
            ry="17"
            className="stroke-[#0B5D51]/45 dark:stroke-[#2DD4BF]/45"
            strokeWidth="0.9"
            strokeDasharray="3 3"
          />
          <text
            x="32"
            y="35"
            textAnchor="middle"
            className="fill-[#B45309] dark:fill-[#F59E0B] font-mono text-[10px] font-bold"
          >
            1 CR
          </text>
        </svg>
      </div>

      {/* Floating Translucent Geometric Polyhedron / Octahedron (Right) */}
      <div
        className="hidden md:block absolute bottom-[18%] right-[5%] animate-coin-b opacity-55 dark:opacity-50"
        style={{ perspective: '600px' }}
      >
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
          <polygon
            points="36,6 64,36 36,66 8,36"
            className="fill-[#FDFCF9]/40 dark:fill-[#191C1F]/45 stroke-[#0B5D51]/45 dark:stroke-[#2DD4BF]/50"
            strokeWidth="1.2"
          />
          <polygon
            points="36,6 49,36 36,66 23,36"
            className="stroke-[#B45309]/45 dark:stroke-[#F59E0B]/45"
            strokeWidth="0.9"
          />
          <line
            x1="8"
            y1="36"
            x2="64"
            y2="36"
            className="stroke-[#0B5D51]/40 dark:stroke-[#2DD4BF]/40"
            strokeWidth="0.9"
          />
        </svg>
      </div>
    </div>
  );
};
