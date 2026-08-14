import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { fetchCompetitionById } from '../actions';
import type { Competition, CompetitionStatus } from '@/lib/types';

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
    title: `${competition.title} | UCDS Competition`,
    description: competition.description ?? `Detail kompetisi ${competition.title} oleh UCDS.`,
  };
}

const STATUS_CONFIG: Record<CompetitionStatus, { label: string; dot: string; bg: string; text: string }> = {
  upcoming: { label: 'Upcoming', dot: 'bg-brand-primary',   bg: 'bg-brand-primary-light',   text: 'text-brand-primary'  },
  ongoing:  { label: 'Ongoing',  dot: 'bg-green-500',       bg: 'bg-green-50',              text: 'text-green-700'      },
  closed:   { label: 'Closed',   dot: 'bg-amber-500',       bg: 'bg-amber-50',              text: 'text-amber-700'      },
  past:     { label: 'Past',     dot: 'bg-fg-muted',        bg: 'bg-bg-surface',            text: 'text-fg-muted'       },
};

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function MetaRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-brand-primary-light flex items-center justify-center text-brand-primary flex-shrink-0 mt-0.5">
        {icon}
      </div>
      <div>
        <span className="font-heading font-medium text-xs text-fg-muted block mb-0.5 uppercase tracking-wide">{label}</span>
        <span className="font-body text-sm text-fg-primary">{value}</span>
      </div>
    </div>
  );
}

export default async function CompetitionDetailPage({ params }: Props) {
  const { id } = await params;
  const competition = await fetchCompetitionById(id) as Competition | null;

  if (!competition) notFound();

  const status = STATUS_CONFIG[competition.status] ?? STATUS_CONFIG.upcoming;
  const isRegisterable = competition.reg_link && competition.status !== 'past' && competition.status !== 'closed';

  return (
    <main className="min-h-screen bg-bg-main">
      {/* ─── Nav ─── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-border-main">
        <div className="max-w-4xl mx-auto px-6 sm:px-8 h-14 flex items-center gap-4">
          <Link
            href="/competition"
            className="flex items-center gap-2 text-fg-muted hover:text-fg-primary font-heading font-medium text-sm transition-colors duration-200 group"
          >
            <svg className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Kembali ke Competition
          </Link>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* ─── Main Content ─── */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide font-heading ${status.bg} ${status.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${status.dot} ${competition.status === 'ongoing' ? 'animate-pulse' : ''}`} />
                  {status.label}
                </span>
                <span className="text-[11px] font-semibold font-heading text-fg-muted px-2.5 py-1 rounded-full bg-bg-surface border border-border-main">
                  {competition.category}
                </span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight leading-tight mb-2">
                {competition.title}
              </h1>
              {competition.subtitle && (
                <p className="font-body text-lg text-fg-muted">{competition.subtitle}</p>
              )}
            </div>

            {/* Description */}
            {competition.description && (
              <section className="space-y-3">
                <h2 className="font-heading font-bold text-lg text-fg-primary">Tentang Kompetisi</h2>
                <div className="prose-sm font-body text-fg-secondary leading-relaxed whitespace-pre-wrap">
                  {competition.description}
                </div>
              </section>
            )}

            {/* CTA (mobile-visible) */}
            <div className="lg:hidden">
              {isRegisterable ? (
                <a
                  href={competition.reg_link!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center py-3.5 rounded-2xl bg-brand-primary hover:bg-brand-primary-hover text-white font-heading font-bold text-base transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Daftar Sekarang
                </a>
              ) : (
                <div className="block w-full text-center py-3.5 rounded-2xl bg-bg-surface border border-border-main text-fg-muted font-heading font-semibold text-sm cursor-not-allowed">
                  {competition.status === 'closed' ? 'Pendaftaran Ditutup' : 'Selesai'}
                </div>
              )}
            </div>
          </div>

          {/* ─── Sidebar ─── */}
          <aside className="space-y-6">
            {/* Info Card */}
            <div className="rounded-3xl border border-border-main bg-bg-surface p-6 space-y-5">
              <h2 className="font-heading font-bold text-base text-fg-primary">Detail Event</h2>

              <div className="space-y-4">
                <MetaRow
                  icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                  label="Tanggal Mulai"
                  value={formatDate(competition.date_start)}
                />

                {competition.date_end && (
                  <MetaRow
                    icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                    label="Tanggal Selesai"
                    value={formatDate(competition.date_end)}
                  />
                )}

                {competition.location && (
                  <MetaRow
                    icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                    label="Lokasi"
                    value={competition.location}
                  />
                )}

                {competition.reg_open_date && (
                  <MetaRow
                    icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                    label="Mulai Registrasi"
                    value={formatDate(competition.reg_open_date)}
                  />
                )}

                {competition.reg_deadline && (
                  <MetaRow
                    icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                    label="Deadline Pendaftaran"
                    value={formatDate(competition.reg_deadline)}
                  />
                )}
              </div>
            </div>

            {/* CTA Card (desktop) */}
            <div className="rounded-3xl border border-border-main bg-white p-6 space-y-3 hidden lg:block">
              {isRegisterable ? (
                <>
                  <p className="font-body text-sm text-fg-secondary leading-relaxed">
                    Siap untuk berkompetisi? Daftarkan tim Anda sekarang.
                  </p>
                  <a
                    href={competition.reg_link!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center py-3 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white font-heading font-bold text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    Daftar Sekarang ↗
                  </a>
                </>
              ) : (
                <div className="text-center py-2">
                  <p className="font-body text-sm text-fg-muted">
                    {competition.status === 'closed' ? 'Pendaftaran sudah ditutup.' : 'Kompetisi ini sudah selesai.'}
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border-main px-6 sm:px-8 py-5 mt-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-fg-muted">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society</span>
          <Link href="/competition" className="hover:text-fg-primary transition-colors duration-200">← Kembali ke Competition</Link>
        </div>
      </footer>
    </main>
  );
}
