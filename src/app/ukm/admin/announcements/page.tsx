import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { verifyAdmin } from '@/app/ukm/admin/members/actions';
import { getAdminAnnouncements } from './actions';
import AnnouncementManager from '@/components/ukm/admin/AnnouncementManager';
import { SmallSparkle } from '@/components/handdrawn/Doodles';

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
    <main className="min-h-screen bg-[#FAF8F5] pb-16">
      {/* ─── Top Nav ─── */}
      <nav className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b-2 border-[#18181B]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-display flex-wrap min-w-0">
            <Link
              href="/ukm/admin"
              className="flex items-center gap-1 text-[#4B5563] hover:text-[#18181B] transition-colors font-semibold shrink-0"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Admin Panel
            </Link>
            <span className="text-[#18181B]/30">/</span>
            <span className="font-bold text-[#18181B] truncate">Kelola Pengumuman</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/ukm/dashboard"
              className="text-xs font-display font-semibold text-[#4B5563] hover:text-[#18181B] transition-colors hidden sm:inline"
            >
              Member Dashboard →
            </Link>
            <span className="px-2.5 py-1 rounded-full bg-[#FFF2EE] border-2 border-[#FF5E36] text-[#FF5E36] text-[10px] font-display font-bold uppercase tracking-wider">
              Admin Mode
            </span>
          </div>
        </div>
      </nav>

      {/* ─── Header ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-6">
        <div className="flex items-center gap-2 mb-4">
          <SmallSparkle size={13} color="#FF5E36" />
          <span className="font-display font-bold text-[10px] uppercase tracking-[0.2em] text-[#FF5E36]">
            Quiz & Aktivitas UKM
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight mb-2">
          Kelola Pengumuman<span className="text-[#FF5E36]">.</span>
        </h1>
        <p className="font-body text-sm sm:text-base text-[#4B5563] max-w-xl leading-relaxed">
          Buat dan atur pengumuman, quiz rulebook, atau tautan materi yang akan ditampilkan di dashboard seluruh anggota UKM UCDS.
        </p>
      </section>

      {/* ─── Divider ─── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-t-2 border-[#18181B]/10" />
      </div>

      {/* ─── Main Content ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <AnnouncementManager initialAnnouncements={announcements} />
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t-2 border-[#18181B]/10 px-4 sm:px-6 lg:px-8 py-5 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-[#4B5563]">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society</span>
          <Link href="/ukm/admin" className="hover:text-[#18181B] font-display font-semibold transition-colors duration-200">
            ← Kembali ke Admin Panel
          </Link>
        </div>
      </footer>
    </main>
  );
}
