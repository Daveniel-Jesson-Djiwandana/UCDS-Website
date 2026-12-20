import Link from 'next/link';
import type { Metadata } from 'next';
import { fetchCompetitions, getAdminSession } from './actions';
import CompetitionList from '@/components/competition/CompetitionList';
import FeaturedEvent from '@/components/competition/FeaturedEvent';
import { pickFeatured } from '@/lib/competition-utils';
import type { Competition } from '@/lib/types';
import { SmallSparkle, DebateMotifEmblem, HandwrittenUnderline } from '@/components/handdrawn/Doodles';

export const metadata: Metadata = {
  title: 'Kompetisi Debat | UCDS',
  description:
    'Kalender event dan informasi lomba debat terbuka dari Universitas Ciputra Debate Society. Temukan kompetisi debat nasional dan daftarkan tim Anda.',
};

export const dynamic = 'force-dynamic';

export default async function CompetitionPage() {
  const [competitions, adminUser] = await Promise.all([
    fetchCompetitions(),
    getAdminSession(),
  ]);

  const featured = pickFeatured(competitions as Competition[]);

  const activeCount = competitions.filter(
    (c) => c.status === 'upcoming' || c.status === 'ongoing'
  ).length;

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex flex-col">

      {/* ─── NAVBAR ─── */}
      <nav className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b-2 border-[#18181B]/8">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-4">

          {/* Back to home */}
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
                  src="/images/Logo UCDS 2027.png"
                  alt="Logo UCDS"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <span>UCDS</span>
            </div>
          </Link>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 font-display font-semibold text-sm text-[#4B5563]">
            <SmallSparkle size={12} color="#FF5E36" className="opacity-60" />
            <span>Kompetisi Debat</span>
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section className="relative overflow-hidden bg-[#FAF8F5] pt-14 pb-10 px-6 sm:px-8">
        <div className="relative max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8">

            {/* Left — Headline */}
            <div>
              {/* Eyebrow */}
              <div className="flex items-center gap-2 mb-4">
                <SmallSparkle size={14} color="#FF5E36" />
                <span className="font-display font-bold text-[11px] uppercase tracking-[0.18em] text-[#4B5563]">
                  Terbuka untuk Publik · Tanpa Login
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#18181B] tracking-tight leading-tight mb-3">
                Kalender{' '}
                <span className="relative inline-block">
                  <span className="font-handwritten" style={{ color: '#FF5E36' }}>Kompetisi</span>
                  <HandwrittenUnderline width={180} color="#FACC15" className="absolute -bottom-1 left-0" />
                </span>
              </h1>
              <p className="font-body text-lg text-[#4B5563] leading-relaxed max-w-xl">
                Lomba debat yang diselenggarakan atau diikuti UCDS — lengkap dengan
                poster, jadwal registrasi, dan link pendaftaran.
              </p>
            </div>

            {/* Right — Stats */}
            <div className="relative flex items-center gap-6 flex-shrink-0 self-start sm:self-auto bg-[#FEFCE8] border-2 border-[#18181B] rounded-2xl px-6 py-4 rotate-[2deg] shadow-[4px_4px_0_0_#18181B]">
              <div className="text-center">
                <span className="font-display font-extrabold text-3xl text-[#FF5E36] block">
                  {activeCount}
                </span>
                <span className="font-body text-xs text-[#4B5563]">Event Aktif</span>
              </div>
              <div className="w-px h-10 bg-[#18181B]/15" />
              <div className="text-center">
                <span className="font-display font-extrabold text-3xl text-[#18181B] block">
                  {competitions.length}
                </span>
                <span className="font-body text-xs text-[#4B5563]">Total Event</span>
              </div>
              <DebateMotifEmblem size={32} color="#2563EB" accentColor="#FF5E36" className="opacity-70" />
            </div>
          </div>
        </div>
      </section>

      {/* Wave divider */}
      <div className="w-full overflow-hidden leading-none" style={{ marginBottom: -1 }}>
        <svg viewBox="0 0 1440 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full" preserveAspectRatio="none">
          <path d="M0 16 C360 32 720 0 1080 16 C1260 24 1380 12 1440 16 L1440 32 L0 32 Z" fill="#F4EFE6" />
        </svg>
      </div>

      {/* ─── COMPETITION LIST ─── */}
      <section className="bg-[#F4EFE6] flex-1 px-6 sm:px-8 pt-10 pb-20">
        <div className="max-w-7xl mx-auto space-y-16">
          {featured && <FeaturedEvent competition={featured} />}
          <CompetitionList
            competitions={competitions}
            initialAdminEmail={adminUser?.email ?? null}
          />
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t-2 border-[#18181B]/8 bg-[#18181B] px-6 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-body text-xs text-white/40">
            © {new Date().getFullYear()} Universitas Ciputra Debate Society
          </span>
          <Link
            href="/"
            className="font-display font-semibold text-xs text-white/60 hover:text-white transition-colors duration-200 flex items-center gap-1"
          >
            ← Kembali ke Beranda
          </Link>
        </div>
      </footer>
    </main>
  );
}
