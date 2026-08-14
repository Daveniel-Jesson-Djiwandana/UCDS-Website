import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { verifyAdmin } from '@/app/ukm/admin/members/actions';
import { getAdminDashboardStats } from './actions';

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
    <main className="min-h-screen bg-bg-main pb-16">
      {/* ─── Top Nav ─── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-border-main">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/ukm/dashboard"
              className="flex items-center gap-2 text-fg-muted hover:text-fg-primary font-heading font-medium text-sm transition-colors duration-200 group"
            >
              <svg className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Member Dashboard
            </Link>
            <span className="text-border-hover">/</span>
            <span className="font-heading font-semibold text-sm text-fg-primary">Admin Panel</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-body text-xs text-fg-muted hidden sm:inline">
              Log masuk sebagai <strong>{adminProfile.full_name}</strong>
            </span>
            <span className="px-3 py-1 rounded-full bg-brand-primary-light border border-brand-primary/20 text-brand-primary text-xs font-heading font-semibold">
              Admin Mode
            </span>
          </div>
        </div>
      </nav>

      {/* ─── Hero Section ─── */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 pt-10 pb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary-light border border-brand-primary/20 text-brand-primary text-[11px] font-semibold tracking-widest uppercase mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
          Pusat Kendali Sistem UKM
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-2">
          Admin Panel<span className="text-brand-primary">.</span>
        </h1>
        <p className="font-body text-base text-fg-secondary max-w-xl leading-relaxed">
          Pusat manajemen anggota, sesi mingguan Home League, pengumuman quiz, serta kalender kompetisi UCDS.
        </p>
      </section>

      {/* ─── Stats Banner ─── */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 mb-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-5 rounded-3xl bg-white border border-border-main shadow-custom-sm">
          <div className="p-3">
            <span className="font-body text-xs text-fg-muted block mb-1">Anggota Aktif</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading font-extrabold text-2xl text-fg-primary">{stats.activeMembers}</span>
              <span className="font-body text-xs text-fg-muted">/ {stats.totalMembers} total</span>
            </div>
          </div>

          <div className="p-3 border-l border-border-main">
            <span className="font-body text-xs text-fg-muted block mb-1">Sesi Published</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading font-extrabold text-2xl text-brand-secondary">{stats.publishedSessions}</span>
              <span className="font-body text-xs text-fg-muted">/ {stats.totalSessions} sesi</span>
            </div>
          </div>

          <div className="p-3 border-l border-border-main col-span-2 sm:col-span-1">
            <span className="font-body text-xs text-fg-muted block mb-1">Pengumuman Aktif</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading font-extrabold text-2xl text-brand-primary">{stats.activeAnnouncements}</span>
              <span className="font-body text-xs text-fg-muted">/ {stats.totalAnnouncements} total</span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 sm:px-8 border-t border-border-main py-2" />

      {/* ─── Cards Grid Navigation ─── */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 py-6">
        <h2 className="font-heading text-lg font-bold text-fg-primary mb-4">
          Modul Manajemen
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Kelola Anggota */}
          <Link
            href="/ukm/admin/members"
            className="group rounded-3xl border border-border-main bg-white p-6 shadow-custom-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-brand-primary/40 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200/80 text-blue-600 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                  👥
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-heading font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {stats.activeMembers} Member Aktif
                </span>
              </div>
              <h3 className="font-heading font-extrabold text-xl text-fg-primary mb-1.5 group-hover:text-brand-primary transition-colors">
                Kelola Anggota
              </h3>
              <p className="font-body text-sm text-fg-secondary leading-relaxed mb-4">
                Atur status partisipasi aktif / non-aktif anggota di Home League UCDS, cari profil, dan kelola akun anggota.
              </p>
            </div>
            <div className="flex items-center text-xs font-heading font-semibold text-brand-primary group-hover:translate-x-1 transition-transform">
              <span>Buka Kelola Anggota</span>
              <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </Link>

          {/* Card 2: Kelola Sesi Mingguan */}
          <Link
            href="/ukm/admin/sessions"
            className="group rounded-3xl border border-border-main bg-white p-6 shadow-custom-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-brand-secondary/40 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200/80 text-teal-600 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                  🗓️
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-heading font-bold bg-teal-50 text-teal-700 border border-teal-200">
                  {stats.publishedSessions} Sesi Published
                </span>
              </div>
              <h3 className="font-heading font-extrabold text-xl text-fg-primary mb-1.5 group-hover:text-brand-secondary transition-colors">
                Kelola Sesi Mingguan
              </h3>
              <p className="font-body text-sm text-fg-secondary leading-relaxed mb-4">
                Buat sesi Home League baru, kelola daftar hadir/absensi, generate rolling role BP otomatis, dan publish.
              </p>
            </div>
            <div className="flex items-center text-xs font-heading font-semibold text-brand-secondary group-hover:translate-x-1 transition-transform">
              <span>Buka Kelola Sesi</span>
              <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </Link>

          {/* Card 3: Kelola Pengumuman & Quiz */}
          <Link
            href="/ukm/admin/announcements"
            className="group rounded-3xl border border-border-main bg-white p-6 shadow-custom-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-purple-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200/80 text-purple-600 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                  📢
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-heading font-bold bg-purple-50 text-purple-700 border border-purple-200">
                  {stats.activeAnnouncements} Pengumuman Aktif
                </span>
              </div>
              <h3 className="font-heading font-extrabold text-xl text-fg-primary mb-1.5 group-hover:text-purple-700 transition-colors">
                Kelola Pengumuman & Quiz
              </h3>
              <p className="font-body text-sm text-fg-secondary leading-relaxed mb-4">
                Tambah, edit, atau nonaktifkan pengumuman quiz rulebook, materi latihan, dan tautan aktivitas anggota UKM.
              </p>
            </div>
            <div className="flex items-center text-xs font-heading font-semibold text-purple-700 group-hover:translate-x-1 transition-transform">
              <span>Buka Kelola Pengumuman</span>
              <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </Link>

          {/* Card 4: Kelola Competition */}
          <Link
            href="/competition"
            className="group rounded-3xl border border-border-main bg-white p-6 shadow-custom-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-amber-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                  🏆
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-heading font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  Modul Publik & Admin
                </span>
              </div>
              <h3 className="font-heading font-extrabold text-xl text-fg-primary mb-1.5 group-hover:text-amber-700 transition-colors">
                Kelola Competition
              </h3>
              <p className="font-body text-sm text-fg-secondary leading-relaxed mb-4">
                Kelola kalender event dan kompetisi debat terbuka UCDS. Tambah event baru, update deadline, dan atur detail lomba.
              </p>
            </div>
            <div className="flex items-center text-xs font-heading font-semibold text-amber-700 group-hover:translate-x-1 transition-transform">
              <span>Buka Halaman Competition</span>
              <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>
          </Link>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border-main px-6 sm:px-8 py-5 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-fg-muted">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society</span>
          <Link href="/ukm/dashboard" className="hover:text-fg-primary transition-colors duration-200 font-heading">
            ← Kembali ke Member Dashboard
          </Link>
        </div>
      </footer>
    </main>
  );
}
