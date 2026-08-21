'use client';

import Link from 'next/link';
import { useState, useRef } from 'react';
import {
  DebateMotifEmblem,
  SparkleDoodle,
} from '@/components/handdrawn/Doodles';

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

  // ─── Color config per accent ─────────────────────────────────────────────
  const cfg = isBlue
    ? {
        badgeBg: 'bg-[#EFF6FF]',
        badgeText: 'text-[#1E3A8A]',
        badgeBorder: 'border-[#BFDBFE]',
        badgeDot: 'bg-[#2563EB]',
        iconBg: 'bg-[#EFF6FF]',
        iconColor: 'text-[#2563EB]',
        ctaText: 'text-[#2563EB]',
        cardBorder: 'border-[#D6CFC4] hover:border-[#2563EB]/40',
        hoverGlow: '0 20px 60px -10px rgba(37,99,235,0.15)',
        rippleColor: 'bg-[#2563EB]/10',
        stripBg: 'bg-[#2563EB]',
        stampLabel: 'AKSES PUBLIK',
        stampBg: 'bg-[#EFF6FF] border-[#2563EB]/30 text-[#1E3A8A]',
      }
    : {
        badgeBg: 'bg-[#F0FDFA]',
        badgeText: 'text-[#0D9488]',
        badgeBorder: 'border-[#99F6E4]',
        badgeDot: 'bg-[#0D9488]',
        iconBg: 'bg-[#F0FDFA]',
        iconColor: 'text-[#0D9488]',
        ctaText: 'text-[#0D9488]',
        cardBorder: 'border-[#D6CFC4] hover:border-[#0D9488]/40',
        hoverGlow: '0 20px 60px -10px rgba(13,148,136,0.15)',
        rippleColor: 'bg-[#0D9488]/10',
        stripBg: 'bg-[#0D9488]',
        stampLabel: 'ANGGOTA · LOGIN',
        stampBg: 'bg-[#F0FDFA] border-[#0D9488]/30 text-[#0D9488]',
      };

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setRipple({ x: e.clientX - rect.left, y: e.clientY - rect.top, key: Date.now() });
    setTimeout(() => setRipple(null), 700);
  }

  return (
    <Link
      ref={cardRef}
      href={href}
      onClick={handleClick}
      className={`
        group relative overflow-hidden flex flex-col h-full
        rounded-3xl border-2 bg-[#FFFDF9]
        ${cfg.cardBorder}
        p-8 sm:p-10
        transition-all duration-500 ease-out
        hover:-translate-y-2
        focus:outline-none focus:ring-2 focus:ring-offset-2
        ${isBlue ? 'focus:ring-[#2563EB]/40' : 'focus:ring-[#0D9488]/40'}
        cursor-pointer
      `}
      style={{ boxShadow: 'var(--shadow-card)' }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = cfg.hoverGlow;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-card)';
      }}
      aria-label={`Buka ${label} — ${sublabel}`}
    >
      {/* ─── Ripple effect ─── */}
      {ripple && (
        <span
          key={ripple.key}
          className={`absolute rounded-full ${cfg.rippleColor} pointer-events-none animate-[ripple_0.7s_ease-out_forwards]`}
          style={{ width: 8, height: 8, left: ripple.x - 4, top: ripple.y - 4 }}
        />
      )}

      {/* ─── Decorative organic dot pattern (very subtle) ─── */}
      {decorLines && (
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.025] group-hover:opacity-[0.05] transition-opacity duration-500 rounded-3xl overflow-hidden"
          style={{
            backgroundImage: `radial-gradient(circle, ${isBlue ? '#2563eb' : '#0d9488'} 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />
      )}

      {/* ─── Top accent bar (animated in on hover) ─── */}
      <div
        className={`absolute top-0 left-8 right-8 h-[3px] ${cfg.stripBg} rounded-b-full opacity-0 group-hover:opacity-100 transition-all duration-500 scale-x-50 group-hover:scale-x-100`}
        style={{ transformOrigin: 'left' }}
      />

      {/* ─── Floating sparkle doodle (top right corner, decorative) ─── */}
      <SparkleDoodle
        size={20}
        color={isBlue ? '#2563EB' : '#0D9488'}
        className="absolute top-5 right-5 opacity-20 group-hover:opacity-60 group-hover:animate-spin-slow transition-opacity duration-500"
      />

      {/* ─── Stamp badge (top-left) ─── */}
      <div
        className={`inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full border text-[10px] font-display font-bold tracking-widest uppercase mb-6 ${cfg.stampBg}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${cfg.badgeDot}`} />
        {cfg.stampLabel}
      </div>

      {/* ─── Icon ─── */}
      <div
        className={`
          w-14 h-14 rounded-2xl ${cfg.iconBg} border border-[#E5E0D8]
          flex items-center justify-center mb-6
          ${cfg.iconColor}
          transition-transform duration-500 ease-out
          group-hover:scale-110 group-hover:rotate-3
        `}
      >
        {icon}
      </div>

      {/* ─── Debate emblem (decorative, bottom right) ─── */}
      <DebateMotifEmblem
        size={36}
        color={isBlue ? '#2563EB' : '#0D9488'}
        accentColor={isBlue ? '#FF5E36' : '#FACC15'}
        className="absolute bottom-8 right-7 opacity-10 group-hover:opacity-25 transition-opacity duration-500"
      />

      {/* ─── Card title ─── */}
      <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight leading-tight mb-3">
        {label}
      </h2>

      {/* ─── Card description ─── */}
      <p className="font-body text-base text-[#4B5563] leading-relaxed mb-8 flex-1">
        {description}
      </p>

      {/* ─── CTA row ─── */}
      <div
        className={`flex items-center gap-2 ${cfg.ctaText} font-display font-bold text-sm transition-all duration-300 group-hover:gap-3`}
      >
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
