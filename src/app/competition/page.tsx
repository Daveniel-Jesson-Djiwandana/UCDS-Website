import Link from 'next/link';
import type { Metadata } from 'next';
import { fetchCompetitions, getAdminSession } from './actions';
import CompetitionList from '@/components/competition/CompetitionList';

export const metadata: Metadata = {
  title: 'Competition | UCDS',
  description:
    'Kalender event dan informasi lomba debat terbuka dari Universitas Ciputra Debate Society. Temukan kompetisi debat nasional dan daftarkan tim Anda.',
};

// Opt into dynamic rendering so admin session + fresh data always shows
export const dynamic = 'force-dynamic';

export default async function CompetitionPage() {
  const [competitions, adminUser] = await Promise.all([
    fetchCompetitions(),
    getAdminSession(),
  ]);

  return (
    <main className="min-h-screen bg-bg-main">
      {/* ─── Top Nav ─── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-border-main">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-14 flex items-center justify-between gap-4">
          {/* Back to home */}
          <Link
            href="/"
            className="flex items-center gap-2 text-fg-muted hover:text-fg-primary font-heading font-medium text-sm transition-colors duration-200 group"
          >
            <svg
              className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            UCDS
          </Link>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 font-body text-sm text-fg-muted">
            <span className="text-fg-muted">Competition</span>
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden bg-bg-main pt-14 pb-12 px-6 sm:px-8">
        {/* Subtle background orb */}
        <div
          className="absolute top-0 right-0 w-[500px] h-[400px] opacity-[0.05] blur-[80px] pointer-events-none"
          style={{ background: 'radial-gradient(circle, #2563eb 0%, transparent 70%)' }}
        />

        <div className="relative max-w-7xl mx-auto">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary-light border border-brand-primary/15 text-brand-primary text-[11px] font-semibold tracking-widest uppercase mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
            Open to Public · No Login Required
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-fg-primary tracking-tight leading-tight mb-3">
                Competition
                <span className="text-brand-primary">.</span>
              </h1>
              <p className="font-body text-lg text-fg-secondary leading-relaxed max-w-2xl">
                Daftar event lomba debat yang diikuti atau diselenggarakan oleh UCDS.
                Klik kartu event untuk detail lengkap dan link pendaftaran.
              </p>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-6 flex-shrink-0">
              <div className="text-center">
                <span className="font-heading font-extrabold text-3xl text-brand-primary block">
                  {competitions.filter(c => c.status === 'upcoming' || c.status === 'ongoing').length}
                </span>
                <span className="font-body text-xs text-fg-muted">Active Events</span>
              </div>
              <div className="w-px h-10 bg-border-main" />
              <div className="text-center">
                <span className="font-heading font-extrabold text-3xl text-fg-primary block">
                  {competitions.length}
                </span>
                <span className="font-body text-xs text-fg-muted">Total Events</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Divider ─── */}
      <div className="border-t border-border-main" />

      {/* ─── Competition List (Client Component) ─── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-10">
        <CompetitionList
          competitions={competitions}
          initialAdminEmail={adminUser?.email ?? null}
        />
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border-main px-6 sm:px-8 py-5 mt-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-fg-muted">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society</span>
          <Link href="/" className="hover:text-fg-primary transition-colors duration-200">← Kembali ke Beranda</Link>
        </div>
      </footer>
    </main>
  );
}
