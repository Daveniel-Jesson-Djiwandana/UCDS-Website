'use client';

import Link from 'next/link';
import { useState, useRef } from 'react';

interface SplashCardProps {
  href: string;
  label: string;
  sublabel: string;
  description: string;
  accent: 'blue' | 'teal';
  icon: React.ReactNode;
  decorLines?: boolean;
}

export default function SplashCard({
  href,
  label,
  sublabel,
  description,
  accent,
  icon,
  decorLines = false,
}: SplashCardProps) {
  const [ripple, setRipple] = useState<{ x: number; y: number; key: number } | null>(null);
  const cardRef = useRef<HTMLAnchorElement>(null);

  const isBlue = accent === 'blue';

  const accentBg = isBlue ? 'bg-brand-primary' : 'bg-brand-secondary';
  const accentText = isBlue ? 'text-brand-primary' : 'text-brand-secondary';
  const accentBorder = isBlue
    ? 'border-brand-primary/20 hover:border-brand-primary/40'
    : 'border-brand-secondary/20 hover:border-brand-secondary/40';
  const accentLight = isBlue ? 'bg-brand-primary-light' : 'bg-brand-secondary-light';
  const accentRipple = isBlue ? 'bg-brand-primary/10' : 'bg-brand-secondary/10';
  const accentIconText = isBlue ? 'text-brand-primary' : 'text-brand-secondary';
  const badgePill = isBlue
    ? 'bg-brand-primary-light text-brand-primary border-brand-primary/20'
    : 'bg-brand-secondary-light text-brand-secondary border-brand-secondary/20';

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setRipple({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      key: Date.now(),
    });
    setTimeout(() => setRipple(null), 700);
  }

  return (
    <Link
      ref={cardRef}
      href={href}
      onClick={handleClick}
      className={`
        group relative overflow-hidden flex flex-col h-full
        rounded-3xl border bg-bg-surface
        ${accentBorder}
        p-8 sm:p-10
        transition-all duration-500 ease-out
        hover:-translate-y-2 hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.12)]
        hover:bg-white
        focus:outline-none focus:ring-2 ${isBlue ? 'focus:ring-brand-primary/40' : 'focus:ring-brand-secondary/40'} focus:ring-offset-2
        cursor-pointer
      `}
      aria-label={`Go to ${label} — ${sublabel}`}
    >
      {/* Ripple effect */}
      {ripple && (
        <span
          key={ripple.key}
          className={`absolute rounded-full ${accentRipple} pointer-events-none animate-[ripple_0.7s_ease-out_forwards]`}
          style={{
            width: 8,
            height: 8,
            left: ripple.x - 4,
            top: ripple.y - 4,
          }}
        />
      )}

      {/* Decorative grid lines (subtle) */}
      {decorLines && (
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-500"
          style={{
            backgroundImage:
              'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            color: isBlue ? '#2563eb' : '#0f766e',
          }}
        />
      )}

      {/* Top accent bar */}
      <div className={`absolute top-0 left-8 right-8 h-0.5 ${accentBg} rounded-b-full opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

      {/* Icon */}
      <div
        className={`
          w-14 h-14 rounded-2xl ${accentLight}
          flex items-center justify-center mb-8
          ${accentIconText}
          transition-transform duration-500 ease-out
          group-hover:scale-110 group-hover:rotate-3
        `}
      >
        {icon}
      </div>

      {/* Badge pill */}
      <div className={`inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full border text-[11px] font-semibold tracking-wide uppercase mb-4 ${badgePill}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${accentBg}`} />
        {sublabel}
      </div>

      {/* Title */}
      <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight leading-tight mb-4">
        {label}
      </h2>

      {/* Description */}
      <p className="font-body text-base text-fg-secondary leading-relaxed mb-8 flex-1">
        {description}
      </p>

      {/* CTA row */}
      <div className={`flex items-center gap-2 ${accentText} font-heading font-semibold text-sm transition-all duration-300 group-hover:gap-3`}>
        <span>Masuk ke sini</span>
        <svg
          className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}
