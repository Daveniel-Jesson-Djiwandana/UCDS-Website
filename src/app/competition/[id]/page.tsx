import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { fetchCompetitionById } from '../actions';
import type { Competition, CompetitionStatus } from '@/lib/types';
import { SmallSparkle, DebateMotifEmblem, WashiTape } from '@/components/handdrawn/Doodles';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const competition = await fetchCompetitionById(id) as Competition | null;

  if (!competition) {
    return { title: 'Event Tidak Ditemukan | UCDS' };
  }

  return {
    title: `${competition.title} | Kompetisi UCDS`,
    description: competition.description ?? `Detail kompetisi ${competition.title} oleh UCDS.`,
  };
}

// ─── Status config aligned with new design system ────────────────────────────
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

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function MetaRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] flex-shrink-0 mt-0.5">
        {icon}
      </div>
      <div>
        <span className="font-display font-bold text-[10px] text-[#9CA3AF] block mb-0.5 uppercase tracking-widest">
          {label}
        </span>
        <span className="font-body text-sm text-[#18181B]">{value}</span>
      </div>
    </div>
  );
}

export default async function CompetitionDetailPage({ params }: Props) {
  const { id } = await params;
  const competition = await fetchCompetitionById(id) as Competition | null;

  if (!competition) notFound();

  const status = STATUS_CONFIG[competition.status] ?? STATUS_CONFIG.upcoming;
  const isRegisterable =
    competition.reg_link &&
    competition.status !== 'past' &&
    competition.status !== 'closed';

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex flex-col">

      {/* ─── NAVBAR ─── */}
      <nav className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b-2 border-[#18181B]/8">
        <div className="max-w-4xl mx-auto px-6 sm:px-8 h-16 flex items-center gap-4">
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

      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-12 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">

          {/* ─── MAIN CONTENT ─── */}
          <div className="lg:col-span-2 space-y-8">

            {/* Status + Category badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-display font-bold tracking-wide ${status.bg} ${status.text} ${status.border}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${status.dot} ${
                    competition.status === 'ongoing' ? 'animate-pulse' : ''
                  }`}
                />
                {status.label}
              </span>
              <span className="font-display font-bold text-xs text-[#4B5563] px-3 py-1.5 rounded-full bg-[#F4EFE6] border border-[#E5E0D8]">
                {competition.category}
              </span>
            </div>

            {/* Title */}
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight leading-tight mb-2">
                {competition.title}
              </h1>
              {competition.subtitle && (
                <p className="font-body text-lg text-[#4B5563]">{competition.subtitle}</p>
              )}
            </div>

            {/* Description */}
            {competition.description && (
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <SmallSparkle size={12} color="#2563EB" />
                  <h2 className="font-display font-bold text-base text-[#18181B]">
                    Tentang Kompetisi Ini
                  </h2>
                </div>
                <div className="font-body text-[#4B5563] leading-relaxed whitespace-pre-wrap text-sm bg-[#FFFDF9] border-2 border-[#E5E0D8] rounded-3xl p-6">
                  {competition.description}
                </div>
              </section>
            )}

            {/* Mobile CTA */}
            <div className="lg:hidden">
              {isRegisterable ? (
                <a
                  href={competition.reg_link!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-4 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white font-display font-bold text-base transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Daftar Sekarang →
                </a>
              ) : (
                <div className="block w-full text-center py-4 rounded-full bg-[#F4EFE6] border-2 border-[#E5E0D8] text-[#9CA3AF] font-display font-semibold text-sm cursor-not-allowed">
                  {competition.status === 'closed'
                    ? 'Pendaftaran Telah Ditutup'
                    : 'Kompetisi Sudah Selesai'}
                </div>
              )}
            </div>
          </div>

          {/* ─── SIDEBAR ─── */}
          <aside className="space-y-5">

            {/* Info card — polaroid-style */}
            <div className="relative bg-white border-2 border-[#18181B]/10 rounded-none p-6 pt-8 space-y-5 shadow-[2px_4px_12px_-2px_rgba(24,24,27,0.1)]">
              <WashiTape width={52} className="absolute -top-2 left-1/2 -translate-x-1/2" />

              <div className="flex items-center gap-2 mb-1">
                <DebateMotifEmblem size={24} color="#2563EB" accentColor="#FF5E36" />
                <h2 className="font-display font-bold text-sm text-[#18181B]">Detail Event</h2>
              </div>

              <div className="space-y-4">
                <MetaRow
                  icon={
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  }
                  label="Tanggal Mulai"
                  value={formatDate(competition.date_start)}
                />

                {competition.date_end && (
                  <MetaRow
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    }
                    label="Tanggal Selesai"
                    value={formatDate(competition.date_end)}
                  />
                )}

                {competition.location && (
                  <MetaRow
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    }
                    label="Lokasi"
                    value={competition.location}
                  />
                )}

                {competition.reg_open_date && (
                  <MetaRow
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    }
                    label="Mulai Registrasi"
                    value={formatDate(competition.reg_open_date)}
                  />
                )}

                {competition.reg_deadline && (
                  <MetaRow
                    icon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    }
                    label="Deadline Pendaftaran"
                    value={formatDate(competition.reg_deadline)}
                  />
                )}
              </div>
            </div>

            {/* Desktop CTA card */}
            <div className="hidden lg:block rounded-3xl bg-[#18181B] p-6 space-y-4">
              {isRegisterable ? (
                <>
                  <p className="font-body text-sm text-white/70 leading-relaxed">
                    Siap untuk berkompetisi? Daftarkan tim Anda sekarang sebelum pendaftaran ditutup.
                  </p>
                  <a
                    href={competition.reg_link!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center py-3.5 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white font-display font-bold text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    Daftar Sekarang ↗
                  </a>
                </>
              ) : (
                <div className="text-center py-2">
                  <p className="font-body text-sm text-white/50">
                    {competition.status === 'closed'
                      ? 'Pendaftaran sudah ditutup.'
                      : 'Kompetisi ini sudah selesai.'}
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* ─── FOOTER ─── */}
      <footer className="border-t-2 border-[#18181B]/8 bg-[#18181B] px-6 sm:px-8 py-6">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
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
