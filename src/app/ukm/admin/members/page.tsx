import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { verifyAdmin, getAdminMembersList, getTeams } from './actions';
import MemberList from '@/components/ukm/admin/MemberList';

export const metadata: Metadata = {
  title: 'Kelola Anggota | Admin UCDS',
  description: 'Kelola status aktif/non-aktif anggota UKM UCDS untuk Home League.',
};

export const dynamic = 'force-dynamic';

export default async function AdminMembersPage() {
  const adminProfile = await verifyAdmin();

  // Route Guard: redirect non-admin to user dashboard
  if (!adminProfile) {
    redirect('/ukm/dashboard');
  }

  const [members, teams] = await Promise.all([
    getAdminMembersList(),
    getTeams(),
  ]);

  return (
    <main className="min-h-screen bg-bg-main">
      {/* ─── Top Nav ─── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-border-main">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-heading flex-wrap">
            <Link
              href="/ukm/admin"
              className="flex items-center gap-1 text-fg-muted hover:text-fg-primary font-medium transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Admin Panel
            </Link>
            <span className="text-border-hover">/</span>
            <span className="font-semibold text-fg-primary">Kelola Anggota</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-brand-primary-light border border-brand-primary/20 text-brand-primary text-xs font-heading font-semibold">
              Admin Mode
            </span>
          </div>
        </div>
      </nav>

      {/* ─── Header ─── */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 pt-10 pb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secondary-light border border-brand-secondary/20 text-brand-secondary text-[11px] font-semibold tracking-widest uppercase mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary" />
          Home League · Management
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-2">
          Kelola Anggota UKM<span className="text-brand-secondary">.</span>
        </h1>
        <p className="font-body text-base text-fg-secondary max-w-xl leading-relaxed">
          Tentukan anggota yang berstatus aktif dan kelompokkan ke dalam tim untuk diikutsertakan dalam sistem rolling Home League mingguan.
        </p>
      </section>

      {/* ─── Divider ─── */}
      <div className="border-t border-border-main" />

      {/* ─── Main Content (Client Component) ─── */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 py-8">
        <MemberList initialMembers={members} initialTeams={teams} />
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border-main px-6 sm:px-8 py-5 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-fg-muted">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society</span>
          <Link href="/ukm/dashboard" className="hover:text-fg-primary transition-colors duration-200">
            ← Kembali ke Dashboard
          </Link>
        </div>
      </footer>
    </main>
  );
}
