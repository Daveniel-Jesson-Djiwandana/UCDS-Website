import type { Competition } from '@/lib/types';
import {
  dateParts,
  daysBetween,
  fmtShort,
  getPhase,
  PHASE_STYLE,
  todayWIB,
} from '@/lib/competition-utils';
import { DebateMotifEmblem, SmallSparkle, WashiTape } from '@/components/handdrawn/Doodles';

// ─── Poster in a polaroid frame (with a friendly fallback) ──────────────────
export function PosterFrame({
  competition: c,
  tilt = '-2deg',
  size = 'lg',
  priority = false,
  className = '',
}: {
  competition: Competition;
  tilt?: string;
  size?: 'sm' | 'md' | 'lg';
  priority?: boolean;
  className?: string;
}) {
  const pad = size === 'sm' ? 'p-1.5 pb-4' : size === 'md' ? 'p-2 pb-6' : 'p-2.5 pb-9';
  const tape = size === 'sm' ? 32 : size === 'md' ? 48 : 64;

  return (
    <div
      className={`relative bg-white border-2 border-[#18181B] ${pad} shadow-[4px_8px_24px_-4px_rgba(24,24,27,0.2)] transition-transform duration-300 ${className}`}
      style={{ transform: `rotate(${tilt})` }}
    >
      <WashiTape
        width={tape}
        rotate="3deg"
        className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10"
      />
      <div className="relative aspect-[1/1.414] overflow-hidden bg-[#F4EFE6]">
        {c.poster_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={c.poster_url}
            alt={`Poster ${c.title}`}
            loading={priority ? 'eager' : 'lazy'}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <PosterPlaceholder competition={c} size={size} />
        )}
      </div>
      {size === 'lg' && (
        <span className="absolute bottom-1.5 left-0 right-0 text-center font-handwritten text-xl text-[#4B5563]">
          {c.poster_url ? 'poster resmi ✦' : 'poster menyusul'}
        </span>
      )}
    </div>
  );
}

function PosterPlaceholder({ competition: c, size }: { competition: Competition; size: 'sm' | 'md' | 'lg' }) {
  const d = dateParts(c.date_start);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#1E3A8A] text-white p-3 text-center">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #FF5E36 0, transparent 40%), radial-gradient(circle at 80% 70%, #FACC15 0, transparent 35%)',
        }}
      />
      <DebateMotifEmblem
        size={size === 'sm' ? 28 : 48}
        color="#FFFFFF"
        accentColor="#FACC15"
        className="relative"
      />
      <span className={`relative font-display font-extrabold leading-tight ${size === 'sm' ? 'text-[10px]' : 'text-base'}`}>
        {c.title}
      </span>
      {size !== 'sm' && (
        <span className="relative font-handwritten text-2xl text-[#FACC15]">
          {d.day} {d.month} {d.year}
        </span>
      )}
    </div>
  );
}

// ─── Phase pill ("Registrasi Dibuka", "Segera Dibuka", …) ───────────────────
export function PhasePill({ competition, today = todayWIB(), className = '' }: { competition: Competition; today?: string; className?: string }) {
  const info = getPhase(competition, today);
  const s = PHASE_STYLE[info.phase];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-display font-bold tracking-wide ${s.bg} ${s.text} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot} ${info.phase === 'reg_open' || info.phase === 'live' ? 'animate-pulse' : ''}`} />
      {info.label}
    </span>
  );
}

// ─── Big date stub, like a torn ticket ──────────────────────────────────────
export function DateStub({ date, className = '' }: { date: string; className?: string }) {
  const d = dateParts(date);
  return (
    <div className={`flex flex-col items-center justify-center w-16 shrink-0 rounded-2xl border-2 border-[#18181B] bg-[#FFFDF9] py-2 ${className}`}>
      <span className="font-display font-bold text-[10px] uppercase tracking-widest text-[#FF5E36]">{d.month}</span>
      <span className="font-display font-extrabold text-2xl leading-none text-[#18181B]">{d.day}</span>
      <span className="font-body text-[10px] text-[#9CA3AF]">{d.year}</span>
    </div>
  );
}

// ─── Registration → Hari-H timeline with a "hari ini" marker ────────────────
export function EventTimeline({
  competition: c,
  today = todayWIB(),
  compact = false,
}: {
  competition: Competition;
  today?: string;
  compact?: boolean;
}) {
  const start = c.reg_open_date || c.date_start;
  const end = c.date_end || c.date_start;
  const total = Math.max(1, daysBetween(start, end));
  const pos = (date: string) => Math.min(100, Math.max(0, (daysBetween(start, date) / total) * 100));

  const milestones: { date: string; label: string; color: string; end?: string }[] = [];
  if (c.reg_open_date) milestones.push({ date: c.reg_open_date, label: 'Registrasi dibuka', color: '#10B981' });
  if (c.reg_deadline) milestones.push({ date: c.reg_deadline, label: 'Deadline', color: '#F59E0B' });
  milestones.push({ date: c.date_start, label: 'Hari-H', color: '#FF5E36', end: c.date_end ?? undefined });

  const todayPos = today < start ? null : today > end ? null : pos(today);
  const regEndPos = c.reg_deadline ? pos(c.reg_deadline) : pos(c.date_start);

  return (
    <div className={compact ? '' : 'pt-7'}>
      <div className="relative h-3 mx-2">
        {/* track */}
        <div className="absolute inset-0 rounded-full bg-[#F4EFE6] border border-[#E5E0D8]" />
        {/* registration window */}
        {c.reg_open_date && (
          <div
            className="absolute top-0 bottom-0 rounded-full bg-emerald-200/80"
            style={{ left: 0, width: `${regEndPos}%` }}
          />
        )}
        {/* event days */}
        <div
          className="absolute top-0 bottom-0 rounded-full bg-[#FF5E36]"
          style={{ left: `${pos(c.date_start)}%`, right: 0, minWidth: 10 }}
        />
        {/* milestone dots */}
        {milestones.map((m) => (
          <span
            key={m.label}
            className="absolute top-1/2 w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#18181B] bg-white"
            style={{ left: `${pos(m.date)}%` }}
          >
            <span className="absolute inset-[3px] rounded-full" style={{ background: m.color }} />
          </span>
        ))}
        {/* today marker */}
        {todayPos !== null && !compact && (
          <div className="absolute -top-7 -translate-x-1/2 flex flex-col items-center" style={{ left: `${todayPos}%` }}>
            <span className="font-handwritten text-lg leading-none text-[#1E3A8A] whitespace-nowrap">hari ini</span>
            <span className="w-0.5 h-4 bg-[#1E3A8A]" />
          </div>
        )}
      </div>

      {!compact && (
        <div className="grid gap-3 mt-4" style={{ gridTemplateColumns: `repeat(${milestones.length}, minmax(0, 1fr))` }}>
          {milestones.map((m, i) => (
            <div
              key={m.label}
              className={`${i === 0 ? 'text-left' : i === milestones.length - 1 ? 'text-right' : 'text-center'}`}
            >
              <span className="block font-display font-bold text-[10px] uppercase tracking-widest" style={{ color: m.color }}>
                {m.label}
              </span>
              <span className="block font-display font-bold text-sm text-[#18181B]">
                {m.end && m.end !== m.date ? `${dateParts(m.date).day}–${fmtShort(m.end)}` : fmtShort(m.date)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Info tile used in the featured block & detail page ─────────────────────
export function InfoTile({
  label,
  value,
  accent = '#2563EB',
  className = '',
}: {
  label: string;
  value: React.ReactNode;
  accent?: string;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl bg-[#FFFDF9] border-2 border-[#E5E0D8] p-4 ${className}`}>
      <span className="flex items-center gap-1.5 font-display font-bold text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF] mb-1.5">
        <SmallSparkle size={10} color={accent} />
        {label}
      </span>
      <span className="block font-display font-bold text-[15px] leading-snug text-[#18181B]">{value}</span>
    </div>
  );
}
