'use client';

import Link from 'next/link';
import { useTransition } from 'react';
import type { Competition, CompetitionStatus } from '@/lib/types';
import { deleteCompetition } from '@/app/competition/actions';
import { SmallSparkle } from '@/components/handdrawn/Doodles';

interface CompetitionCardProps {
  competition: Competition;
  isAdmin: boolean;
  onEdit: (c: Competition) => void;
}

// Status config using new design palette
const STATUS_CONFIG: Record<CompetitionStatus, {
  label: string; dot: string; bg: string; text: string; border: string;
}> = {
  upcoming: {
    label: 'Akan Datang',
    dot: 'bg-[#2563EB]',
    bg: 'bg-[#EFF6FF]',
    text: 'text-[#1E3A8A]',
    border: 'border-[#BFDBFE]',
  },
  ongoing: {
    label: 'Sedang Berlangsung',
    dot: 'bg-emerald-500',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  closed: {
    label: 'Pendaftaran Ditutup',
    dot: 'bg-amber-500',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  past: {
    label: 'Selesai',
    dot: 'bg-[#9CA3AF]',
    bg: 'bg-[#F4EFE6]',
    text: 'text-[#4B5563]',
    border: 'border-[#E5E0D8]',
  },
};

function formatDateRange(start: string, end: string | null): string {
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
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

  const isActive = c.status === 'upcoming' || c.status === 'ongoing';

  return (
    <div className="group relative flex flex-col h-full bg-[#FFFDF9] border-2 border-[#E5E0D8] hover:border-[#18181B]/20 rounded-3xl hover:-translate-y-1.5 hover:shadow-[0_16px_48px_-12px_rgba(24,24,27,0.12)] transition-all duration-300 ease-out overflow-hidden">

      {/* Top accent strip on hover */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#FF5E36] opacity-0 group-hover:opacity-100 transition-all duration-300 scale-x-0 group-hover:scale-x-100" style={{ transformOrigin: 'left' }} />

      {/* Floating sparkle on hover (decorative) */}
      <SmallSparkle
        size={14}
        color="#FF5E36"
        className="absolute top-4 right-4 opacity-0 group-hover:opacity-50 transition-opacity duration-300"
      />

      <div className="flex flex-col flex-1 p-6">
        {/* Status + Category */}
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-display font-bold tracking-wide ${status.bg} ${status.text} ${status.border}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${status.dot} ${
                c.status === 'ongoing' ? 'animate-pulse' : ''
              }`}
            />
            {status.label}
          </span>
          <span className="text-[11px] font-display font-bold text-[#4B5563] px-2.5 py-1 rounded-full bg-[#F4EFE6] border border-[#E5E0D8]">
            {c.category}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-display font-bold text-xl text-[#18181B] leading-tight mb-1">
          {c.title}
        </h3>
        {c.subtitle && (
          <p className="font-body text-sm text-[#4B5563] mb-3 leading-snug">{c.subtitle}</p>
        )}

        {/* Meta rows */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-2 text-sm text-[#4B5563] font-body">
            <svg className="w-4 h-4 text-[#9CA3AF] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formatDateRange(c.date_start, c.date_end)}</span>
          </div>
          {c.location && (
            <div className="flex items-center gap-2 text-sm text-[#4B5563] font-body">
              <svg className="w-4 h-4 text-[#9CA3AF] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{c.location}</span>
            </div>
          )}
          {c.reg_open_date && (
            <div className="flex items-center gap-2 text-sm text-[#4B5563] font-body">
              <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>
                Reg. dibuka:{' '}
                {new Date(c.reg_open_date).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
          )}
          {c.reg_deadline && (
            <div className="flex items-center gap-2 text-sm text-[#4B5563] font-body">
              <svg className="w-4 h-4 text-amber-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>
                Deadline:{' '}
                {new Date(c.reg_deadline).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
          )}
        </div>

        {/* Description snippet */}
        {c.description && (
          <p className="font-body text-sm text-[#4B5563] leading-relaxed mb-5 line-clamp-2 flex-1">
            {c.description}
          </p>
        )}

        {/* CTA row */}
        <div className="flex items-center gap-3 mt-auto pt-2">
          <Link
            href={`/competition/${c.id}`}
            className="flex-1 text-center py-2.5 rounded-full border-2 border-[#18181B] text-[#18181B] hover:bg-[#18181B] hover:text-white font-display font-bold text-sm transition-all duration-200 focus:outline-none"
          >
            Lihat Detail
          </Link>
          {isActive && c.reg_link && (
            <a
              href={c.reg_link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 text-center py-2.5 rounded-full bg-[#FF5E36] text-white hover:bg-[#E84B25] font-display font-bold text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none"
            >
              Daftar Sekarang
            </a>
          )}
        </div>
      </div>

      {/* Admin controls */}
      {isAdmin && (
        <div className="flex items-center gap-2 px-6 py-3 border-t-2 border-[#E5E0D8] bg-[#F4EFE6]">
          <button
            onClick={() => onEdit(c)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-display font-bold text-[#0D9488] hover:bg-[#F0FDFA] transition-colors duration-200"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-display font-bold text-red-600 hover:bg-red-50 transition-colors duration-200 disabled:opacity-50"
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
