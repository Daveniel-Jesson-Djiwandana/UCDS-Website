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
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-2xl bg-bg-surface border border-border-main text-xs font-body">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-heading font-semibold text-fg-primary">Legenda Kalender:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-fg-secondary">Mulai Registrasi</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-fg-secondary">Deadline Registrasi</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-primary" />
            <span className="text-fg-secondary">Hari-H Event</span>
          </div>
        </div>

        <button
          onClick={resetToDefault}
          className="text-brand-primary hover:underline font-heading font-semibold text-xs flex items-center gap-1"
        >
          <span>🎯 Ke Event Terdekat</span>
        </button>
      </div>

      {/* ─── Calendar Main Card ─── */}
      <div className="rounded-3xl border border-border-main bg-white shadow-custom-sm overflow-hidden">
        {/* Calendar Header: Controls & Month Year */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-main bg-bg-surface/50">
          <div className="flex items-center gap-3">
            <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-fg-primary tracking-tight">
              {MONTH_NAMES[currentMonth]} {currentYear}
            </h2>
            {monthEventCount > 0 ? (
              <span className="px-2.5 py-0.5 rounded-full bg-brand-primary-light border border-brand-primary/20 text-brand-primary font-heading text-xs font-semibold">
                {monthEventCount} Event
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-500 font-heading text-xs">
                Kosong
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={prevMonth}
              className="w-9 h-9 rounded-xl border border-border-main hover:border-brand-primary hover:text-brand-primary bg-white flex items-center justify-center text-fg-primary transition-all active:scale-95"
              aria-label="Bulan Sebelumnya"
            >
              ‹
            </button>
            <button
              onClick={nextMonth}
              className="w-9 h-9 rounded-xl border border-border-main hover:border-brand-primary hover:text-brand-primary bg-white flex items-center justify-center text-fg-primary transition-all active:scale-95"
              aria-label="Bulan Berikutnya"
            >
              ›
            </button>
          </div>
        </div>

        {/* Calendar Weekday Names */}
        <div className="grid grid-cols-7 border-b border-border-main bg-slate-50 text-center font-heading text-xs font-bold text-fg-muted py-2.5">
          {WEEKDAYS.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Calendar Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-border-main bg-border-main/20">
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
                className={`min-h-[72px] sm:min-h-[96px] p-1.5 sm:p-2 bg-white transition-all flex flex-col justify-between ${
                  !isCurrentMonth ? 'opacity-35 bg-slate-50/50' : ''
                } ${
                  hasEvents
                    ? 'cursor-pointer hover:bg-brand-primary/5 hover:border-brand-primary/30'
                    : ''
                } ${
                  isSelected
                    ? 'ring-2 ring-brand-primary ring-inset bg-brand-primary/5'
                    : ''
                }`}
              >
                {/* Top: Day Number & Today Badge */}
                <div className="flex items-center justify-between">
                  <span
                    className={`font-heading text-xs sm:text-sm font-semibold w-6 h-6 rounded-full flex items-center justify-center ${
                      isToday
                        ? 'bg-brand-primary text-white font-bold'
                        : isCurrentMonth
                        ? 'text-fg-primary'
                        : 'text-fg-muted'
                    }`}
                  >
                    {dayNum}
                  </span>

                  {hasEvents && (
                    <span className="text-[10px] font-heading font-bold px-1.5 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary sm:hidden">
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
                    {hasEventDay && <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />}
                  </div>

                  {/* Desktop badges */}
                  <div className="hidden sm:block space-y-1">
                    {milestones.slice(0, 2).map((m, idx) => {
                      const colorClass =
                        m.type === 'reg_open'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : m.type === 'reg_deadline'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200';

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
                      <div className="text-[9px] font-heading text-fg-muted font-semibold pl-1">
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
          <div className="p-8 text-center bg-bg-surface/50 border-t border-border-main">
            <p className="font-heading font-semibold text-fg-primary text-sm mb-1">
              Tidak ada jadwal kompetisi atau registrasi di bulan {MONTH_NAMES[currentMonth]} {currentYear}
            </p>
            <p className="font-body text-xs text-fg-muted max-w-sm mx-auto mb-3">
              Gunakan panah navigasi di atas atau klik tombol di bawah untuk melompat ke bulan event terdekat.
            </p>
            <button
              onClick={resetToDefault}
              className="px-4 py-2 rounded-xl bg-brand-primary text-white font-heading font-semibold text-xs hover:bg-brand-primary-hover transition-all"
            >
              Lihat Event Terdekat
            </button>
          </div>
        )}
      </div>

      {/* ─── Selected Date Event Preview Drawer / Popover ─── */}
      {selectedDateStr && (
        <div className="rounded-3xl border border-brand-primary/30 bg-white p-6 shadow-md space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-border-main pb-3">
            <h3 className="font-heading font-bold text-fg-primary text-base flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-pulse" />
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
              className="text-fg-muted hover:text-fg-primary font-heading text-xs"
            >
              ✕ Tutup Preview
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
                  : 'bg-blue-50 text-blue-700 border-blue-200';

              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-border-main bg-bg-surface p-4 flex flex-col justify-between gap-3 hover:border-brand-primary/40 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-heading font-bold border ${typeBadgeColor}`}
                      >
                        {typeLabel}
                      </span>
                      <span className="text-[11px] font-heading font-semibold text-fg-muted uppercase">
                        {c.category}
                      </span>
                    </div>

                    <h4 className="font-heading font-extrabold text-base text-fg-primary leading-snug">
                      {c.title}
                    </h4>

                    {c.subtitle && (
                      <p className="font-body text-xs text-fg-secondary italic">{c.subtitle}</p>
                    )}

                    <div className="font-body text-xs text-fg-muted space-y-1 pt-1">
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
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-brand-primary text-white font-heading font-semibold text-xs hover:bg-brand-primary-hover transition-all mt-1"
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
