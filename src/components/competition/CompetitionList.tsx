'use client';

import { useState } from 'react';
import type { Competition, CompetitionStatus } from '@/lib/types';
import CompetitionCard from './CompetitionCard';
import CompetitionCalendar from './CompetitionCalendar';
import AdminLoginModal from './AdminLoginModal';
import CompetitionModal from './CompetitionModal';
import { adminSignOut } from '@/app/competition/actions';
import { SmallSparkle, DebateMotifEmblem } from '@/components/handdrawn/Doodles';

interface CompetitionListProps {
  competitions: Competition[];
  initialAdminEmail: string | null;
}

const FILTER_OPTIONS: { value: CompetitionStatus | 'all'; label: string }[] = [
  { value: 'all',      label: 'Semua' },
  { value: 'upcoming', label: 'Akan Datang' },
  { value: 'ongoing',  label: 'Berlangsung' },
  { value: 'closed',   label: 'Ditutup' },
  { value: 'past',     label: 'Selesai' },
];

export default function CompetitionList({ competitions, initialAdminEmail }: CompetitionListProps) {
  const [adminEmail, setAdminEmail] = useState<string | null>(initialAdminEmail);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showCompModal, setShowCompModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Competition | null>(null);
  const [filter, setFilter] = useState<CompetitionStatus | 'all'>('all');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Calendar stays the default view (Fase 6 requirement)
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  const isAdmin = !!adminEmail;

  const filtered =
    filter === 'all' ? competitions : competitions.filter((c) => c.status === filter);

  function openCreate() {
    setEditTarget(null);
    setShowCompModal(true);
  }

  function openEdit(c: Competition) {
    setEditTarget(c);
    setShowCompModal(true);
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    await adminSignOut();
    setAdminEmail(null);
    setIsLoggingOut(false);
  }

  return (
    <>
      {/* ─── Admin Banner ─── */}
      {isAdmin && (
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 rounded-3xl bg-[#F0FDFA] border-2 border-[#0D9488]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#0D9488] flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <span className="font-display font-bold text-sm text-[#0D9488]">Mode Admin Aktif</span>
              <span className="font-body text-xs text-[#0D9488]/70 block">{adminEmail}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={openCreate}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Tambah Event
            </button>
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-full border-2 border-[#0D9488]/30 text-[#0D9488] hover:bg-[#0D9488]/10 font-display font-bold text-xs transition-all duration-200 disabled:opacity-50"
            >
              {isLoggingOut ? 'Logout…' : 'Logout'}
            </button>
          </div>
        </div>
      )}

      {/* ─── Section heading + controls ─── */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <SmallSparkle size={14} color="#2563EB" />
            <span className="font-display font-bold text-[11px] uppercase tracking-[0.18em] text-[#4B5563]">
              Jadwal lengkap
            </span>
          </div>
          <h2 className="font-display font-extrabold text-3xl tracking-tight text-[#18181B]">
            Semua{' '}
            <span className="font-handwritten text-4xl text-[#2563EB]">event</span>
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Filters */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-display font-bold transition-all duration-200 border-2 ${
                  filter === opt.value
                    ? 'bg-[#18181B] text-white border-[#18181B]'
                    : 'bg-[#FFFDF9] text-[#4B5563] border-[#E5E0D8] hover:border-[#18181B] hover:text-[#18181B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* View switcher */}
          <div className="inline-flex p-1 rounded-full bg-[#FFFDF9] border-2 border-[#18181B] self-start">
            {([
              { v: 'calendar', label: 'Kalender', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
              { v: 'list', label: 'Daftar', icon: 'M4 6h16M4 12h16M4 18h10' },
            ] as const).map((o) => (
              <button
                key={o.v}
                onClick={() => setViewMode(o.v)}
                aria-pressed={viewMode === o.v}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full font-display font-bold text-xs transition-all duration-200 ${
                  viewMode === o.v ? 'bg-[#FF5E36] text-white' : 'text-[#4B5563] hover:text-[#18181B]'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={o.icon} />
                </svg>
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      {viewMode === 'calendar' ? (
        <CompetitionCalendar competitions={filtered} />
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-[#FFFDF9] rounded-3xl border-2 border-dashed border-[#D6CFC4]">
          <div className="w-16 h-16 rounded-2xl bg-[#F4EFE6] border-2 border-[#E5E0D8] flex items-center justify-center mx-auto mb-4">
            <DebateMotifEmblem size={32} color="#2563EB" accentColor="#FF5E36" className="opacity-40" />
          </div>
          <p className="font-display font-bold text-[#18181B] mb-1">Belum ada event</p>
          <p className="font-body text-sm text-[#4B5563]">
            {filter === 'all'
              ? isAdmin
                ? 'Klik "Tambah Event" untuk menambahkan kompetisi pertama.'
                : 'Belum ada kompetisi yang terdaftar saat ini.'
              : `Tidak ada event dengan status "${FILTER_OPTIONS.find((f) => f.value === filter)?.label}".`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filtered.map((c, i) => (
            <CompetitionCard key={c.id} competition={c} isAdmin={isAdmin} onEdit={openEdit} index={i} />
          ))}
        </div>
      )}

      {/* ─── Admin: event cards with edit/delete live in "Daftar" ─── */}
      {isAdmin && viewMode === 'calendar' && competitions.length > 0 && (
        <p className="mt-4 font-body text-xs text-[#0D9488]">
          Mode admin: buka tampilan <button onClick={() => setViewMode('list')} className="underline font-bold">Daftar</button> untuk edit atau hapus event.
        </p>
      )}

      {/* ─── Modals ─── */}
      <AdminLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={(email) => setAdminEmail(email)}
      />
      <CompetitionModal
        isOpen={showCompModal}
        onClose={() => { setShowCompModal(false); setEditTarget(null); }}
        editData={editTarget}
      />

      {/* ─── Floating Admin Login Button ─── */}
      {!isAdmin && (
        <button
          onClick={() => setShowLoginModal(true)}
          id="admin-login-btn"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#FFFDF9] border-2 border-[#E5E0D8] shadow-lg text-[#4B5563] hover:text-[#18181B] hover:border-[#18181B]/30 font-display font-bold text-xs transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
          aria-label="Login sebagai Admin"
        >
          <SmallSparkle size={12} color="#0D9488" />
          Login sebagai Admin
        </button>
      )}
    </>
  );
}
