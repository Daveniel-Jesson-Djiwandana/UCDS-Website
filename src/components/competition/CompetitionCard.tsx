'use client';

import Link from 'next/link';
import { useTransition } from 'react';
import type { Competition } from '@/lib/types';
import { deleteCompetition } from '@/app/competition/actions';
import { canRegister, fmtRange, getPhase, todayWIB } from '@/lib/competition-utils';
import { PhasePill, PosterFrame } from './EventVisuals';

interface CompetitionCardProps {
  competition: Competition;
  isAdmin: boolean;
  onEdit: (c: Competition) => void;
  /** Alternate the poster tilt so a grid doesn't look machine-made. */
  index?: number;
}

const TILTS = ['-3deg', '2deg', '-1.5deg', '2.5deg'];

export default function CompetitionCard({ competition: c, isAdmin, onEdit, index = 0 }: CompetitionCardProps) {
  const [isPending, startTransition] = useTransition();
  const today = todayWIB();
  const phase = getPhase(c, today);
  const register = canRegister(c, today);
  const isDone = phase.phase === 'done';

  function handleDelete() {
    if (!confirm(`Hapus "${c.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    startTransition(async () => {
      await deleteCompetition(c.id);
    });
  }

  return (
    <article
      className={`group relative flex flex-col h-full bg-[#FFFDF9] border-2 border-[#18181B] rounded-3xl transition-all duration-300 ease-out hover:-translate-y-1 shadow-[4px_4px_0_0_#18181B] hover:shadow-[6px_8px_0_0_#18181B] ${
        isDone ? 'opacity-75 hover:opacity-100' : ''
      }`}
    >
      <div className="flex gap-5 p-5 sm:p-6 flex-1">
        {/* Poster thumbnail */}
        <Link
          href={`/competition/${c.id}`}
          className="block w-24 sm:w-28 shrink-0 pt-2"
          aria-label={`Lihat detail ${c.title}`}
          tabIndex={-1}
        >
          <PosterFrame
            competition={c}
            size="sm"
            tilt={TILTS[index % TILTS.length]}
            className="group-hover:rotate-0"
          />
        </Link>

        {/* Info */}
        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <PhasePill competition={c} today={today} />
          </div>

          <h3 className="font-display font-extrabold text-lg sm:text-xl leading-tight text-[#18181B]">
            <Link href={`/competition/${c.id}`} className="hover:text-[#FF5E36] transition-colors">
              {c.title}
            </Link>
          </h3>
          {c.subtitle && (
            <p className="mt-1 font-body text-sm text-[#4B5563] leading-snug line-clamp-2">{c.subtitle}</p>
          )}

          <dl className="mt-3 space-y-1 font-body text-[13px] text-[#4B5563]">
            <div className="flex gap-2">
              <dt className="font-display font-bold text-[#FF5E36] w-14 shrink-0">Hari-H</dt>
              <dd>{fmtRange(c.date_start, c.date_end)}</dd>
            </div>
            {(c.reg_open_date || c.reg_deadline) && (
              <div className="flex gap-2">
                <dt className="font-display font-bold text-emerald-600 w-14 shrink-0">Regis</dt>
                <dd>
                  {c.reg_open_date
                    ? fmtRange(c.reg_open_date, c.reg_deadline)
                    : `s.d. ${fmtRange(c.reg_deadline!, null)}`}
                </dd>
              </div>
            )}
            {c.location && (
              <div className="flex gap-2">
                <dt className="font-display font-bold text-[#2563EB] w-14 shrink-0">Lokasi</dt>
                <dd className="truncate">{c.location}</dd>
              </div>
            )}
          </dl>

          <span className="mt-3 self-start max-w-full truncate text-[11px] font-display font-bold text-[#4B5563] px-2.5 py-1 rounded-full bg-[#F4EFE6] border border-[#E5E0D8]">
            {c.category}
          </span>

          {phase.countdown && !isDone && (
            <p className="mt-3 font-handwritten text-xl leading-none text-[#1E3A8A]">{phase.countdown}</p>
          )}
        </div>
      </div>

      {/* CTA row */}
      <div className="flex items-center gap-3 px-5 sm:px-6 pb-5 sm:pb-6">
        <Link
          href={`/competition/${c.id}`}
          className="flex-1 text-center py-2.5 rounded-full border-2 border-[#18181B] text-[#18181B] hover:bg-[#18181B] hover:text-white font-display font-bold text-sm transition-all duration-200"
        >
          Lihat Detail
        </Link>
        {register && (
          <a
            href={c.reg_link!}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center py-2.5 rounded-full bg-[#FF5E36] text-white hover:bg-[#E84B25] border-2 border-[#FF5E36] hover:border-[#E84B25] font-display font-bold text-sm transition-all duration-200"
          >
            Daftar ↗
          </a>
        )}
      </div>

      {/* Admin controls */}
      {isAdmin && (
        <div className="flex items-center gap-2 px-6 py-3 border-t-2 border-[#18181B]/10 bg-[#F4EFE6] rounded-b-[22px]">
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
    </article>
  );
}
