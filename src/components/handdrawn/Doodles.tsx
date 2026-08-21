/**
 * Doodles.tsx — Hand-drawn organic SVG decorations for UCDS Design System v2
 *
 * All components are pure inline SVG — no external image dependencies.
 * Keep usage sparingly (max 3-4 per section). Always pointer-events-none.
 */

// ─── Sparkle / Bintang Coretan 4-Titik ────────────────────────────────────────
export function SparkleDoodle({
  size = 28,
  color = '#FF5E36',
  className = '',
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* 4-point hand-drawn sparkle */}
      <path
        d="M14 2 C14.3 7.5 14.5 9 14 14 C13.5 9 13.7 7.5 14 2Z"
        fill={color}
        stroke={color}
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M14 14 C14.3 19 14.5 20.5 14 26 C13.5 20.5 13.7 19 14 14Z"
        fill={color}
        stroke={color}
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M2 14 C7.5 14.3 9 14.5 14 14 C9 13.5 7.5 13.7 2 14Z"
        fill={color}
        stroke={color}
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M14 14 C19 14.3 20.5 14.5 26 14 C20.5 13.5 19 13.7 14 14Z"
        fill={color}
        stroke={color}
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      {/* Tiny center dot */}
      <circle cx="14" cy="14" r="1.5" fill={color} />
    </svg>
  );
}

// ─── Small Sparkle (Mini 3-Titik) ─────────────────────────────────────────────
export function SmallSparkle({
  size = 16,
  color = '#FACC15',
  className = '',
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M8 1 L8.5 6.5 L8 8 L7.5 6.5 Z"
        fill={color}
        strokeLinecap="round"
      />
      <path
        d="M8 8 L8.5 9.5 L8 15 L7.5 9.5 Z"
        fill={color}
        strokeLinecap="round"
      />
      <path
        d="M1 8 L6.5 8.5 L8 8 L6.5 7.5 Z"
        fill={color}
        strokeLinecap="round"
      />
      <path
        d="M8 8 L9.5 8.5 L15 8 L9.5 7.5 Z"
        fill={color}
        strokeLinecap="round"
      />
      <path
        d="M3 3 L6.2 6.2"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M13 13 L9.8 9.8"
        stroke={color}
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <circle cx="8" cy="8" r="1" fill={color} />
    </svg>
  );
}

// ─── Curved Arrow ─────────────────────────────────────────────────────────────
export function CurvedArrow({
  size = 60,
  color = '#FF5E36',
  direction = 'right',
  className = '',
}: {
  size?: number;
  color?: string;
  direction?: 'right' | 'down' | 'left';
  className?: string;
}) {
  // Slightly imperfect/wobbly paths for hand-drawn feel
  if (direction === 'down') {
    return (
      <svg
        width={size * 0.6}
        height={size}
        viewBox="0 0 36 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <path
          d="M18 2 C22 10 26 18 20 28 C16 36 14 42 18 56"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M12 50 L18 58 L25 50"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    );
  }
  if (direction === 'left') {
    return (
      <svg
        width={size}
        height={size * 0.6}
        viewBox="0 0 60 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <path
          d="M58 8 C46 6 32 8 22 14 C14 18 8 22 4 28"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M10 22 L3 29 L11 33"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    );
  }
  // Default: right
  return (
    <svg
      width={size}
      height={size * 0.6}
      viewBox="0 0 60 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M2 28 C14 30 28 28 38 22 C46 18 52 14 56 8"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M50 6 L57 8 L52 15"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// ─── Hand-drawn Underline / Scribble ──────────────────────────────────────────
export function HandwrittenUnderline({
  width = 120,
  color = '#FACC15',
  className = '',
}: {
  width?: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      width={width}
      height="12"
      viewBox={`0 0 ${width} 12`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      {/* Slightly wobbly, thick underline with natural stroke variation */}
      <path
        d={`M4 7 C${width * 0.12} 5 ${width * 0.25} 9 ${width * 0.38} 7 C${width * 0.5} 5 ${width * 0.62} 9 ${width * 0.75} 7 C${width * 0.85} 5.5 ${width * 0.92} 8 ${width - 4} 7`}
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.65"
        fill="none"
      />
      {/* Thin echo line for double-stroke hand-drawn feel */}
      <path
        d={`M4 9 C${width * 0.15} 8 ${width * 0.3} 11 ${width * 0.45} 9 C${width * 0.6} 7.5 ${width * 0.75} 11 ${width - 4} 9`}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.3"
        fill="none"
      />
    </svg>
  );
}

// ─── Circle Doodle (Lingkaran Coretan) ────────────────────────────────────────
export function CircleDoodle({
  size = 80,
  color = '#FF5E36',
  className = '',
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  const r = size / 2 - 4;
  const cx = size / 2;
  const cy = size / 2;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Hand-drawn circle: slightly imperfect with gaps */}
      <path
        d={`M ${cx} ${cy - r} C ${cx + r * 1.15} ${cy - r} ${cx + r * 1.15} ${cy + r} ${cx} ${cy + r} C ${cx - r * 1.1} ${cy + r} ${cx - r * 1.1} ${cy - r * 0.85} ${cx - r * 0.2} ${cy - r * 1.05}`}
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}

// ─── Debate Motif Emblem — "Bubble-Clash" ─────────────────────────────────────
// Two interlocked speech bubbles + sparkle = UCDS identity motif
export function DebateMotifEmblem({
  size = 48,
  color = '#2563EB',
  accentColor = '#FF5E36',
  className = '',
}: {
  size?: number;
  color?: string;
  accentColor?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Left speech bubble */}
      <rect x="2" y="4" width="22" height="16" rx="5" fill={color} opacity="0.15" stroke={color} strokeWidth="2" />
      <path d="M8 20 L5 26 L14 20" fill={color} opacity="0.15" stroke={color} strokeWidth="2" strokeLinejoin="round" />

      {/* Right speech bubble (offset + filled) */}
      <rect x="24" y="12" width="22" height="16" rx="5" fill={accentColor} opacity="0.9" />
      <path d="M32 28 L29 34 L38 28" fill={accentColor} opacity="0.9" />

      {/* Tiny sparkle top-right */}
      <path d="M43 4 L43.5 7 L43 9 L42.5 7 Z" fill={accentColor} />
      <path d="M40 6.5 L43 7 L46 6.5 L43 6 Z" fill={accentColor} />

      {/* Horizontal lines (motion text illusion) in left bubble */}
      <line x1="6" y1="11" x2="14" y2="11" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="6" y1="14" x2="12" y2="14" stroke={color} strokeWidth="1.5" strokeLinecap="round" />

      {/* Horizontal lines in right bubble */}
      <line x1="28" y1="19" x2="36" y2="19" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="28" y1="22" x2="34" y2="22" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ─── Washi Tape Strip ─────────────────────────────────────────────────────────
export function WashiTape({
  width = 52,
  color = 'rgba(250, 204, 21, 0.70)',
  rotate = '-2deg',
  className = '',
}: {
  width?: number;
  color?: string;
  rotate?: string;
  className?: string;
}) {
  return (
    <div
      className={`pointer-events-none select-none ${className}`}
      style={{
        width,
        height: 18,
        background: color,
        border: '1px solid rgba(250,204,21,0.5)',
        transform: `rotate(${rotate})`,
        borderRadius: 2,
        boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
      }}
      aria-hidden="true"
    />
  );
}

// ─── Star Burst / Stempel Badge ───────────────────────────────────────────────
export function StarBurst({
  size = 64,
  color = '#FACC15',
  textColor = '#18181B',
  label = 'NEW',
  className = '',
}: {
  size?: number;
  color?: string;
  textColor?: string;
  label?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* 8-point starburst */}
      <path
        d="M32 2 L35 24 L54 10 L40 28 L62 32 L40 36 L54 54 L35 40 L32 62 L29 40 L10 54 L24 36 L2 32 L24 28 L10 10 L29 24 Z"
        fill={color}
        opacity="0.9"
      />
      {/* Label text — rendered via foreignObject isn't reliable; use simple text */}
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill={textColor}
        fontFamily="sans-serif"
        letterSpacing="0.5"
      >
        {label}
      </text>
    </svg>
  );
}
