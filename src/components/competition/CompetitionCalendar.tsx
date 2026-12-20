'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { Competition } from '@/lib/types';
import {
  addDays,
  dateParts,
  fmtShort,
  MONTH_NAMES,
  todayWIB,
  ymd,
} from '@/lib/competition-utils';
import { SmallSparkle } from '@/components/handdrawn/Doodles';

interface CompetitionCalendarProps {
  competitions: Competition[];
}

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MAX_ROWS = 2; // event lanes shown per day cell

type Milestone = {
  date: string;
  type: 'reg_open' | 'reg_deadline' | 'event_start';
  competition: Competition;
};

const MILESTONE_STYLE: Record<Milestone['type'], { label: string; color: string; chip: string }> = {
  reg_open:     { label: 'Registrasi dibuka', color: '#10B981', chip: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  reg_deadline: { label: 'Deadline registrasi', color: '#F59E0B', chip: 'bg-amber-50 text-amber-700 border-amber-200' },
  event_start:  { label: 'Hari-H', color: '#FF5E36', chip: 'bg-[#FFF2EE] text-[#C2410C] border-[#FF5E36]/30' },
};

function monthKey(date: string) {
  return date.slice(0, 7);
}

export default function CompetitionCalendar({ competitions }: CompetitionCalendarProps) {
  const today = todayWIB();

  // ─── Milestones (for the agenda + default month) ───────────────────────────
  const milestones = useMemo<Milestone[]>(() => {
    const list: Milestone[] = [];
    for (const c of competitions) {
      if (c.reg_open_date) list.push({ date: c.reg_open_date, type: 'reg_open', competition: c });
      if (c.reg_deadline) list.push({ date: c.reg_deadline, type: 'reg_deadline', competition: c });
      list.push({ date: c.date_start, type: 'event_start', competition: c });
    }
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [competitions]);

  // Default: this month if something happens in it, otherwise the next month that has a milestone.
  const defaultMonth = useMemo(() => {
    const thisMonth = monthKey(today);
    const coversThisMonth = competitions.some((c) => {
      const from = monthKey(c.reg_open_date || c.date_start);
      const to = monthKey(c.date_end || c.date_start);
      return from <= thisMonth && thisMonth <= to;
    });
    const key = coversThisMonth
      ? thisMonth
      : milestones.find((m) => m.date >= today)?.date.slice(0, 7) ?? thisMonth;
    const [y, m] = key.split('-').map(Number);
    return { year: y, month: m - 1 };
  }, [competitions, milestones, today]);

  const [view, setView] = useState(defaultMonth);
  const { year, month } = view;
  const currentKey = `${year}-${String(month + 1).padStart(2, '0')}`;

  function shift(delta: number) {
    const d = new Date(Date.UTC(year, month + delta, 1));
    setView({ year: d.getUTCFullYear(), month: d.getUTCMonth() });
  }
  function jumpTo(date: string) {
    const [y, m] = date.split('-').map(Number);
    setView({ year: y, month: m - 1 });
  }

  // ─── Grid days (always full weeks, timezone-safe) ──────────────────────────
  const days = useMemo(() => {
    const first = ymd(year, month, 1);
    const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const cells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
    const start = addDays(first, -firstWeekday);
    return Array.from({ length: cells }, (_, i) => {
      const date = addDays(start, i);
      return { date, inMonth: date.slice(0, 7) === currentKey, weekday: i % 7 };
    });
  }, [year, month, currentKey]);

  // ─── Lanes: events that touch this grid get a fixed row so bars line up ────
  const lanes = useMemo(() => {
    const gridStart = days[0].date;
    const gridEnd = days[days.length - 1].date;
    return competitions
      .filter((c) => {
        const from = c.reg_open_date || c.date_start;
        const to = c.date_end || c.date_start;
        return from <= gridEnd && to >= gridStart;
      })
      .sort((a, b) => (a.reg_open_date || a.date_start).localeCompare(b.reg_open_date || b.date_start));
  }, [competitions, days]);

  const monthMilestones = milestones.filter((m) => monthKey(m.date) === currentKey);
  const nextMilestone = milestones.find((m) => monthKey(m.date) > currentKey);
  const prevMilestone = [...milestones].reverse().find((m) => monthKey(m.date) < currentKey);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-6 items-start">
      {/* ─── Calendar ─── */}
      <div className="rounded-3xl border-2 border-[#18181B] bg-[#FFFDF9] shadow-[4px_4px_0_0_#18181B] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b-2 border-[#18181B]">
          <h2 className="flex items-baseline gap-2 font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#18181B]">
            {MONTH_NAMES[month]}
            <span className="font-handwritten font-bold text-3xl sm:text-4xl text-[#FF5E36]">{year}</span>
          </h2>
          <div className="flex items-center gap-2">
            {currentKey !== monthKey(today) && (
              <button
                onClick={() => jumpTo(today)}
                className="hidden sm:inline-flex px-3 py-1.5 rounded-full border-2 border-[#18181B]/15 hover:border-[#18181B] font-display font-bold text-xs text-[#4B5563] hover:text-[#18181B] transition-colors"
              >
                Hari ini
              </button>
            )}
            <button
              onClick={() => shift(-1)}
              className="w-9 h-9 rounded-full border-2 border-[#18181B] bg-white hover:bg-[#18181B] hover:text-white flex items-center justify-center transition-colors active:scale-95"
              aria-label="Bulan sebelumnya"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => shift(1)}
              className="w-9 h-9 rounded-full border-2 border-[#18181B] bg-white hover:bg-[#18181B] hover:text-white flex items-center justify-center transition-colors active:scale-95"
              aria-label="Bulan berikutnya"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Weekdays */}
        <div className="grid grid-cols-7 bg-[#F4EFE6] border-b border-[#E5E0D8]">
          {WEEKDAYS.map((d, i) => (
            <div
              key={d}
              className={`py-2 text-center font-display font-bold text-[11px] uppercase tracking-widest ${
                i === 0 ? 'text-[#FF5E36]' : 'text-[#4B5563]'
              }`}
            >
              {d}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7">
          {days.map(({ date, inMonth, weekday }) => {
            const isToday = date === today;
            const dayNum = Number(date.slice(8));
            return (
              <div
                key={date}
                className={`relative min-h-[64px] sm:min-h-[92px] border-b border-r border-[#E5E0D8] ${
                  weekday === 6 ? 'border-r-0' : ''
                } ${inMonth ? 'bg-[#FFFDF9]' : 'bg-[#FAF8F5]'}`}
              >
                <span
                  className={`absolute top-1.5 left-1.5 sm:top-2 sm:left-2 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center font-display font-bold text-xs sm:text-sm ${
                    isToday
                      ? 'bg-[#18181B] text-white'
                      : inMonth
                      ? 'text-[#18181B]'
                      : 'text-[#D6CFC4]'
                  }`}
                >
                  {dayNum}
                </span>
                {isToday && (
                  <span className="hidden sm:block absolute top-2 right-2 font-handwritten text-base leading-none text-[#1E3A8A]">
                    hari ini
                  </span>
                )}

                {/* Event lanes */}
                <div className="absolute left-0 right-0 bottom-1.5 sm:bottom-2 flex flex-col gap-1">
                  {lanes.slice(0, MAX_ROWS).map((c) => (
                    <Lane key={c.id} competition={c} date={date} weekday={weekday} inMonth={inMonth} />
                  ))}
                  {lanes.length > MAX_ROWS && (
                    <span className="hidden sm:block px-2 text-[10px] font-display font-bold text-[#9CA3AF]">
                      +{lanes.length - MAX_ROWS} lagi
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 sm:px-6 py-3 bg-[#FAF8F5] text-[11px] font-body text-[#4B5563]">
          <span className="flex items-center gap-2">
            <span className="w-6 h-1.5 rounded-full bg-emerald-300" /> Masa registrasi
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white" /> Deadline
          </span>
          <span className="flex items-center gap-2">
            <span className="w-6 h-3 rounded bg-[#FF5E36]" /> Hari-H
          </span>
        </div>
      </div>

      {/* ─── Agenda ─── */}
      <aside className="rounded-3xl border-2 border-[#18181B] bg-[#FFFDF9] p-5 sm:p-6 shadow-[4px_4px_0_0_#18181B] lg:sticky lg:top-24">
        <div className="flex items-center gap-2 mb-1">
          <SmallSparkle size={14} color="#FF5E36" />
          <span className="font-display font-bold text-[11px] uppercase tracking-[0.18em] text-[#4B5563]">
            Agenda bulan ini
          </span>
        </div>
        <h3 className="font-display font-extrabold text-xl text-[#18181B] mb-4">
          {MONTH_NAMES[month]} {year}
        </h3>

        {monthMilestones.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-[#E5E0D8] p-5 text-center">
            <p className="font-handwritten text-2xl text-[#9CA3AF] leading-tight mb-1">bulan ini sepi…</p>
            <p className="font-body text-xs text-[#4B5563] mb-4">
              Belum ada jadwal registrasi atau lomba di bulan ini.
            </p>
            <div className="flex flex-col gap-2">
              {nextMilestone && (
                <button
                  onClick={() => jumpTo(nextMilestone.date)}
                  className="w-full px-4 py-2.5 rounded-full bg-[#18181B] hover:bg-[#FF5E36] text-white font-display font-bold text-xs transition-colors"
                >
                  Loncat ke {dateParts(nextMilestone.date).monthLong} {dateParts(nextMilestone.date).year} →
                </button>
              )}
              {!nextMilestone && prevMilestone && (
                <button
                  onClick={() => jumpTo(prevMilestone.date)}
                  className="w-full px-4 py-2.5 rounded-full border-2 border-[#18181B] text-[#18181B] hover:bg-[#18181B] hover:text-white font-display font-bold text-xs transition-colors"
                >
                  ← Lihat event sebelumnya
                </button>
              )}
            </div>
          </div>
        ) : (
          <ol className="relative space-y-3 before:absolute before:left-[27px] before:top-3 before:bottom-3 before:w-0.5 before:bg-[#E5E0D8]">
            {monthMilestones.map((m) => {
              const s = MILESTONE_STYLE[m.type];
              const d = dateParts(m.date);
              const past = m.date < today;
              return (
                <li key={`${m.competition.id}-${m.type}`} className={`relative flex gap-3 ${past ? 'opacity-50' : ''}`}>
                  <div
                    className="relative z-10 w-14 shrink-0 rounded-xl border-2 bg-white text-center py-1.5"
                    style={{ borderColor: s.color }}
                  >
                    <span className="block font-display font-extrabold text-lg leading-none text-[#18181B]">{d.day}</span>
                    <span className="block font-display font-bold text-[10px] uppercase tracking-wider" style={{ color: s.color }}>
                      {d.month}
                    </span>
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <span className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-display font-bold ${s.chip}`}>
                      {s.label}
                      {m.type === 'event_start' && m.competition.date_end && m.competition.date_end !== m.date
                        ? ` · s.d. ${fmtShort(m.competition.date_end, false)}`
                        : ''}
                    </span>
                    <Link
                      href={`/competition/${m.competition.id}`}
                      className="block mt-1 font-display font-bold text-sm leading-snug text-[#18181B] hover:text-[#FF5E36] transition-colors"
                    >
                      {m.competition.title}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {monthMilestones.length > 0 && nextMilestone && (
          <button
            onClick={() => jumpTo(nextMilestone.date)}
            className="mt-5 w-full px-4 py-2.5 rounded-full border-2 border-[#18181B]/15 hover:border-[#18181B] font-display font-bold text-xs text-[#4B5563] hover:text-[#18181B] transition-colors"
          >
            Agenda berikutnya: {fmtShort(nextMilestone.date)} →
          </button>
        )}
      </aside>
    </div>
  );
}

// ─── One event's lane inside a day cell ─────────────────────────────────────
function Lane({
  competition: c,
  date,
  weekday,
  inMonth,
}: {
  competition: Competition;
  date: string;
  weekday: number;
  inMonth: boolean;
}) {
  const eventStart = c.date_start;
  const eventEnd = c.date_end || c.date_start;
  const regStart = c.reg_open_date;
  const regEnd = c.reg_deadline || (regStart ? addDays(eventStart, -1) : null);

  const isEvent = date >= eventStart && date <= eventEnd;
  const isReg = !!regStart && !!regEnd && date >= regStart && date <= regEnd;
  const fade = inMonth ? '' : 'opacity-40';

  if (isEvent) {
    const first = date === eventStart || weekday === 0;
    const last = date === eventEnd || weekday === 6;
    return (
      <Link
        href={`/competition/${c.id}`}
        title={`${c.title} — Hari-H`}
        className={`block h-4 sm:h-6 bg-[#FF5E36] hover:bg-[#E84B25] text-white transition-colors ${fade} ${
          first ? 'ml-1 rounded-l-md' : ''
        } ${last ? 'mr-1 rounded-r-md' : ''}`}
      >
        {first && (
          <span className="hidden sm:block px-1.5 text-[10px] leading-6 font-display font-bold truncate">
            🏆 {c.title}
          </span>
        )}
      </Link>
    );
  }

  if (isReg) {
    const first = date === regStart || weekday === 0;
    const last = date === regEnd || weekday === 6;
    const isOpen = date === regStart;
    const isDeadline = date === c.reg_deadline;
    return (
      <Link
        href={`/competition/${c.id}`}
        title={`${c.title} — masa registrasi`}
        className={`relative flex items-center h-4 sm:h-6 ${fade}`}
      >
        <span
          className={`absolute top-1/2 -translate-y-1/2 h-1.5 bg-emerald-300 left-0 right-0 ${
            first ? 'left-1.5 rounded-l-full' : ''
          } ${last ? 'right-1.5 rounded-r-full' : ''}`}
        />
        {isOpen && (
          <span className="relative ml-1 hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-display font-bold truncate max-w-[calc(100%-8px)]">
            Buka regis
          </span>
        )}
        {isOpen && <span className="relative sm:hidden ml-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />}
        {isDeadline && (
          <span className="relative ml-auto mr-1 hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-display font-bold">
            Deadline
          </span>
        )}
        {isDeadline && <span className="relative sm:hidden ml-auto mr-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white" />}
      </Link>
    );
  }

  return <span className="block h-4 sm:h-6" aria-hidden="true" />;
}
