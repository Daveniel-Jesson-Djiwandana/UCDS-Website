import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { fetchCompetitionById } from '../actions';
import type { Competition } from '@/lib/types';
import {
  canRegister,
  fmtLong,
  fmtRange,
  getPhase,
  parseDescription,
  todayWIB,
} from '@/lib/competition-utils';
import { SmallSparkle, SparkleDoodle, HandwrittenUnderline } from '@/components/handdrawn/Doodles';
import { EventTimeline, InfoTile, PhasePill, PosterFrame } from '@/components/competition/EventVisuals';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const competition = (await fetchCompetitionById(id)) as Competition | null;

  if (!competition) {
    return { title: 'Event Tidak Ditemukan | UCDS' };
  }

  const description =
    competition.subtitle ??
    competition.description?.split('\n')[0] ??
    `Detail kompetisi ${competition.title} oleh UCDS.`;

  return {
    title: `${competition.title} | Kompetisi UCDS`,
    description,
    openGraph: competition.poster_url
      ? { title: competition.title, description, images: [competition.poster_url] }
      : undefined,
  };
}

function SectionLabel({ children, color = '#FF5E36' }: { children: React.ReactNode; color?: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <SmallSparkle size={14} color={color} />
      <h2 className="font-display font-bold text-[11px] uppercase tracking-[0.18em] text-[#4B5563]">{children}</h2>
    </div>
  );
}

export default async function CompetitionDetailPage({ params }: Props) {
  const { id } = await params;
  const competition = (await fetchCompetitionById(id)) as Competition | null;

  if (!competition) notFound();

  const c = competition;
  const today = todayWIB();
  const phase = getPhase(c, today);
  const register = canRegister(c, today);
  const blocks = c.description ? parseDescription(c.description) : [];

  const keyDates: { label: string; date: string; color: string }[] = [];
  if (c.reg_open_date) keyDates.push({ label: 'Registrasi dibuka', date: c.reg_open_date, color: '#10B981' });
  if (c.reg_deadline) keyDates.push({ label: 'Deadline pendaftaran', date: c.reg_deadline, color: '#F59E0B' });
  keyDates.push({ label: 'Hari-H dimulai', date: c.date_start, color: '#FF5E36' });
  if (c.date_end && c.date_end !== c.date_start) keyDates.push({ label: 'Hari-H selesai', date: c.date_end, color: '#FF5E36' });

  const closedText =
    phase.phase === 'done'
      ? 'Kompetisi ini sudah selesai.'
      : phase.phase === 'live'
      ? 'Kompetisi sedang berlangsung.'
      : 'Pendaftaran sudah ditutup.';

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex flex-col">
      {/* ─── NAVBAR ─── */}
      <nav className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b-2 border-[#18181B]/8">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 h-16 flex items-center gap-4">
          <Link
            href="/competition"
            className="flex items-center gap-2 text-[#4B5563] hover:text-[#18181B] font-display font-semibold text-sm transition-colors duration-200 group"
          >
            <svg
              className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Kembali ke Kompetisi
          </Link>
          <div className="flex-1" />
          <SmallSparkle size={12} color="#FF5E36" className="opacity-60" />
          <span className="font-display font-bold text-[10px] uppercase tracking-[0.15em] text-[#9CA3AF]">
            Detail Event
          </span>
        </div>
      </nav>

      {/* ─── HERO: poster + key facts ─── */}
      <section className="relative overflow-hidden px-6 sm:px-8 pt-12 pb-16">
        <SparkleDoodle size={40} color="#FACC15" className="absolute top-10 right-[8%] animate-spin-slow hidden md:block" />
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-16 items-start">
          {/* Poster */}
          <div className="w-full max-w-[380px] mx-auto md:mx-0">
            {c.poster_url ? (
              <a
                href={c.poster_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
                aria-label="Buka poster ukuran penuh"
              >
                <PosterFrame competition={c} tilt="-2.5deg" priority className="group-hover:rotate-0 group-hover:scale-[1.02]" />
                <span className="mt-4 flex items-center justify-center gap-1.5 font-display font-bold text-xs text-[#4B5563] group-hover:text-[#18181B]">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 8v6m-3-3h6m5 0a8 8 0 11-16 0 8 8 0 0116 0z" />
                  </svg>
                  Klik untuk lihat poster penuh
                </span>
              </a>
            ) : (
              <PosterFrame competition={c} tilt="-2.5deg" priority />
            )}
          </div>

          {/* Facts */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <PhasePill competition={c} today={today} />
              {phase.countdown && (
                <span className="font-handwritten text-2xl leading-none text-[#1E3A8A]">— {phase.countdown}</span>
              )}
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-[1.05] text-[#18181B]">
              {c.title}
            </h1>
            {c.subtitle && (
              <p className="relative inline-block mt-3 font-body text-lg text-[#4B5563]">
                {c.subtitle}
                <HandwrittenUnderline width={160} color="#FACC15" className="absolute -bottom-2 left-0" />
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 mt-8">
              <InfoTile label="Hari-H" value={fmtRange(c.date_start, c.date_end)} accent="#FF5E36" />
              <InfoTile
                label="Registrasi"
                value={
                  c.reg_open_date || c.reg_deadline
                    ? fmtRange(c.reg_open_date || c.reg_deadline!, c.reg_open_date ? c.reg_deadline : null)
                    : 'Lihat panduan'
                }
                accent="#10B981"
              />
              <InfoTile label="Kategori" value={c.category} accent="#2563EB" className="col-span-2 sm:col-span-1" />
              {c.location && (
                <InfoTile label="Lokasi" value={c.location} accent="#FACC15" className="col-span-2 sm:col-span-1" />
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-8">
              {register ? (
                <a
                  href={c.reg_link!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white font-display font-bold text-base border-2 border-[#18181B] shadow-[3px_3px_0_0_#18181B] hover:shadow-[1px_1px_0_0_#18181B] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200"
                >
                  {phase.phase === 'pre_reg' ? 'Lihat Form Pendaftaran ↗' : 'Daftar Sekarang ↗'}
                </a>
              ) : (
                <span className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#F4EFE6] border-2 border-[#E5E0D8] text-[#9CA3AF] font-display font-semibold text-sm">
                  {closedText}
                </span>
              )}
              {c.poster_url && (
                <a
                  href={c.poster_url}
                  download
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full border-2 border-[#18181B] text-[#18181B] hover:bg-[#18181B] hover:text-white font-display font-bold text-sm transition-all duration-200"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Unduh Poster
                </a>
              )}
            </div>
            {phase.phase === 'pre_reg' && c.reg_open_date && (
              <p className="mt-3 font-body text-xs text-[#4B5563]">
                Registrasi resmi dibuka {fmtLong(c.reg_open_date)}.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ─── TIMELINE ─── */}
      <section className="px-6 sm:px-8 pb-14">
        <div className="max-w-6xl mx-auto rounded-3xl border-2 border-[#18181B] bg-[#FFFDF9] p-6 sm:p-8 shadow-[4px_4px_0_0_#18181B]">
          <SectionLabel color="#10B981">Linimasa</SectionLabel>
          <EventTimeline competition={c} today={today} />
        </div>
      </section>

      {/* ─── ABOUT + SIDEBAR ─── */}
      <section className="flex-1 bg-[#F4EFE6] border-t-2 border-[#18181B]/8 px-6 sm:px-8 py-14">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-10 items-start">
          {/* Description */}
          <div className="min-w-0">
            <SectionLabel color="#2563EB">Tentang kompetisi ini</SectionLabel>
            {blocks.length === 0 ? (
              <p className="font-body text-[#4B5563]">Info lengkap menyusul. Pantau terus halaman ini!</p>
            ) : (
              <div className="space-y-5">
                {blocks.map((b, i) => {
                  if (b.kind === 'heading') {
                    return (
                      <h3 key={i} className="pt-3 font-display font-extrabold text-xl text-[#18181B] flex items-center gap-2">
                        <span className="w-2 h-2 rotate-45 bg-[#FF5E36]" />
                        {b.text}
                      </h3>
                    );
                  }
                  if (b.kind === 'list') {
                    return (
                      <ul key={i} className="rounded-2xl border-2 border-[#E5E0D8] bg-[#FFFDF9] divide-y divide-[#E5E0D8] overflow-hidden">
                        {b.items.map((item, j) => {
                          const [left, ...rest] = item.split(/:\s(.+)/);
                          const right = rest[0];
                          return (
                            <li key={j} className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-4 px-4 py-3 font-body text-sm text-[#18181B]">
                              <span className={right ? 'text-[#4B5563]' : ''}>{left}</span>
                              {right && <span className="font-display font-bold sm:text-right">{right}</span>}
                            </li>
                          );
                        })}
                      </ul>
                    );
                  }
                  return (
                    <p key={i} className="font-body text-base leading-relaxed text-[#4B5563]">
                      {b.text}
                    </p>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-3xl border-2 border-[#18181B] bg-[#FFFDF9] p-6 shadow-[4px_4px_0_0_#18181B]">
              <SectionLabel>Tanggal penting</SectionLabel>
              <ol className="space-y-4">
                {keyDates.map((k) => {
                  const past = k.date < today;
                  return (
                    <li key={k.label} className={`flex gap-3 ${past ? 'opacity-50' : ''}`}>
                      <span className="mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white" style={{ background: k.color }} />
                      <div>
                        <span className="block font-display font-bold text-[10px] uppercase tracking-widest" style={{ color: k.color }}>
                          {k.label}
                        </span>
                        <span className={`block font-body text-sm text-[#18181B] ${past ? 'line-through' : ''}`}>
                          {fmtLong(k.date)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="relative rounded-3xl bg-[#18181B] p-6 overflow-hidden">
              <SparkleDoodle size={28} color="#FACC15" className="absolute top-4 right-4 opacity-80" />
              {register ? (
                <>
                  <p className="font-handwritten text-3xl text-[#FACC15] leading-none mb-2">siap bertanding?</p>
                  <p className="font-body text-sm text-white/70 leading-relaxed mb-5">
                    {phase.phase === 'pre_reg'
                      ? 'Siapkan tim kamu — form pendaftaran sudah bisa dilihat dari sekarang.'
                      : 'Daftarkan tim kamu sebelum pendaftaran ditutup.'}
                  </p>
                  <a
                    href={c.reg_link!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center py-3.5 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white font-display font-bold text-sm transition-all duration-300 hover:-translate-y-0.5"
                  >
                    {phase.phase === 'pre_reg' ? 'Lihat Form ↗' : 'Daftar Sekarang ↗'}
                  </a>
                </>
              ) : (
                <p className="font-body text-sm text-white/60 text-center py-2">{closedText}</p>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t-2 border-[#18181B]/8 bg-[#18181B] px-6 sm:px-8 py-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-body text-xs text-white/40">
            © {new Date().getFullYear()} Universitas Ciputra Debate Society
          </span>
          <Link
            href="/competition"
            className="font-display font-semibold text-xs text-white/60 hover:text-white transition-colors duration-200"
          >
            ← Kembali ke Kompetisi
          </Link>
        </div>
      </footer>
    </main>
  );
}
