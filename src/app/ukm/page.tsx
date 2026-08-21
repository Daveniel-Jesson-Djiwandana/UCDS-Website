import Link from 'next/link';
import type { Metadata } from 'next';
import { getCurrentProfile } from './actions';
import {
  SparkleDoodle,
  SmallSparkle,
  CurvedArrow,
  DebateMotifEmblem,
  HandwrittenUnderline,
} from '@/components/handdrawn/Doodles';

export const metadata: Metadata = {
  title: 'UKM UCDS | Area Anggota',
  description:
    'Area eksklusif anggota UKM Universitas Ciputra Debate Society — login, dashboard, dan sistem Home League.',
};

export const dynamic = 'force-dynamic';

export default async function UKMPage() {
  const profile = await getCurrentProfile();

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex flex-col">

      {/* ─── NAVBAR ─── */}
      <nav className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b-2 border-[#18181B]/10">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-[#4B5563] hover:text-[#18181B] font-display font-semibold text-sm transition-colors duration-200 group"
          >
            <svg
              className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md overflow-hidden bg-white border border-[#18181B]/15 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/Logo UCDS 2027.jpeg"
                  alt="Logo UCDS"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <span>UCDS</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {profile ? (
              <Link
                href="/ukm/dashboard"
                className="px-5 py-2 rounded-full bg-[#FF5E36] text-white hover:bg-[#E84B25] border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] font-display font-bold text-sm transition-all duration-200 hover:-translate-y-0.5"
              >
                Buka Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/ukm/login"
                  className="px-5 py-2 rounded-full border-2 border-[#18181B] text-[#18181B] hover:bg-[#18181B] hover:text-white font-display font-bold text-sm transition-all duration-200 shadow-[2px_2px_0px_#18181B] hover:shadow-none"
                >
                  Login
                </Link>
                <Link
                  href="/ukm/register"
                  className="px-5 py-2 rounded-full bg-[#FF5E36] text-white hover:bg-[#E84B25] border-2 border-[#18181B] font-display font-bold text-sm transition-all duration-200 hover:-translate-y-0.5 shadow-[2px_2px_0px_#18181B] hover:shadow-none"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section className="relative flex-1 flex flex-col items-center justify-center px-6 sm:px-8 py-20 overflow-hidden">

        {/* Decorative background texture */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(circle, #18181B 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Floating doodles */}
        <span className="absolute top-16 left-8 sm:left-20 animate-float opacity-40" style={{ animationDelay: '0s' }}>
          <SparkleDoodle size={32} color="#FF5E36" />
        </span>
        <span className="absolute top-20 right-8 sm:right-24 animate-float opacity-35" style={{ animationDelay: '1.5s' }}>
          <SmallSparkle size={20} color="#FACC15" />
        </span>
        <span className="absolute bottom-24 left-10 sm:left-24 animate-float opacity-30" style={{ animationDelay: '2.5s' }}>
          <DebateMotifEmblem size={40} color="#18181B" accentColor="#FF5E36" />
        </span>
        <span className="absolute bottom-20 right-10 sm:right-20 animate-float opacity-40" style={{ animationDelay: '0.8s' }}>
          <SparkleDoodle size={24} color="#FF5E36" />
        </span>

        <div className="relative max-w-2xl text-center z-10">
          {/* Eyebrow */}
          <div className="flex items-center justify-center gap-2 mb-5">
            <SmallSparkle size={14} color="#FF5E36" />
            <span className="font-display font-bold text-[10px] uppercase tracking-[0.2em] text-[#FF5E36]">
              Area Member · Khusus Anggota UCDS
            </span>
            <SmallSparkle size={14} color="#FF5E36" />
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#18181B] tracking-tight leading-tight mb-4">
            Platform{' '}
            <span className="relative inline-block">
              <span className="font-handwritten" style={{ color: '#FF5E36' }}>Digital</span>
              <HandwrittenUnderline width={140} color="#FACC15" className="absolute -bottom-1 left-0" />
            </span>
            {' '}UCDS
          </h1>

          <p className="font-body text-lg text-[#4B5563] leading-relaxed mb-8 max-w-lg mx-auto">
            Satu tempat untuk latihan rutin, jadwal sesi debat, Home League, dan seluruh kegiatan UKM Universitas Ciputra Debate Society.
          </p>

          {/* CTA Block */}
          {profile ? (
            <div className="relative inline-block">
              <Link
                href="/ukm/dashboard"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white border-2 border-[#18181B] font-display font-bold text-base transition-all duration-300 ease-out hover:-translate-y-1 shadow-[4px_4px_0px_#18181B]"
              >
                Buka Dashboard
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
              {/* Curved arrow doodle pointing to button */}
              <span className="absolute -right-12 -top-8 rotate-[30deg] opacity-70">
                <CurvedArrow size={36} color="#FF5E36" />
              </span>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3.5 justify-center items-center">
              {/* Primary CTA */}
              <div className="relative">
                <Link
                  href="/ukm/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white border-2 border-[#18181B] font-display font-bold text-base transition-all duration-300 ease-out hover:-translate-y-1 shadow-[4px_4px_0px_#18181B]"
                >
                  Daftar Sekarang
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
                {/* Arrow pointing down-right toward "Daftar" */}
                <span className="absolute -right-10 -bottom-7 opacity-60 rotate-[15deg]">
                  <SmallSparkle size={16} color="#FF5E36" />
                </span>
              </div>

              {/* Secondary CTA */}
              <Link
                href="/ukm/login"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full border-2 border-[#18181B] text-[#18181B] hover:bg-[#18181B] hover:text-white font-display font-bold text-base transition-all duration-200 shadow-[3px_3px_0px_#18181B] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]"
              >
                Sudah punya akun? Login
              </Link>
            </div>
          )}
        </div>

        {/* Wave bottom */}
        <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none pointer-events-none">
          <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full" preserveAspectRatio="none">
            <path d="M0 20 C360 40 720 0 1080 20 C1260 30 1380 14 1440 20 L1440 40 L0 40 Z" fill="#F4EFE6" />
          </svg>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t-2 border-[#18181B]/10 bg-[#18181B] px-6 sm:px-8 py-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-body text-xs text-white/40">
            © {new Date().getFullYear()} Universitas Ciputra Debate Society
          </span>
          <Link
            href="/"
            className="font-display font-semibold text-xs text-white/60 hover:text-white transition-colors duration-200"
          >
            ← Kembali ke Beranda
          </Link>
        </div>
      </footer>
    </main>
  );
}
