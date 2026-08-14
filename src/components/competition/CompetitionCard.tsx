'use client';

import Link from 'next/link';
import { useTransition } from 'react';
import type { Competition, CompetitionStatus } from '@/lib/types';
import { deleteCompetition } from '@/app/competition/actions';

interface CompetitionCardProps {
  competition: Competition;
  isAdmin: boolean;
  onEdit: (c: Competition) => void;
}

const STATUS_CONFIG: Record<CompetitionStatus, { label: string; dot: string; bg: string; text: string }> = {
  upcoming:  { label: 'Upcoming',  dot: 'bg-brand-primary',   bg: 'bg-brand-primary-light',   text: 'text-brand-primary'   },
  ongoing:   { label: 'Ongoing',   dot: 'bg-green-500',       bg: 'bg-green-50',              text: 'text-green-700'       },
  closed:    { label: 'Closed',    dot: 'bg-amber-500',       bg: 'bg-amber-50',              text: 'text-amber-700'       },
  past:      { label: 'Past',      dot: 'bg-fg-muted',        bg: 'bg-bg-surface',            text: 'text-fg-muted'        },
};

function formatDateRange(start: string, end: string | null): string {
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  return end ? `${fmt(start)} – ${fmt(end)}` : fmt(start);
}

export default function CompetitionCard({ competition: c, isAdmin, onEdit }: CompetitionCardProps) {
  const [isPending, startTransition] = useTransition();
  const status = STATUS_CONFIG[c.status] ?? STATUS_CONFIG.upcoming;

  function handleDelete() {
    if (!confirm(`Hapus "${c.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    startTransition(async () => {
      await deleteCompetition(c.id);
    });
  }

  return (
    <div className="group relative flex flex-col h-full rounded-3xl border border-border-main bg-bg-surface hover:bg-white hover:border-brand-primary/20 hover:-translate-y-1.5 hover:shadow-[0_16px_48px_-12px_rgba(0,0,0,0.10)] transition-all duration-400 ease-out overflow-hidden">

      {/* Color accent top bar */}
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${status.dot} opacity-0 group-hover:opacity-100 transition-opacity duration-400`} />

      <div className="flex flex-col flex-1 p-6">
        {/* Status + Category */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${status.bg} ${status.text} text-[11px] font-semibold tracking-wide font-heading`}
            style={{ borderColor: 'transparent' }}>
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot} ${c.status === 'ongoing' ? 'animate-pulse' : ''}`} />
            {status.label}
          </span>
          <span className="text-[11px] font-semibold font-heading text-fg-muted px-2.5 py-1 rounded-full bg-bg-surface border border-border-main">
            {c.category}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-heading font-bold text-xl text-fg-primary leading-tight mb-1">
          {c.title}
        </h3>
        {c.subtitle && (
          <p className="font-body text-sm text-fg-muted mb-3 leading-snug">{c.subtitle}</p>
        )}

        {/* Meta */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-2 text-sm text-fg-secondary font-body">
            <svg className="w-4 h-4 text-fg-muted flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formatDateRange(c.date_start, c.date_end)}</span>
          </div>
          {c.location && (
            <div className="flex items-center gap-2 text-sm text-fg-secondary font-body">
              <svg className="w-4 h-4 text-fg-muted flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{c.location}</span>
            </div>
          )}
          {c.reg_open_date && (
            <div className="flex items-center gap-2 text-sm text-fg-secondary font-body">
              <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Reg. dibuka: {new Date(c.reg_open_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
          )}
          {c.reg_deadline && (
            <div className="flex items-center gap-2 text-sm text-fg-secondary font-body">
              <svg className="w-4 h-4 text-amber-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Deadline: {new Date(c.reg_deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
          )}
        </div>

        {/* Description snippet */}
        {c.description && (
          <p className="font-body text-sm text-fg-secondary leading-relaxed mb-5 line-clamp-2 flex-1">
            {c.description}
          </p>
        )}

        {/* CTA Row */}
        <div className="flex items-center gap-3 mt-auto pt-2">
          <Link
            href={`/competition/${c.id}`}
            className="flex-1 text-center py-2.5 rounded-xl bg-brand-primary-light text-brand-primary hover:bg-brand-primary hover:text-white font-heading font-semibold text-sm transition-all duration-300 ease-out focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:ring-offset-2"
          >
            Lihat Detail
          </Link>
          {c.reg_link && c.status !== 'past' && c.status !== 'closed' && (
            <a
              href={c.reg_link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 text-center py-2.5 rounded-xl bg-brand-primary text-white hover:bg-brand-primary-hover font-heading font-semibold text-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:ring-offset-2"
            >
              Daftar Sekarang
            </a>
          )}
        </div>
      </div>

      {/* Admin controls (visible only when isAdmin) */}
      {isAdmin && (
        <div className="flex items-center gap-2 px-6 py-3 border-t border-border-main bg-bg-surface/50">
          <button
            onClick={() => onEdit(c)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-heading text-brand-secondary hover:bg-brand-secondary-light transition-colors duration-200"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-heading text-red-600 hover:bg-red-50 transition-colors duration-200 disabled:opacity-50"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            {isPending ? 'Menghapus…' : 'Hapus'}
          </button>
        </div>
      )}
    </div>
  );
}
