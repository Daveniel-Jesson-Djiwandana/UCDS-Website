import Link from 'next/link';
import type { Metadata } from 'next';
import { getCurrentProfile } from './actions';

export const metadata: Metadata = {
  title: 'UKM UCDS | Member Area',
  description:
    'Area eksklusif anggota UKM Universitas Ciputra Debate Society — login, dashboard, dan sistem Home League.',
};

export const dynamic = 'force-dynamic';

export default async function UKMPage() {
  const profile = await getCurrentProfile();

  return (
    <main className="min-h-screen bg-bg-main flex flex-col">
      {/* ─── Subtle BG orb ─── */}
      <div
        className="fixed top-0 right-0 w-[700px] h-[600px] opacity-[0.04] blur-[100px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, #0f766e 0%, transparent 70%)' }}
      />

      {/* ─── Nav ─── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-border-main">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-fg-muted hover:text-fg-primary font-heading font-medium text-sm transition-colors duration-200 group"
          >
            <svg className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            UCDS
          </Link>

          <div className="flex items-center gap-2">
            {profile ? (
              <Link
                href="/ukm/dashboard"
                className="px-4 py-2 rounded-xl bg-brand-secondary text-white font-heading font-semibold text-sm hover:bg-brand-secondary-hover transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                Buka Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/ukm/login"
                  className="px-4 py-2 rounded-xl border border-border-main text-fg-secondary hover:text-fg-primary hover:border-border-hover font-heading font-medium text-sm transition-all duration-200"
                >
                  Login
                </Link>
                <Link
                  href="/ukm/register"
                  className="px-4 py-2 rounded-xl bg-brand-secondary text-white font-heading font-semibold text-sm hover:bg-brand-secondary-hover transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="relative flex-1 flex items-center justify-center px-6 sm:px-8 py-20">
        <div className="max-w-2xl text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secondary-light border border-brand-secondary/20 text-brand-secondary text-[11px] font-semibold tracking-widest uppercase mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary" />
            Member Area · Khusus Anggota
          </div>

          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold text-fg-primary tracking-tight leading-tight mb-5">
            UKM{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, #0f766e, #2563eb)' }}
            >
              UCDS
            </span>
          </h1>

          <p className="font-body text-lg text-fg-secondary leading-relaxed mb-8 max-w-lg mx-auto">
            Platform digital anggota Universitas Ciputra Debate Society — tempat berkumpul, berlatih, dan berdebat bersama.
          </p>

          {/* CTA */}
          {profile ? (
            <Link
              href="/ukm/dashboard"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-brand-secondary hover:bg-brand-secondary-hover text-white font-heading font-bold text-base transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl"
            >
              Buka Dashboard
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/ukm/register"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-brand-secondary hover:bg-brand-secondary-hover text-white font-heading font-bold text-base transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl"
              >
                Daftar Sekarang
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/ukm/login"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl border border-border-main hover:border-border-hover bg-white text-fg-primary font-heading font-semibold text-base transition-all duration-200 hover:shadow-md"
              >
                Sudah punya akun? Login
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border-main px-6 sm:px-8 py-5">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-fg-muted">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society</span>
          <Link href="/" className="hover:text-fg-primary transition-colors duration-200">← Kembali ke Beranda</Link>
        </div>
      </footer>
    </main>
  );
}
