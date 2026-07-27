import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'UKM UCDS | Member Area',
  description:
    'Area eksklusif anggota UKM Universitas Ciputra Debate Society — login, dashboard, dan sistem Home League.',
};

export default function UKMPage() {
  return (
    <main className="min-h-screen bg-bg-main flex flex-col items-center justify-center px-6 py-24 text-center">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-fg-muted hover:text-fg-primary font-body text-sm transition-colors duration-200 mb-12 group"
      >
        <svg
          className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Kembali ke halaman utama
      </Link>

      {/* Icon */}
      <div className="w-16 h-16 rounded-2xl bg-brand-secondary-light flex items-center justify-center text-brand-secondary mb-8 mx-auto">
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      </div>

      {/* Badge */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secondary-light border border-brand-secondary/20 text-brand-secondary text-[11px] font-semibold tracking-widest uppercase mb-6">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary" />
        Segera Hadir · Fase 2
      </div>

      <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-fg-primary tracking-tight mb-4">
        UKM UCDS
      </h1>
      <p className="font-body text-lg text-fg-secondary max-w-md leading-relaxed">
        Area anggota eksklusif UKM sedang dalam pengembangan.
        Login, register, dan dashboard Home League akan tersedia setelah Fase 2 selesai.
      </p>
    </main>
  );
}
