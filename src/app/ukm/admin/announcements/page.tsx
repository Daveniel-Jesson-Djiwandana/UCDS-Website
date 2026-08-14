import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { verifyAdmin } from '@/app/ukm/admin/members/actions';
import { getAdminAnnouncements } from './actions';
import AnnouncementManager from '@/components/ukm/admin/AnnouncementManager';

export const metadata: Metadata = {
  title: 'Kelola Pengumuman & Quiz | Admin UCDS',
  description: 'Kelola pengumuman, quiz, dan materi untuk anggota UKM UCDS.',
};

export const dynamic = 'force-dynamic';

export default async function AdminAnnouncementsPage() {
  const adminProfile = await verifyAdmin();

  if (!adminProfile) {
    redirect('/ukm/dashboard');
  }

  const announcements = await getAdminAnnouncements();

  return (
    <main className="min-h-screen bg-bg-main">
      {/* ─── Top Nav ─── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-border-main">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-heading flex-wrap">
            <Link
              href="/ukm/admin"
              className="flex items-center gap-1 text-fg-muted hover:text-fg-primary transition-colors font-medium"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Admin Panel
            </Link>
            <span className="text-border-hover">/</span>
            <span className="font-semibold text-fg-primary">Kelola Pengumuman</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/ukm/dashboard"
              className="text-xs font-heading font-medium text-fg-muted hover:text-fg-primary transition-colors"
            >
              Member Dashboard →
            </Link>
            <span className="px-3 py-1 rounded-full bg-brand-primary-light border border-brand-primary/20 text-brand-primary text-xs font-heading font-semibold">
              Admin Mode
            </span>
          </div>
        </div>
      </nav>

      {/* ─── Header ─── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 pt-10 pb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secondary-light border border-brand-secondary/20 text-brand-secondary text-[11px] font-semibold tracking-widest uppercase mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary" />
          Quiz & Aktivitas UKM
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-2">
          Kelola Pengumuman<span className="text-brand-secondary">.</span>
        </h1>
        <p className="font-body text-base text-fg-secondary max-w-xl leading-relaxed">
          Buat dan atur pengumuman, quiz rulebook, atau tautan materi yang akan ditampilkan di dashboard seluruh anggota UKM UCDS.
        </p>
      </section>

      <div className="border-t border-border-main" />

      {/* ─── Main Content ─── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 py-8">
        <AnnouncementManager initialAnnouncements={announcements} />
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border-main px-6 sm:px-8 py-5 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-fg-muted">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society</span>
          <Link href="/ukm/admin" className="hover:text-fg-primary transition-colors duration-200">
            ← Kembali ke Admin Panel
          </Link>
        </div>
      </footer>
    </main>
  );
}
