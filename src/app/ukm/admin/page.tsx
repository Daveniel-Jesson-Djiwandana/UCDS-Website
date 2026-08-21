import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { verifyAdmin } from '@/app/ukm/admin/members/actions';
import { getAdminDashboardStats } from './actions';
import { SmallSparkle } from '@/components/handdrawn/Doodles';

export const metadata: Metadata = {
  title: 'Admin Panel | UKM UCDS',
  description: 'Pusat kendali dan manajemen sistem UKM Universitas Ciputra Debate Society.',
};

export const dynamic = 'force-dynamic';

export default async function AdminDashboardIndexPage() {
  const adminProfile = await verifyAdmin();

  if (!adminProfile) {
    redirect('/ukm/dashboard');
  }

  const stats = await getAdminDashboardStats();

  return (
    <main className="min-h-screen bg-[#FAF8F5] pb-16">
      {/* ─── Top Nav ─── */}
      <nav className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b-2 border-[#18181B]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/ukm/dashboard"
              className="flex items-center gap-1.5 text-[#4B5563] hover:text-[#18181B] font-display font-medium text-xs sm:text-sm transition-colors duration-200 group shrink-0"
            >
              <svg className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              <span className="hidden sm:inline">Member Dashboard</span>
              <span className="sm:hidden">Dashboard</span>
            </Link>
            <span className="text-[#18181B]/30 text-sm">/</span>
            <span className="font-display font-bold text-xs sm:text-sm text-[#18181B] truncate">Admin Panel</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-body text-xs text-[#4B5563] hidden md:inline">
              {adminProfile.full_name}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#FFF2EE] border-2 border-[#FF5E36] text-[#FF5E36] text-[10px] font-display font-bold uppercase tracking-wider">
              Admin
            </span>
          </div>
        </div>
      </nav>

      {/* ─── Hero Section ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-6">
        <div className="flex items-center gap-2 mb-4">
          <SmallSparkle size={13} color="#FF5E36" />
          <span className="font-display font-bold text-[10px] uppercase tracking-[0.2em] text-[#FF5E36]">
            Pusat Kendali · UCDS Admin
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight mb-2">
          Admin Panel<span className="text-[#FF5E36]">.</span>
        </h1>
        <p className="font-body text-sm sm:text-base text-[#4B5563] max-w-xl leading-relaxed">
          Pusat manajemen anggota, sesi mingguan Home League, pengumuman quiz, serta kalender kompetisi UCDS.
        </p>
      </section>

      {/* ─── Stats Banner ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="grid grid-cols-3 gap-3 sm:gap-4 p-4 sm:p-5 bg-white border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] rounded-2xl">
          <div className="p-2 sm:p-3">
            <span className="font-body text-[10px] sm:text-xs text-[#4B5563] block mb-0.5">Anggota Aktif</span>
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="font-display font-extrabold text-xl sm:text-2xl text-[#18181B]">{stats.activeMembers}</span>
              <span className="font-body text-[10px] sm:text-xs text-[#4B5563]">/ {stats.totalMembers}</span>
            </div>
          </div>

          <div className="p-2 sm:p-3 border-l-2 border-[#18181B]/10">
            <span className="font-body text-[10px] sm:text-xs text-[#4B5563] block mb-0.5">Sesi Published</span>
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="font-display font-extrabold text-xl sm:text-2xl text-[#0D9488]">{stats.publishedSessions}</span>
              <span className="font-body text-[10px] sm:text-xs text-[#4B5563]">/ {stats.totalSessions}</span>
            </div>
          </div>

          <div className="p-2 sm:p-3 border-l-2 border-[#18181B]/10">
            <span className="font-body text-[10px] sm:text-xs text-[#4B5563] block mb-0.5">Pengumuman</span>
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="font-display font-extrabold text-xl sm:text-2xl text-[#FF5E36]">{stats.activeAnnouncements}</span>
              <span className="font-body text-[10px] sm:text-xs text-[#4B5563]">/ {stats.totalAnnouncements}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Cards Grid Navigation ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <h2 className="font-display text-base sm:text-lg font-bold text-[#18181B] mb-4 flex items-center gap-2">
          <span className="w-1 h-5 rounded-full bg-[#FF5E36] inline-block" />
          Modul Manajemen
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {/* Card 1: Kelola Anggota */}
          <Link
            href="/ukm/admin/members"
            className="group bg-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 min-h-[160px]"
          >
            <div>
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#EFF6FF] border-2 border-[#18181B] text-[#2563EB] flex items-center justify-center text-lg sm:text-xl font-bold group-hover:scale-105 transition-transform shrink-0">
                  👥
                </div>
                <span className="px-2 py-1 rounded-full text-[10px] font-display font-bold bg-[#EFF6FF] text-[#2563EB] border border-[#2563EB]/30">
                  {stats.activeMembers} Aktif
                </span>
              </div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-[#18181B] mb-1">
                Kelola Anggota
              </h3>
              <p className="font-body text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                Atur status aktif/non-aktif, kelompokkan ke dalam tim, dan kelola peran akun anggota.
              </p>
            </div>
            <div className="flex items-center text-xs font-display font-bold text-[#FF5E36] mt-3 group-hover:translate-x-1 transition-transform">
              <span>Buka Kelola Anggota</span>
              <svg className="w-3.5 h-3.5 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </Link>

          {/* Card 2: Kelola Sesi Mingguan */}
          <Link
            href="/ukm/admin/sessions"
            className="group bg-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 min-h-[160px]"
          >
            <div>
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#F0FDFA] border-2 border-[#18181B] text-[#0D9488] flex items-center justify-center text-lg sm:text-xl font-bold group-hover:scale-105 transition-transform shrink-0">
                  🗓️
                </div>
                <span className="px-2 py-1 rounded-full text-[10px] font-display font-bold bg-[#F0FDFA] text-[#0D9488] border border-[#0D9488]/30">
                  {stats.publishedSessions} Published
                </span>
              </div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-[#18181B] mb-1">
                Kelola Sesi Mingguan
              </h3>
              <p className="font-body text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                Buat sesi Home League baru, generate rolling BP otomatis, override manual, dan publish.
              </p>
            </div>
            <div className="flex items-center text-xs font-display font-bold text-[#FF5E36] mt-3 group-hover:translate-x-1 transition-transform">
              <span>Buka Kelola Sesi</span>
              <svg className="w-3.5 h-3.5 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </Link>

          {/* Card 3: Kelola Pengumuman & Quiz */}
          <Link
            href="/ukm/admin/announcements"
            className="group bg-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 min-h-[160px]"
          >
            <div>
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#FFF7ED] border-2 border-[#18181B] text-[#FF5E36] flex items-center justify-center text-lg sm:text-xl font-bold group-hover:scale-105 transition-transform shrink-0">
                  📢
                </div>
                <span className="px-2 py-1 rounded-full text-[10px] font-display font-bold bg-[#FFF2EE] text-[#FF5E36] border border-[#FF5E36]/30">
                  {stats.activeAnnouncements} Aktif
                </span>
              </div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-[#18181B] mb-1">
                Kelola Pengumuman & Quiz
              </h3>
              <p className="font-body text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                Tambah, edit, atau nonaktifkan pengumuman quiz dan materi aktivitas anggota UKM.
              </p>
            </div>
            <div className="flex items-center text-xs font-display font-bold text-[#FF5E36] mt-3 group-hover:translate-x-1 transition-transform">
              <span>Buka Kelola Pengumuman</span>
              <svg className="w-3.5 h-3.5 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </Link>

          {/* Card 4: Kelola Competition */}
          <Link
            href="/competition"
            className="group bg-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 min-h-[160px]"
          >
            <div>
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#FEFCE8] border-2 border-[#18181B] text-[#D97706] flex items-center justify-center text-lg sm:text-xl font-bold group-hover:scale-105 transition-transform shrink-0">
                  🏆
                </div>
                <span className="px-2 py-1 rounded-full text-[10px] font-display font-bold bg-[#FEFCE8] text-[#D97706] border border-[#D97706]/30">
                  Publik & Admin
                </span>
              </div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-[#18181B] mb-1">
                Kelola Competition
              </h3>
              <p className="font-body text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                Kelola kalender event dan kompetisi debat terbuka UCDS, tambah event baru, update deadline.
              </p>
            </div>
            <div className="flex items-center text-xs font-display font-bold text-[#FF5E36] mt-3 group-hover:translate-x-1 transition-transform">
              <span>Buka Halaman Competition</span>
              <svg className="w-3.5 h-3.5 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </Link>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t-2 border-[#18181B]/10 px-4 sm:px-6 lg:px-8 py-5 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-[#4B5563]">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society</span>
          <Link href="/ukm/dashboard" className="hover:text-[#18181B] font-display font-semibold transition-colors duration-200">
            ← Kembali ke Member Dashboard
          </Link>
        </div>
      </footer>
    </main>
  );
}
