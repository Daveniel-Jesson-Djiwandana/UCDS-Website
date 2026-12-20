import Link from 'next/link';
import type { Competition } from '@/lib/types';
import { canRegister, fmtRange, getPhase, todayWIB } from '@/lib/competition-utils';
import { SparkleDoodle } from '@/components/handdrawn/Doodles';
import { EventTimeline, InfoTile, PhasePill, PosterFrame } from './EventVisuals';

/** Big "Sorotan" block for the nearest event — poster left, facts right. */
export default function FeaturedEvent({ competition: c }: { competition: Competition }) {
  const today = todayWIB();
  const phase = getPhase(c, today);
  const register = canRegister(c, today);

  return (
    <section className="relative">
      <div className="flex items-center gap-3 mb-5">
        <span className="font-handwritten text-3xl text-[#FF5E36] leading-none">sorotan!</span>
        <span className="h-px flex-1 bg-[#18181B]/10" />
        <span className="font-display font-bold text-[11px] uppercase tracking-[0.18em] text-[#9CA3AF]">
          Event terdekat
        </span>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)] gap-8 lg:gap-12 items-center rounded-[2rem] border-2 border-[#18181B] bg-[#FFFDF9] p-6 sm:p-8 shadow-[6px_6px_0_0_#18181B]">
        <SparkleDoodle
          size={44}
          color="#FACC15"
          className="absolute -top-5 -right-4 animate-spin-slow hidden sm:block"
        />

        {/* Poster */}
        <Link
          href={`/competition/${c.id}`}
          className="group block w-full max-w-[280px] md:w-[260px] lg:w-[320px] md:max-w-none mx-auto md:mx-0 md:ml-2"
          aria-label={`Lihat detail ${c.title}`}
        >
          <PosterFrame
            competition={c}
            tilt="-3deg"
            priority
            className="group-hover:rotate-0 group-hover:scale-[1.02]"
          />
        </Link>

        {/* Facts */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <PhasePill competition={c} today={today} />
            {phase.countdown && (
              <span className="font-handwritten text-2xl leading-none text-[#1E3A8A]">
                — {phase.countdown}
              </span>
            )}
          </div>

          <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-[1.1] text-[#18181B]">
            {c.title}
          </h2>
          {c.subtitle && (
            <p className="mt-2 font-body text-base text-[#4B5563]">{c.subtitle}</p>
          )}

          <div className="grid grid-cols-2 gap-3 mt-6">
            <InfoTile label="Hari-H" value={fmtRange(c.date_start, c.date_end)} accent="#FF5E36" />
            <InfoTile
              label="Registrasi"
              value={
                c.reg_open_date || c.reg_deadline
                  ? fmtRange(c.reg_open_date || c.reg_deadline!, c.reg_open_date ? c.reg_deadline : null)
                  : 'Lihat detail'
              }
              accent="#10B981"
            />
            <InfoTile label="Kategori" value={c.category} accent="#2563EB" className="col-span-2 sm:col-span-1" />
            {c.location && (
              <InfoTile label="Lokasi" value={c.location} accent="#FACC15" className="col-span-2 sm:col-span-1" />
            )}
          </div>

          <div className="mt-6 rounded-2xl border-2 border-dashed border-[#E5E0D8] px-4 pb-4">
            <EventTimeline competition={c} today={today} />
          </div>

          <div className="relative flex flex-col sm:flex-row gap-3 mt-7">
            {register && (
              <a
                href={c.reg_link!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white font-display font-bold text-sm border-2 border-[#18181B] shadow-[3px_3px_0_0_#18181B] hover:shadow-[1px_1px_0_0_#18181B] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200"
              >
                {phase.phase === 'pre_reg' ? 'Lihat Form Pendaftaran ↗' : 'Daftar Sekarang ↗'}
              </a>
            )}
            <Link
              href={`/competition/${c.id}`}
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full border-2 border-[#18181B] text-[#18181B] hover:bg-[#18181B] hover:text-white font-display font-bold text-sm transition-all duration-200"
            >
              Lihat Detail Lengkap
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
