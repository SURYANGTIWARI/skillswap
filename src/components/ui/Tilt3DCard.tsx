import React, { useEffect, useRef, useState } from 'react';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  liftOnHover?: boolean;
  showCornerBrackets?: boolean;
  style?: React.CSSProperties;
}

/**
 * Interactive 3D perspective card using CSS perspective(1200px), preserve-3d,
 * requestAnimationFrame-throttled cursor rotateX/rotateY (up to ±10deg),
 * dynamic will-change only while hovered, spring reset, and holographic glare.
 */
export const Tilt3DCard: React.FC<Tilt3DCardProps> = ({
  children,
  className = '',
  maxTilt = 10,
  liftOnHover = false,
  showCornerBrackets = true,
  style,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const latestCoordsRef = useRef<{ x: number; y: number } | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    latestCoordsRef.current = { x: e.clientX, y: e.clientY };

    if (rafRef.current !== null) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = cardRef.current;
      const coords = latestCoordsRef.current;
      if (!el || !coords) return;

      const rect = el.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (coords.x - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (coords.y - rect.top) / rect.height));

      const ry = (px - 0.5) * 2 * maxTilt;
      const rx = -(py - 0.5) * 2 * maxTilt;

      setTilt({
        rx: Number(rx.toFixed(2)),
        ry: Number(ry.toFixed(2)),
        gx: Number((px * 100).toFixed(1)),
        gy: Number((py * 100).toFixed(1)),
        active: true,
      });
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    latestCoordsRef.current = null;
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  return (
    <div
      className={`group relative ${liftOnHover ? 'transition-transform duration-300 ease-out hover:-translate-y-2' : ''}`}
      style={{ perspective: '1200px', ...style }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transformStyle: 'preserve-3d',
          willChange: tilt.active ? 'transform' : 'auto',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: tilt.active
            ? 'transform 85ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative w-full h-full ${className}`}
      >
        {/* Iridescent Holographic Foil Glare Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, var(--foil-a), var(--foil-b) 42%, transparent 72%)`,
          }}
        />

        {/* Subtle Specular Diagonal Foil Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 0.32 : 0,
            background: `linear-gradient(${115 + tilt.ry * 3}deg, transparent 30%, rgba(255,255,255,0.22) 48%, transparent 66%)`,
          }}
        />

        {/* Animated Horology Corner Brackets */}
        {showCornerBrackets && (
          <>
            <span
              aria-hidden="true"
              className="corner-bracket corner-bracket-tl top-2 left-2 border-t border-l border-[#B45309]/50 dark:border-[#F59E0B]/50 group-hover:border-[#0B5D51] dark:group-hover:border-[#2DD4BF]"
            />
            <span
              aria-hidden="true"
              className="corner-bracket corner-bracket-tr top-2 right-2 border-t border-r border-[#B45309]/50 dark:border-[#F59E0B]/50 group-hover:border-[#0B5D51] dark:group-hover:border-[#2DD4BF]"
            />
            <span
              aria-hidden="true"
              className="corner-bracket corner-bracket-bl bottom-2 left-2 border-b border-l border-[#B45309]/50 dark:border-[#F59E0B]/50 group-hover:border-[#0B5D51] dark:group-hover:border-[#2DD4BF]"
            />
            <span
              aria-hidden="true"
              className="corner-bracket corner-bracket-br bottom-2 right-2 border-b border-r border-[#B45309]/50 dark:border-[#F59E0B]/50 group-hover:border-[#0B5D51] dark:group-hover:border-[#2DD4BF]"
            />
          </>
        )}

        {children}
      </div>
    </div>
  );
};

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  accentTone?: 'brand' | 'brass';
  style?: React.CSSProperties;
}

/**
 * Tactile card wrapper with rAF-throttled cursor radial spotlight and left-edge accent bar reveal.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  accentTone = 'brand',
  style,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);
  const latestCoordsRef = useRef<{ x: number; y: number } | null>(null);
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    latestCoordsRef.current = { x: e.clientX, y: e.clientY };
    if (rafRef.current !== null) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = cardRef.current;
      const coords = latestCoordsRef.current;
      if (!el || !coords) return;
      const rect = el.getBoundingClientRect();
      setPos({
        x: ((coords.x - rect.left) / rect.width) * 100,
        y: ((coords.y - rect.top) / rect.height) * 100,
        active: true,
      });
    });
  };

  const handleLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    latestCoordsRef.current = null;
    setPos((p) => ({ ...p, active: false }));
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        willChange: pos.active ? 'transform' : 'auto',
        ...style,
      }}
      className={`group relative overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
    >
      {/* Left-Edge Accent Bar Reveal */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 bottom-0 w-[3px] origin-center scale-y-0 group-hover:scale-y-100 transition-transform duration-200 ${
          accentTone === 'brass'
            ? 'bg-[#B45309] dark:bg-[#F59E0B]'
            : 'bg-[#0B5D51] dark:bg-[#2DD4BF]'
        }`}
      />

      {/* Cursor-Tracking Spotlight Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${pos.x}% ${pos.y}%, var(--spotlight-tint), transparent 65%)`,
        }}
      />

      <div className="relative z-10">{children}</div>
    </article>
  );
};
