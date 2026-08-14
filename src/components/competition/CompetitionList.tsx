'use client';

import { useState } from 'react';
import type { Competition, CompetitionStatus } from '@/lib/types';
import CompetitionCard from './CompetitionCard';
import CompetitionCalendar from './CompetitionCalendar';
import AdminLoginModal from './AdminLoginModal';
import CompetitionModal from './CompetitionModal';
import { adminSignOut } from '@/app/competition/actions';

interface CompetitionListProps {
  competitions: Competition[];
  initialAdminEmail: string | null;
}

const FILTER_OPTIONS: { value: CompetitionStatus | 'all'; label: string }[] = [
  { value: 'all',      label: 'Semua Status' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'ongoing',  label: 'Ongoing'  },
  { value: 'closed',   label: 'Closed'   },
  { value: 'past',     label: 'Past'     },
];

export default function CompetitionList({ competitions, initialAdminEmail }: CompetitionListProps) {
  const [adminEmail, setAdminEmail] = useState<string | null>(initialAdminEmail);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showCompModal, setShowCompModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Competition | null>(null);
  const [filter, setFilter] = useState<CompetitionStatus | 'all'>('all');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Default view mode is 'calendar' as specified in Phase 6 requirements
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  const isAdmin = !!adminEmail;

  const filtered = filter === 'all'
    ? competitions
    : competitions.filter(c => c.status === filter);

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
        <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-brand-secondary-light border border-brand-secondary/20">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand-secondary flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <span className="font-heading font-semibold text-sm text-brand-secondary">Mode Admin aktif</span>
              <span className="font-body text-xs text-brand-secondary/70 block">{adminEmail}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={openCreate}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-brand-secondary hover:bg-brand-secondary-hover text-white font-heading font-semibold text-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Tambah Event
            </button>
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl border border-brand-secondary/30 text-brand-secondary hover:bg-brand-secondary/10 font-heading font-semibold text-xs transition-all duration-200 disabled:opacity-50"
            >
              {isLoggingOut ? 'Logout…' : 'Logout'}
            </button>
          </div>
        </div>
      )}

      {/* ─── Top Control Bar: View Switcher & Status Filters ─── */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
        {/* View Mode Switcher (Calendar Default) */}
        <div className="inline-flex p-1 rounded-2xl bg-bg-surface border border-border-main self-start">
          <button
            onClick={() => setViewMode('calendar')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-heading font-semibold text-xs transition-all duration-200 ${
              viewMode === 'calendar'
                ? 'bg-white text-brand-primary shadow-sm border border-border-main/60'
                : 'text-fg-muted hover:text-fg-primary'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Kalender Visual</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-heading font-semibold text-xs transition-all duration-200 ${
              viewMode === 'list'
                ? 'bg-white text-brand-primary shadow-sm border border-border-main/60'
                : 'text-fg-muted hover:text-fg-primary'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            <span>Tampilan List</span>
          </button>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold font-heading transition-all duration-200 border ${
                filter === opt.value
                  ? 'bg-brand-primary text-white border-brand-primary shadow-sm'
                  : 'bg-bg-surface text-fg-muted border-border-main hover:border-brand-primary/40 hover:text-brand-primary'
              }`}
            >
              {opt.label}
            </button>
          ))}
          <span className="font-body text-xs text-fg-muted ml-1">
            ({filtered.length} event)
          </span>
        </div>
      </div>

      {/* ─── Main Content View ─── */}
      {viewMode === 'calendar' ? (
        <CompetitionCalendar competitions={filtered} />
      ) : (
        /* List Mode Grid */
        filtered.length === 0 ? (
          <div className="text-center py-20 bg-bg-surface/40 rounded-3xl border border-dashed border-border-main">
            <div className="w-14 h-14 rounded-2xl bg-white border border-border-main flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-fg-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-1a2 2 0 00-2-2H6a2 2 0 00-2 2v1a2 2 0 002 2zM6 7H4a2 2 0 00-2 2v1a2 2 0 002 2h2M18 7h2a2 2 0 012 2v1a2 2 0 01-2 2h-2M6 7V5a2 2 0 012-2h8a2 2 0 012 2v2M6 7h12" />
              </svg>
            </div>
            <p className="font-heading font-semibold text-fg-primary mb-1">Belum ada event</p>
            <p className="font-body text-sm text-fg-muted">
              {filter === 'all'
                ? isAdmin ? 'Klik "Tambah Event" untuk menambahkan kompetisi pertama.' : 'Belum ada kompetisi yang terdaftar saat ini.'
                : `Tidak ada event dengan status "${filter}".`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((c) => (
              <CompetitionCard
                key={c.id}
                competition={c}
                isAdmin={isAdmin}
                onEdit={openEdit}
              />
            ))}
          </div>
        )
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

      {/* ─── Floating Login Button (bottom-right, only when not admin) ─── */}
      {!isAdmin && (
        <button
          onClick={() => setShowLoginModal(true)}
          id="admin-login-btn"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-border-main shadow-lg text-fg-muted hover:text-fg-primary hover:border-border-hover font-heading font-medium text-xs transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
          aria-label="Login as Admin"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Login as Admin
        </button>
      )}
    </>
  );
}
