'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import type { Competition } from '@/lib/types';

interface CompetitionCalendarProps {
  competitions: Competition[];
}

interface EventMilestone {
  competition: Competition;
  type: 'reg_open' | 'reg_deadline' | 'event_day';
}

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function CompetitionCalendar({ competitions }: CompetitionCalendarProps) {
  // ─── 1. Determine Default Month/Year ───────────────────────────────────────
  const defaultMonthYear = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];

    // Find all upcoming competitions based on earliest date (reg_open_date or date_start)
    const upcoming = competitions
      .map((c) => {
        const earliestDate = c.reg_open_date || c.date_start;
        return { competition: c, earliestDate };
      })
      .filter((item) => item.earliestDate >= todayStr)
      .sort((a, b) => a.earliestDate.localeCompare(b.earliestDate));

    if (upcoming.length > 0) {
      const targetDate = new Date(upcoming[0].earliestDate + 'T00:00:00');
      return { month: targetDate.getMonth(), year: targetDate.getFullYear() };
    }

    // Fallback: If no upcoming event, search for any latest event or use current month
    if (competitions.length > 0) {
      const sortedAll = [...competitions].sort((a, b) =>
        (a.reg_open_date || a.date_start).localeCompare(b.reg_open_date || b.date_start)
      );
      const targetDate = new Date((sortedAll[0].reg_open_date || sortedAll[0].date_start) + 'T00:00:00');
      return { month: targetDate.getMonth(), year: targetDate.getFullYear() };
    }

    const now = new Date();
    return { month: now.getMonth(), year: now.getFullYear() };
  }, [competitions]);

  const [currentMonth, setCurrentMonth] = useState(defaultMonthYear.month);
  const [currentYear, setCurrentYear] = useState(defaultMonthYear.year);
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);

  // ─── 2. Month Navigation ───────────────────────────────────────────────────
  function prevMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
    setSelectedDateStr(null);
  }

  function nextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDateStr(null);
  }

  function resetToDefault() {
    setCurrentMonth(defaultMonthYear.month);
    setCurrentYear(defaultMonthYear.year);
    setSelectedDateStr(null);
  }

  // ─── 3. Build Calendar Days Matrix ─────────────────────────────────────────
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const days: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];

    // Previous month padding
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const prevDate = new Date(currentYear, currentMonth - 1, dayNum);
      const dateStr = prevDate.toISOString().split('T')[0];
      days.push({ dateStr, dayNum, isCurrentMonth: false });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const padD = String(d).padStart(2, '0');
      const padM = String(currentMonth + 1).padStart(2, '0');
      const dateStr = `${currentYear}-${padM}-${padD}`;
      days.push({ dateStr, dayNum: d, isCurrentMonth: true });
    }

    // Next month padding to fill grid 35 or 42
    const totalCells = days.length <= 35 ? 35 : 42;
    const remaining = totalCells - days.length;
    for (let d = 1; d <= remaining; d++) {
      const padD = String(d).padStart(2, '0');
      const nextM = currentMonth + 1 === 12 ? 1 : currentMonth + 2;
      const nextY = currentMonth + 1 === 12 ? currentYear + 1 : currentYear;
      const padM = String(nextM).padStart(2, '0');
      const dateStr = `${nextY}-${padM}-${padD}`;
      days.push({ dateStr, dayNum: d, isCurrentMonth: false });
    }

    return days;
  }, [currentMonth, currentYear]);

  // ─── 4. Map Dates to Events & Milestones ──────────────────────────────────
  const dateEventsMap = useMemo(() => {
    const map: Record<string, EventMilestone[]> = {};

    competitions.forEach((c) => {
      // 1. Reg Open Date
      if (c.reg_open_date) {
        if (!map[c.reg_open_date]) map[c.reg_open_date] = [];
        map[c.reg_open_date].push({ competition: c, type: 'reg_open' });
      }

      // 2. Reg Deadline
      if (c.reg_deadline) {
        if (!map[c.reg_deadline]) map[c.reg_deadline] = [];
        map[c.reg_deadline].push({ competition: c, type: 'reg_deadline' });
      }

      // 3. Event Days (date_start to date_end)
      if (c.date_start) {
        const start = new Date(c.date_start + 'T00:00:00');
        const end = c.date_end ? new Date(c.date_end + 'T00:00:00') : start;

        // Iterate through range (max 14 days safety limit)
        const curr = new Date(start);
        let count = 0;
        while (curr <= end && count < 14) {
          const dateStr = curr.toISOString().split('T')[0];
          if (!map[dateStr]) map[dateStr] = [];
          // Avoid duplicate milestone entry if already listed as reg_open/deadline
          const exists = map[dateStr].some(
            (m) => m.competition.id === c.id && m.type === 'event_day'
          );
          if (!exists) {
            map[dateStr].push({ competition: c, type: 'event_day' });
          }
          curr.setDate(curr.getDate() + 1);
          count++;
        }
      }
    });

    return map;
  }, [competitions]);

  // Total events in selected month
  const monthEventCount = useMemo(() => {
    const padM = String(currentMonth + 1).padStart(2, '0');
    const prefix = `${currentYear}-${padM}`;

    const uniqueCompIds = new Set<string>();
    Object.keys(dateEventsMap).forEach((dateStr) => {
      if (dateStr.startsWith(prefix)) {
        dateEventsMap[dateStr].forEach((m) => uniqueCompIds.add(m.competition.id));
      }
    });
    return uniqueCompIds.size;
  }, [currentMonth, currentYear, dateEventsMap]);

  // Selected date's events
  const selectedDateEvents = selectedDateStr ? dateEventsMap[selectedDateStr] || [] : [];

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* ─── Legend & View Info Bar ─── */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5E0D8] text-xs font-body">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-display font-bold text-[#18181B]">Legenda Kalender:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-[#4B5563]">Mulai Registrasi</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-[#4B5563]">Deadline Registrasi</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
            <span className="text-[#4B5563]">Hari-H Event</span>
          </div>
        </div>

        <button
          onClick={resetToDefault}
          className="text-[#2563EB] hover:underline font-display font-bold text-xs flex items-center gap-1"
        >
          <span>🎯 Ke Event Terdekat</span>
        </button>
      </div>

      {/* ─── Calendar Main Card ─── */}
      <div className="rounded-3xl border-2 border-[#E5E0D8] bg-[#FFFDF9] overflow-hidden shadow-[2px_4px_12px_-2px_rgba(24,24,27,0.06)]">
        {/* Calendar Header: Controls & Month Year */}
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-[#E5E0D8] bg-[#FAF8F5]">
          <div className="flex items-center gap-3">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#18181B] tracking-tight">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </h2>
            {monthEventCount > 0 ? (
              <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] font-display text-xs font-bold">
                {monthEventCount} Event
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-[#F4EFE6] border border-[#E5E0D8] text-[#9CA3AF] font-display text-xs">
                Kosong
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={prevMonth}
              className="w-9 h-9 rounded-xl border-2 border-[#E5E0D8] hover:border-[#18181B] bg-white flex items-center justify-center text-[#18181B] font-display font-bold transition-all active:scale-95"
              aria-label="Bulan Sebelumnya"
            >
              ‹
            </button>
            <button
              onClick={nextMonth}
              className="w-9 h-9 rounded-xl border-2 border-[#E5E0D8] hover:border-[#18181B] bg-white flex items-center justify-center text-[#18181B] font-display font-bold transition-all active:scale-95"
              aria-label="Bulan Berikutnya"
            >
              ›
            </button>
          </div>
        </div>

        {/* Calendar Weekday Names */}
        <div className="grid grid-cols-7 border-b-2 border-[#E5E0D8] bg-[#F4EFE6] text-center font-display text-xs font-bold text-[#4B5563] py-2.5">
          {WEEKDAYS.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Calendar Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-[#E5E0D8] bg-[#E5E0D8]/30">
          {calendarDays.map(({ dateStr, dayNum, isCurrentMonth }) => {
            const milestones = dateEventsMap[dateStr] || [];
            const hasEvents = milestones.length > 0;
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDateStr;

            const hasRegOpen = milestones.some((m) => m.type === 'reg_open');
            const hasRegDeadline = milestones.some((m) => m.type === 'reg_deadline');
            const hasEventDay = milestones.some((m) => m.type === 'event_day');

            return (
              <div
                key={dateStr}
                onClick={() => {
                  if (hasEvents) {
                    setSelectedDateStr(isSelected ? null : dateStr);
                  }
                }}
                className={`min-h-[72px] sm:min-h-[96px] p-1.5 sm:p-2 bg-[#FFFDF9] transition-all flex flex-col justify-between ${
                  !isCurrentMonth ? 'opacity-30 bg-[#F4EFE6]' : ''
                } ${
                  hasEvents
                    ? 'cursor-pointer hover:bg-[#EFF6FF]/50'
                    : ''
                } ${
                  isSelected
                    ? 'ring-2 ring-[#2563EB] ring-inset bg-[#EFF6FF]/60'
                    : ''
                }`}
              >
                {/* Top: Day Number & Today Badge */}
                <div className="flex items-center justify-between">
                  <span
                    className={`font-display text-xs sm:text-sm font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                      isToday
                        ? 'bg-[#FF5E36] text-white'
                        : isCurrentMonth
                        ? 'text-[#18181B]'
                        : 'text-[#9CA3AF]'
                    }`}
                  >
                    {dayNum}
                  </span>

                  {hasEvents && (
                    <span className="text-[10px] font-display font-bold px-1.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] sm:hidden">
                      {milestones.length}
                    </span>
                  )}
                </div>

                {/* Bottom: Milestone Badges (Desktop & Tablet) */}
                <div className="space-y-1 mt-1">
                  {/* Dots indicator on small mobile */}
                  <div className="flex items-center gap-1 sm:hidden">
                    {hasRegOpen && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                    {hasRegDeadline && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                    {hasEventDay && <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />}
                  </div>

                  {/* Desktop badges */}
                  <div className="hidden sm:block space-y-1">
                    {milestones.slice(0, 2).map((m, idx) => {
                      const colorClass =
                        m.type === 'reg_open'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : m.type === 'reg_deadline'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-[#EFF6FF] text-[#1E3A8A] border-[#BFDBFE]';

                      const label =
                        m.type === 'reg_open'
                          ? '🚀 Buka Reg'
                          : m.type === 'reg_deadline'
                          ? '⏰ Deadline'
                          : '🏆 Hari-H';

                      return (
                        <div
                          key={idx}
                          className={`text-[10px] font-heading font-semibold px-1.5 py-0.5 rounded-md border truncate leading-tight ${colorClass}`}
                          title={`${m.competition.title} (${label})`}
                        >
                          {label}: {m.competition.title}
                        </div>
                      );
                    })}

                    {milestones.length > 2 && (
                      <div className="text-[9px] font-display text-[#9CA3AF] font-bold pl-1">
                        +{milestones.length - 2} event lagi
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty Month Notice */}
        {monthEventCount === 0 && (
          <div className="p-8 text-center bg-[#FAF8F5] border-t-2 border-[#E5E0D8]">
            <p className="font-display font-bold text-[#18181B] text-sm mb-1">
              Tidak ada jadwal kompetisi atau registrasi di bulan {MONTH_NAMES[currentMonth]} {currentYear}
            </p>
            <p className="font-body text-xs text-[#4B5563] max-w-sm mx-auto mb-3">
              Gunakan panah navigasi di atas atau klik tombol di bawah untuk melompat ke bulan event terdekat.
            </p>
            <button
              onClick={resetToDefault}
              className="px-4 py-2 rounded-full bg-[#18181B] text-white font-display font-bold text-xs hover:bg-[#FF5E36] transition-all duration-300"
            >
              Lihat Event Terdekat
            </button>
          </div>
        )}
      </div>

      {/* ─── Selected Date Event Preview ─── */}
      {selectedDateStr && (
        <div className="rounded-3xl border-2 border-[#2563EB]/20 bg-[#FFFDF9] p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b-2 border-[#E5E0D8] pb-3">
            <h3 className="font-display font-bold text-[#18181B] text-base flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5E36] animate-pulse" />
              Event pada{' '}
              {new Date(selectedDateStr + 'T00:00:00').toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </h3>
            <button
              onClick={() => setSelectedDateStr(null)}
              className="text-[#9CA3AF] hover:text-[#18181B] font-display font-bold text-xs"
            >
              ✕ Tutup
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedDateEvents.map((m, idx) => {
              const c = m.competition;
              const typeLabel =
                m.type === 'reg_open'
                  ? '🚀 Pembukaan Registrasi'
                  : m.type === 'reg_deadline'
                  ? '⏰ Deadline Registrasi'
                  : '🏆 Hari-H Pelaksanaan Event';

              const typeBadgeColor =
                m.type === 'reg_open'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : m.type === 'reg_deadline'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-[#EFF6FF] text-[#1E3A8A] border-[#BFDBFE]';

              return (
                <div
                  key={idx}
                  className="rounded-2xl border-2 border-[#E5E0D8] bg-[#FAF8F5] p-4 flex flex-col justify-between gap-3 hover:border-[#18181B]/20 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-display font-bold border ${typeBadgeColor}`}
                      >
                        {typeLabel}
                      </span>
                      <span className="text-[11px] font-display font-bold text-[#9CA3AF] uppercase">
                        {c.category}
                      </span>
                    </div>

                    <h4 className="font-display font-extrabold text-base text-[#18181B] leading-snug">
                      {c.title}
                    </h4>

                    {c.subtitle && (
                      <p className="font-body text-xs text-[#4B5563] italic">{c.subtitle}</p>
                    )}

                    <div className="font-body text-xs text-[#4B5563] space-y-1 pt-1">
                      {c.location && (
                        <div className="flex items-center gap-1.5">
                          <span>📍 {c.location}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <span>
                          📅 Hari-H:{' '}
                          {new Date(c.date_start + 'T00:00:00').toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                          {c.date_end
                            ? ` - ${new Date(c.date_end + 'T00:00:00').toLocaleDateString(
                                'id-ID',
                                { day: 'numeric', month: 'short', year: 'numeric' }
                              )}`
                            : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/competition/${c.id}`}
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full bg-[#18181B] text-white font-display font-bold text-xs hover:bg-[#FF5E36] transition-all duration-300 mt-1"
                  >
                    <span>Lihat Detail Event</span>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
