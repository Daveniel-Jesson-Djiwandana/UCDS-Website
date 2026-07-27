import Link from 'next/link';
import type { Metadata } from 'next';
import SplashCard from '@/components/SplashCard';

export const metadata: Metadata = {
  title: 'Universitas Ciputra Debate Society | UCDS',
  description:
    'Portal resmi UKM UCDS — akses informasi lomba debat terbuka dan area eksklusif anggota UKM Universitas Ciputra Debate Society.',
};

// --- Icon Components (Server-side safe, no interactivity) ---

function TrophyIcon() {
  return (
    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-1a2 2 0 00-2-2H6a2 2 0 00-2 2v1a2 2 0 002 2zM6 7H4a2 2 0 00-2 2v1a2 2 0 002 2h2M18 7h2a2 2 0 012 2v1a2 2 0 01-2 2h-2M6 7V5a2 2 0 012-2h8a2 2 0 012 2v2M6 7h12" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

// --- Decorative Floating Orb (pure CSS) ---

function FloatingOrb({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`absolute rounded-full pointer-events-none ${className}`}
      style={style}
    />
  );
}

// --- Main Splash Page ---

export default function SplashPage() {
  return (
    <main className="relative min-h-screen bg-bg-main overflow-hidden flex flex-col">
      {/* ─── Decorative Background Orbs ─── */}
      <FloatingOrb
        className="w-[600px] h-[600px] opacity-[0.06] blur-[100px]"
        style={{
          background: 'radial-gradient(circle, #2563eb 0%, transparent 70%)',
          top: '-200px',
          right: '-150px',
          animation: 'orb-drift-a 18s ease-in-out infinite',
        }}
      />
      <FloatingOrb
        className="w-[500px] h-[500px] opacity-[0.05] blur-[90px]"
        style={{
          background: 'radial-gradient(circle, #0f766e 0%, transparent 70%)',
          bottom: '-180px',
          left: '-120px',
          animation: 'orb-drift-b 22s ease-in-out infinite',
        }}
      />
      <FloatingOrb
        className="w-[300px] h-[300px] opacity-[0.04] blur-[70px]"
        style={{
          background: 'radial-gradient(circle, #2563eb 0%, transparent 70%)',
          top: '40%',
          left: '35%',
          animation: 'orb-drift-c 14s ease-in-out infinite',
        }}
      />

      {/* ─── Top Nav Bar ─── */}
      <nav className="relative z-10 flex items-center justify-between max-w-7xl mx-auto w-full px-6 sm:px-8 pt-6 sm:pt-8">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-primary flex items-center justify-center shadow-sm">
            <span className="font-heading font-extrabold text-white text-xs tracking-tighter">UC</span>
          </div>
          <span className="font-heading font-bold text-fg-primary text-sm tracking-wide">UCDS</span>
        </div>

        {/* Nav pill */}
        <div className="hidden sm:flex items-center gap-1 bg-bg-surface border border-border-main rounded-full px-2 py-1.5 text-xs font-heading font-medium text-fg-muted">
          <span className="px-3 py-1 rounded-full bg-white text-fg-primary shadow-sm">Home</span>
          <Link
            href="/competition"
            className="px-3 py-1 rounded-full hover:text-fg-primary hover:bg-bg-surface-hover transition-colors duration-200"
          >
            Competition
          </Link>
          <Link
            href="/ukm"
            className="px-3 py-1 rounded-full hover:text-fg-primary hover:bg-bg-surface-hover transition-colors duration-200"
          >
            UKM UCDS
          </Link>
        </div>
      </nav>

      {/* ─── Hero Section ─── */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 sm:px-8 pt-16 pb-8 text-center">
        <div
          className="max-w-3xl mx-auto"
          style={{ animation: 'fade-up 0.8s ease-out both' }}
        >
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary-light border border-brand-primary/15 text-brand-primary text-[11px] font-semibold tracking-widest uppercase mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
            Universitas Ciputra · Surabaya
          </div>

          {/* Main Headline */}
          <h1 className="font-heading text-5xl sm:text-6xl md:text-7xl font-extrabold text-fg-primary tracking-tight leading-[1.08] mb-6">
            Where Ideas{' '}
            <span
              className="relative inline-block"
              style={{
                background: 'linear-gradient(135deg, #2563eb 0%, #0f766e 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Meet Debate
            </span>
          </h1>

          {/* Subheadline */}
          <p className="font-body text-lg sm:text-xl text-fg-secondary leading-relaxed max-w-xl mx-auto mb-4">
            Portal resmi <span className="font-semibold text-fg-primary">UKM Debate Society</span> Universitas Ciputra.
            Eksplorasi lomba debat terbuka atau akses dashboard eksklusif anggota.
          </p>

          {/* Scroll hint */}
          <p className="font-body text-sm text-fg-muted">
            Pilih salah satu di bawah untuk memulai ↓
          </p>
        </div>
      </section>

      {/* ─── Two-Path Cards ─── */}
      <section
        className="relative z-10 w-full max-w-5xl mx-auto px-6 sm:px-8 pb-16 sm:pb-24"
        style={{ animation: 'fade-up 0.8s 0.2s ease-out both' }}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {/* Card 1: Competition */}
          <SplashCard
            href="/competition"
            label="Competition"
            sublabel="Publik · Terbuka"
            description="Lihat kalender event lomba debat, detail kompetisi, jadwal pertandingan, dan pendaftaran — tanpa perlu login. Tersedia untuk semua orang."
            accent="blue"
            decorLines={true}
            icon={<TrophyIcon />}
          />

          {/* Card 2: UKM UCDS */}
          <SplashCard
            href="/ukm"
            label="UKM UCDS"
            sublabel="Anggota · Login"
            description="Area eksklusif anggota aktif UKM UCDS. Akses sistem Home League, jadwal latihan mingguan, dan konten khusus dari admin."
            accent="teal"
            decorLines={true}
            icon={<ShieldIcon />}
          />
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="relative z-10 border-t border-border-main px-6 sm:px-8 py-5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-fg-muted">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society</span>
          <span className="hidden sm:inline">·</span>
          <span>Built with precision · Powered by next-gen debate</span>
        </div>
      </footer>

      {/* ─── Keyframe Animations (inline style tag) ─── */}
      <style>{`
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes orb-drift-a {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(-30px, 20px) scale(1.05); }
          66%       { transform: translate(20px, -15px) scale(0.97); }
        }
        @keyframes orb-drift-b {
          0%, 100% { transform: translate(0, 0) scale(1); }
          40%       { transform: translate(25px, -20px) scale(1.04); }
          70%       { transform: translate(-15px, 10px) scale(0.98); }
        }
        @keyframes orb-drift-c {
          0%, 100% { transform: translate(0, 0); }
          50%       { transform: translate(15px, -10px); }
        }
        @keyframes ripple {
          0%   { transform: scale(1);   opacity: 0.5; }
          100% { transform: scale(60);  opacity: 0;   }
        }
      `}</style>
    </main>
  );
}
