import type { Competition, CompetitionStatus } from '@/lib/types';

// ─── Status styling (shared by list, card, calendar & detail) ───────────────
export const STATUS_CONFIG: Record<
  CompetitionStatus,
  { label: string; dot: string; bg: string; text: string; border: string }
> = {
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

export const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
export const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

// ─── Date helpers (all dates are plain YYYY-MM-DD, interpreted in WIB) ───────

/** Today's date as YYYY-MM-DD in Asia/Jakarta, same on server and browser. */
export function todayWIB(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Build YYYY-MM-DD from local parts without timezone drift. */
export function ymd(year: number, monthIndex: number, day: number): string {
  const d = new Date(Date.UTC(year, monthIndex, day));
  return d.toISOString().slice(0, 10);
}

function parts(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { y, m: m - 1, d };
}

/** Whole days from a to b (b - a). */
export function daysBetween(a: string, b: string): number {
  const pa = parts(a);
  const pb = parts(b);
  return Math.round(
    (Date.UTC(pb.y, pb.m, pb.d) - Date.UTC(pa.y, pa.m, pa.d)) / 86_400_000
  );
}

export function addDays(dateStr: string, n: number): string {
  const p = parts(dateStr);
  return ymd(p.y, p.m, p.d + n);
}

/** "13 Mar 2027" */
export function fmtShort(dateStr: string, withYear = true): string {
  const p = parts(dateStr);
  return `${p.d} ${MONTH_SHORT[p.m]}${withYear ? ` ${p.y}` : ''}`;
}

/** "Sabtu, 13 Maret 2027" */
export function fmtLong(dateStr: string): string {
  const p = parts(dateStr);
  return new Date(Date.UTC(p.y, p.m, p.d)).toLocaleDateString('id-ID', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** "13–14 Mar 2027", "28 Feb – 2 Mar 2027", "31 Des 2026 – 8 Mar 2027" */
export function fmtRange(start: string, end: string | null): string {
  if (!end || end === start) return fmtShort(start);
  const a = parts(start);
  const b = parts(end);
  if (a.y === b.y && a.m === b.m) return `${a.d}–${b.d} ${MONTH_SHORT[a.m]} ${a.y}`;
  if (a.y === b.y) return `${fmtShort(start, false)} – ${fmtShort(end)}`;
  return `${fmtShort(start)} – ${fmtShort(end)}`;
}

export function dateParts(dateStr: string) {
  const p = parts(dateStr);
  return { day: p.d, month: MONTH_SHORT[p.m], monthLong: MONTH_NAMES[p.m], year: p.y };
}

// ─── Phase: where is this event right now? ──────────────────────────────────

export type CompetitionPhase =
  | 'pre_reg'      // registration hasn't opened yet
  | 'reg_open'     // registration is open
  | 'reg_closed'   // registration closed, event not started yet
  | 'live'         // event is happening today
  | 'done';        // event finished

export interface PhaseInfo {
  phase: CompetitionPhase;
  /** Short, human label in Bahasa Indonesia. */
  label: string;
  /** Countdown sentence, e.g. "11 hari lagi registrasi dibuka". */
  countdown: string | null;
  /** Days to the next milestone (null when none). */
  daysLeft: number | null;
}

export function getPhase(c: Competition, today: string = todayWIB()): PhaseInfo {
  const end = c.date_end || c.date_start;

  if (c.status === 'past' || today > end) {
    return { phase: 'done', label: 'Selesai', countdown: null, daysLeft: null };
  }
  if (today >= c.date_start) {
    return { phase: 'live', label: 'Sedang Berlangsung', countdown: 'Event sedang berlangsung', daysLeft: 0 };
  }
  if (c.reg_open_date && today < c.reg_open_date) {
    const n = daysBetween(today, c.reg_open_date);
    return {
      phase: 'pre_reg',
      label: 'Segera Dibuka',
      countdown: n === 1 ? 'Registrasi dibuka besok' : `${n} hari lagi registrasi dibuka`,
      daysLeft: n,
    };
  }
  if (c.status === 'closed' || (c.reg_deadline && today > c.reg_deadline)) {
    const n = daysBetween(today, c.date_start);
    return {
      phase: 'reg_closed',
      label: 'Registrasi Ditutup',
      countdown: n === 1 ? 'Hari-H besok' : `${n} hari lagi menuju Hari-H`,
      daysLeft: n,
    };
  }
  if (c.reg_deadline) {
    const n = daysBetween(today, c.reg_deadline);
    return {
      phase: 'reg_open',
      label: 'Registrasi Dibuka',
      countdown: n === 0 ? 'Hari terakhir registrasi!' : `${n} hari lagi registrasi ditutup`,
      daysLeft: n,
    };
  }
  const n = daysBetween(today, c.date_start);
  return {
    phase: 'reg_open',
    label: 'Registrasi Dibuka',
    countdown: `${n} hari lagi menuju Hari-H`,
    daysLeft: n,
  };
}

export const PHASE_STYLE: Record<CompetitionPhase, { bg: string; text: string; dot: string }> = {
  pre_reg:    { bg: 'bg-[#FEFCE8] border-[#FACC15]/60', text: 'text-[#854D0E]', dot: 'bg-[#FACC15]' },
  reg_open:   { bg: 'bg-emerald-50 border-emerald-200',  text: 'text-emerald-700', dot: 'bg-emerald-500' },
  reg_closed: { bg: 'bg-amber-50 border-amber-200',      text: 'text-amber-700',   dot: 'bg-amber-500' },
  live:       { bg: 'bg-[#FFF2EE] border-[#FF5E36]/40',  text: 'text-[#C2410C]',   dot: 'bg-[#FF5E36]' },
  done:       { bg: 'bg-[#F4EFE6] border-[#E5E0D8]',     text: 'text-[#4B5563]',   dot: 'bg-[#9CA3AF]' },
};

/** Registration is still worth linking to. */
export function canRegister(c: Competition, today: string = todayWIB()): boolean {
  if (!c.reg_link) return false;
  const p = getPhase(c, today).phase;
  return p === 'reg_open' || p === 'pre_reg';
}

/** The event to feature on top: the nearest one that hasn't finished. */
export function pickFeatured(list: Competition[], today: string = todayWIB()): Competition | null {
  const active = list
    .filter((c) => getPhase(c, today).phase !== 'done')
    .sort((a, b) => a.date_start.localeCompare(b.date_start));
  return active[0] ?? null;
}

// ─── Description: light formatting for admin-typed text ─────────────────────

export type DescBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'para'; text: string };

/**
 * Turns plain text into blocks:
 *  - a line ending with ":" becomes a small heading
 *  - lines starting with "-", "•" or "*" become a bullet list
 *  - anything else is a paragraph
 */
export function parseDescription(text: string): DescBlock[] {
  const blocks: DescBlock[] = [];
  let list: string[] | null = null;

  const flush = () => {
    if (list && list.length) blocks.push({ kind: 'list', items: list });
    list = null;
  };

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const bullet = line.match(/^[-•*]\s+(.*)$/);
    if (bullet) {
      if (!list) list = [];
      list.push(bullet[1]);
      continue;
    }
    flush();
    if (line.endsWith(':') && line.length <= 60) {
      blocks.push({ kind: 'heading', text: line.slice(0, -1) });
    } else {
      blocks.push({ kind: 'para', text: line });
    }
  }
  flush();
  return blocks;
}
