'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { logoutMember, selfCheckin } from '../actions';
import type { MemberDashboardData, BPRole, AttendanceStatus } from '@/lib/types';

interface DashboardMemberViewProps {
  data: MemberDashboardData;
}

const ROLE_CONFIG: Record<
  BPRole,
  { name: string; bg: string; text: string; border: string; desc: string; icon: string }
> = {
  OG: {
    name: 'Opening Government',
    bg: 'bg-blue-50 border-blue-200/80',
    text: 'text-blue-700',
    border: 'border-blue-500',
    desc: 'Membuka perdebatan, mendefinisikan mosi, dan memberikan argumen awal dari pihak Pemerintah.',
    icon: '🏛️',
  },
  OO: {
    name: 'Opening Opposition',
    bg: 'bg-amber-50 border-amber-200/80',
    text: 'text-amber-800',
    border: 'border-amber-500',
    desc: 'Merespon pembukaan Pemerintah, memberikan sanggahan, dan membangun kasus awal Pihak Oposisi.',
    icon: '🛡️',
  },
  CG: {
    name: 'Closing Government',
    bg: 'bg-emerald-50 border-emerald-200/80',
    text: 'text-emerald-800',
    border: 'border-emerald-500',
    desc: 'Memperluas kasus Pemerintah (Extension), membawa sudut pandang baru, dan menyimpulkan perdebatan.',
    icon: '⚔️',
  },
  CO: {
    name: 'Closing Opposition',
    bg: 'bg-rose-50 border-rose-200/80',
    text: 'text-rose-800',
    border: 'border-rose-500',
    desc: 'Memperluas kasus Oposisi (Extension), memberikan sanggahan pamungkas, dan merangkum kemenangan Oposisi.',
    icon: '🎯',
  },
};

export default function DashboardMemberView({ data }: DashboardMemberViewProps) {
  const router = useRouter();


  const {
    profile,
    targetMemberProfile,
    activeSessionData,
    historyAssignments,
    announcements,
    allActiveMembers,
    upcomingDraftSession,
    myAttendanceStatus,
  } = data;

  const isAdmin = profile.role === 'admin';
  const isViewingOther = targetMemberProfile.id !== profile.id;

  // Self-checkin state (Fase 4d)
  const [checkinStatus, setCheckinStatus] = useState<AttendanceStatus | null>(myAttendanceStatus ?? null);
  const [checkinPending, startCheckinTransition] = useTransition();
  const [checkinMsg, setCheckinMsg] = useState<string | null>(null);

  function handleCheckin(status: AttendanceStatus) {
    if (!upcomingDraftSession) return;
    startCheckinTransition(async () => {
      const res = await selfCheckin(upcomingDraftSession.id, status);
      if (res.success) {
        setCheckinStatus(status);
        setCheckinMsg(status === 'present' ? '✅ Kehadiran kamu tercatat!' : '📝 Status absen kamu tercatat.');
        setTimeout(() => setCheckinMsg(null), 4000);
      } else {
        setCheckinMsg('❌ ' + (res.error ?? 'Gagal menyimpan status kehadiran.'));
        setTimeout(() => setCheckinMsg(null), 5000);
      }
    });
  }

  const handlePreviewChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    if (selectedId) {
      router.push(`/ukm/dashboard?view_as=${selectedId}`);
    } else {
      router.push('/ukm/dashboard');
    }
  };

  const handleResetPreview = () => {
    router.push('/ukm/dashboard');
  };

  // Format date helper
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <main className="min-h-screen bg-bg-main pb-16">
      {/* ─── Navbar ─── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-border-main">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-fg-muted hover:text-fg-primary font-heading font-medium text-sm transition-colors duration-200 group"
          >
            <svg
              className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            UCDS
          </Link>

          {/* User badge + Admin Links */}
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                href="/ukm/admin"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-primary text-white hover:bg-brand-primary-hover font-heading font-semibold text-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Admin Panel</span>
              </Link>
            )}
            {profile.role === 'team_leader' && (
              <Link
                href="/ukm/leader/attendance"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-secondary text-white hover:bg-brand-secondary-hover font-heading font-semibold text-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              >
                <span>📋 Input Absensi Tim</span>
              </Link>
            )}
            <div className="text-right hidden sm:block">
              <span className="font-heading font-semibold text-sm text-fg-primary block">
                {profile.full_name}
              </span>
              <span className="font-body text-xs text-fg-muted capitalize">{profile.role}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-brand-secondary-light flex items-center justify-center text-brand-secondary font-heading font-bold text-sm flex-shrink-0">
              {profile.full_name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </nav>

      {/* ─── Admin Preview Switcher (If Admin) ─── */}
      {isAdmin && (
        <div className="bg-amber-500/10 border-b border-amber-200/60 px-4 sm:px-8 py-2.5">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-amber-900 font-medium">
              <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-bold uppercase tracking-wider text-[10px]">
                Admin Mode
              </span>
              <span>Simulasi Tampilan Dashboard Member:</span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={isViewingOther ? targetMemberProfile.id : ''}
                onChange={handlePreviewChange}
                className="px-3 py-1.5 rounded-xl border border-amber-300 bg-white text-fg-primary text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-heading w-full sm:w-64"
              >
                <option value="">-- Diri Sendiri ({profile.full_name}) --</option>
                {allActiveMembers
                  ?.filter((m) => m.id !== profile.id)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name} ({m.email})
                    </option>
                  ))}
              </select>

              {isViewingOther && (
                <button
                  onClick={handleResetPreview}
                  className="px-3 py-1.5 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-900 font-heading font-semibold text-xs transition-colors duration-200 whitespace-nowrap"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── Hero / Header Section ─── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-8 pt-8 pb-6">
        {isViewingOther && (
          <div className="mb-4 p-3 rounded-2xl bg-blue-50 border border-blue-200 text-blue-800 text-xs flex items-center justify-between">
            <span className="font-medium">
              🔍 Menampilkan dashboard sebagai <strong>{targetMemberProfile.full_name}</strong> ({targetMemberProfile.email})
            </span>
            <button
              onClick={handleResetPreview}
              className="text-blue-600 hover:underline font-bold text-xs"
            >
              Kembali ke akun saya
            </button>
          </div>
        )}

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secondary-light border border-brand-secondary/20 text-brand-secondary text-[11px] font-semibold tracking-widest uppercase mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary animate-pulse" />
          Member Dashboard — Home League
        </div>

        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight leading-tight mb-2">
          Halo, {targetMemberProfile.full_name.split(' ')[0]}
          <span className="text-brand-secondary">.</span>
        </h1>
        <p className="font-body text-sm sm:text-base text-fg-secondary max-w-2xl leading-relaxed">
          Berikut adalah rotasi peran debat BP minggu ini, materi diskusi kelompok, dan pengumuman aktivitas UKM UCDS.
        </p>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ─── Left & Middle Column (2 Cols on lg): Active Session & Announcements ─── */}
          <div className="lg:col-span-2 space-y-8">
          {/* ─── SECTION 0: Self-Checkin Card (Fase 4d) ─── */}
            {upcomingDraftSession && !isViewingOther && (
              <section>
                <div className={`rounded-3xl border p-5 shadow-custom-sm transition-all duration-300 ${
                  checkinStatus === 'present'
                    ? 'bg-emerald-50 border-emerald-200'
                    : checkinStatus === 'absent'
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-amber-50 border-amber-200'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className={`w-2 h-2 rounded-full animate-pulse ${
                          checkinStatus === 'present' ? 'bg-emerald-500' : checkinStatus === 'absent' ? 'bg-slate-400' : 'bg-amber-500'
                        }`} />
                        <span className="font-heading font-bold text-xs uppercase tracking-widest text-fg-muted">
                          Sesi Mendatang
                        </span>
                      </div>
                      <h3 className="font-heading font-extrabold text-base text-fg-primary">
                        {new Date(upcomingDraftSession.session_date + 'T00:00:00').toLocaleDateString('id-ID', {
                          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                        })}
                      </h3>
                      <p className="font-body text-xs text-fg-muted mt-0.5">
                        {upcomingDraftSession.session_type === 'sparring' ? '⚔ Sparring' : '📚 Non-Sparring'}
                        {upcomingDraftSession.motion_materi ? ` · ${upcomingDraftSession.motion_materi}` : ''}
                      </p>

                      {checkinStatus && (
                        <div className={`inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full text-xs font-heading font-semibold border ${
                          checkinStatus === 'present'
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                            : 'bg-slate-100 border-slate-300 text-slate-600'
                        }`}>
                          {checkinStatus === 'present' ? '✓ Kamu sudah konfirmasi hadir' : '✕ Kamu konfirmasi tidak hadir'}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleCheckin('present')}
                        disabled={checkinPending || checkinStatus === 'present'}
                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl font-heading font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 disabled:transform-none ${
                          checkinStatus === 'present'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        ✅ Saya Hadir
                      </button>
                      <button
                        onClick={() => handleCheckin('absent')}
                        disabled={checkinPending || checkinStatus === 'absent'}
                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl font-heading font-semibold text-sm transition-all duration-200 disabled:opacity-60 ${
                          checkinStatus === 'absent'
                            ? 'bg-slate-500 text-white shadow-sm'
                            : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        ❌ Tidak Bisa Hadir
                      </button>
                    </div>
                  </div>

                  {checkinMsg && (
                    <div className="mt-3 px-3 py-2 rounded-xl bg-white/70 border border-white text-xs font-body text-fg-secondary">
                      {checkinMsg}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ─── SECTION 1: Active Weekly Session ─── */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-fg-primary flex items-center gap-2">
                  <span>🏛️</span> Sesi Mingguan Aktif
                </h2>
                {activeSessionData && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-heading font-semibold">
                    Published
                  </span>
                )}
              </div>

              {activeSessionData ? (
                <div className="rounded-3xl border border-border-main bg-white shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden">
                  {/* Session Banner */}
                  <div className="p-6 sm:p-7 border-b border-border-main bg-gradient-to-br from-bg-surface to-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2 text-xs font-body text-fg-muted">
                        <svg className="w-4 h-4 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="font-heading font-medium text-fg-primary">
                          {formatDate(activeSessionData.session.session_date)}
                        </span>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-heading font-semibold capitalize ${
                          activeSessionData.session.session_type === 'sparring'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-blue-100 text-blue-800 border border-blue-200'
                        }`}
                      >
                        {activeSessionData.session.session_type === 'sparring'
                          ? '🔥 Sparring Session'
                          : '📚 Non-Sparring Session'}
                      </span>
                    </div>

                    {/* Motion / Topic */}
                    <div className="mb-6">
                      <span className="text-[11px] font-heading font-semibold uppercase tracking-wider text-fg-muted block mb-1">
                        {activeSessionData.session.session_type === 'sparring'
                          ? 'Mosi Debat Sparring'
                          : 'Materi / Topik Diskusi'}
                      </span>
                      <blockquote className="font-heading font-bold text-lg sm:text-xl text-fg-primary leading-snug border-l-4 border-brand-primary pl-4 py-1 bg-brand-primary-light/30 rounded-r-2xl">
                        {activeSessionData.session.motion_materi || 'Materi/Mosi belum ditentukan.'}
                      </blockquote>
                    </div>

                    {/* Role Card Banner */}
                    {activeSessionData.teamRoleInfo ? (
                      (() => {
                        const info = activeSessionData.teamRoleInfo;
                        const roleConfig = ROLE_CONFIG[info.role];
                        return (
                          <div className="space-y-4">
                            <div
                              className={`p-5 rounded-2xl border ${roleConfig.bg} ${roleConfig.border} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}
                            >
                              <div className="flex items-start gap-3.5">
                                <span className="text-3xl">{roleConfig.icon}</span>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap mb-1">
                                    <span className="font-heading font-extrabold text-2xl tracking-tight text-fg-primary">
                                      {info.role}
                                    </span>
                                    <span className={`font-heading font-bold text-sm px-2.5 py-0.5 rounded-lg ${roleConfig.text} bg-white/80 border border-current`}>
                                      {roleConfig.name}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-lg bg-brand-primary-light text-brand-primary border border-brand-primary/20 font-heading font-bold text-xs">
                                      {info.team_name}
                                    </span>
                                  </div>
                                  <p className="font-body text-xs text-fg-secondary mt-1 max-w-md leading-relaxed">
                                    {roleConfig.desc}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Representative Special Indicator */}
                            {info.is_representative && (
                              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm flex items-center gap-3">
                                <span className="text-2xl">⭐</span>
                                <div>
                                  <h4 className="font-heading font-extrabold text-sm tracking-wide">
                                    Kamu Maju Sparring Minggu Ini!
                                  </h4>
                                  <p className="font-body text-xs text-amber-100 opacity-90 mt-0.5">
                                    Kamu terpilih sebagai perwakilan utama untuk membawakan role <strong>{info.role}</strong> dari tim <strong>{info.team_name}</strong> di sesi sparring. Persiapkan argumen terbaikmu!
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()
                    ) : (
                      <div className="p-4 rounded-2xl bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs font-body">
                        Tim kamu belum mendapatkan role assignment untuk sesi ini, atau kamu belum terdaftar dalam tim.
                      </div>
                    )}
                  </div>

                  {/* Teammates & Co-Role Teams Section */}
                  {activeSessionData.teamRoleInfo && (
                    <div className="p-6 bg-white space-y-4">
                      {/* My Team Members */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-heading font-semibold text-fg-primary">
                          <svg className="w-4 h-4 text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>Anggota {activeSessionData.teamRoleInfo.team_name} ({activeSessionData.teamRoleInfo.role})</span>
                        </div>

                        <p className="font-body text-xs text-fg-muted bg-bg-surface p-3 rounded-xl border border-border-main">
                          💡 <strong>Instruksi Sistem:</strong> Seluruh anggota tim di-assign ke role <em>{activeSessionData.teamRoleInfo.role}</em>. Berdiskusilah bersama untuk mempersiapkan materi perdebatan.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {activeSessionData.teamRoleInfo.team_members.map((tm) => {
                            const isSelf = tm.member_id === targetMemberProfile.id;
                            const isRep = activeSessionData.teamRoleInfo?.representative?.member_id === tm.member_id;
                            return (
                              <div
                                key={tm.member_id}
                                className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                                  isSelf
                                    ? 'bg-brand-primary-light/40 border-brand-primary/30'
                                    : 'bg-bg-surface border-border-main'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 overflow-hidden">
                                  <div className="w-8 h-8 rounded-full bg-brand-secondary-light flex items-center justify-center text-brand-secondary font-heading font-bold text-xs flex-shrink-0">
                                    {tm.full_name.charAt(0).toUpperCase()}
                                  </div>
                                  <div className="truncate">
                                    <span className="font-heading font-semibold text-xs text-fg-primary block truncate">
                                      {tm.full_name} {isSelf && <span className="text-brand-primary font-bold">(Kamu)</span>}
                                    </span>
                                  </div>
                                </div>

                                {isRep && (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-heading font-bold flex items-center gap-1 shrink-0">
                                    ⭐ Representative
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Other Teams in Same Role */}
                      {activeSessionData.teamRoleInfo.coRoleTeams.length > 0 && (
                        <div className="pt-3 border-t border-border-main space-y-2">
                          <span className="text-xs font-heading font-semibold text-fg-muted block">
                            Tim Lain yang Mendapat Role {activeSessionData.teamRoleInfo.role}:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {activeSessionData.teamRoleInfo.coRoleTeams.map((coTeam) => (
                              <div key={coTeam.team_id} className="px-3 py-2 rounded-xl bg-bg-surface border border-border-main text-xs">
                                <span className="font-heading font-bold text-fg-primary block">{coTeam.team_name}</span>
                                <span className="font-body text-fg-muted text-[11px]">
                                  {coTeam.members.map((m) => m.full_name).join(', ') || 'Tidak ada anggota'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-border-hover bg-bg-surface p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand-primary-light flex items-center justify-center text-brand-primary mx-auto">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="font-heading font-bold text-base text-fg-primary">
                    Belum Ada Sesi Mingguan Aktif
                  </h3>
                  <p className="font-body text-xs text-fg-muted max-w-md mx-auto leading-relaxed">
                    Admin belum mempublikasikan jadwal rotasi peran Home League untuk minggu ini. Silakan cek kembali dalam waktu dekat.
                  </p>
                </div>
              )}
            </section>

            {/* ─── SECTION 2: Quiz & Aktivitas (Announcements) ─── */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-fg-primary flex items-center gap-2">
                  <span>🧩</span> Quiz & Aktivitas
                </h2>
                <span className="text-xs font-body text-fg-muted">Fase 5 Ready</span>
              </div>

              {announcements.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {announcements.map((ann) => (
                    <a
                      key={ann.id}
                      href={ann.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group p-5 rounded-3xl border border-border-main bg-white hover:border-brand-primary/40 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="w-8 h-8 rounded-xl bg-brand-secondary-light flex items-center justify-center text-brand-secondary">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                          </span>
                          <svg className="w-4 h-4 text-fg-muted group-hover:text-brand-primary transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </div>
                        <h3 className="font-heading font-bold text-base text-fg-primary group-hover:text-brand-primary transition-colors duration-200">
                          {ann.title}
                        </h3>
                        {ann.description && (
                          <p className="font-body text-xs text-fg-secondary leading-relaxed line-clamp-3">
                            {ann.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-border-main flex items-center justify-between text-xs font-heading font-semibold text-brand-primary">
                        <span>Buka Link Aktivitas</span>
                        <span>→</span>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-border-hover bg-bg-surface p-6 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-brand-secondary-light flex items-center justify-center text-brand-secondary">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="font-heading font-bold text-sm text-fg-primary">
                    Belum Ada Quiz atau Aktivitas Aktif
                  </h3>
                  <p className="font-body text-xs text-fg-muted max-w-sm">
                    Link quiz atau pengumuman aktivitas dari admin akan muncul di section ini.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* ─── Right Column (1 Col on lg): History & Profile ─── */}
          <div className="space-y-8">
            {/* Profile Info Card */}
            <div className="rounded-3xl border border-border-main bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-secondary-light flex items-center justify-center text-brand-secondary font-heading font-extrabold text-lg shrink-0">
                  {targetMemberProfile.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <h3 className="font-heading font-bold text-base text-fg-primary truncate">
                    {targetMemberProfile.full_name}
                  </h3>
                  <p className="font-body text-xs text-fg-muted truncate">{targetMemberProfile.email}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-border-main space-y-2 text-xs font-body">
                <div className="flex justify-between items-center">
                  <span className="text-fg-muted">Role Pengguna</span>
                  <span className={`font-heading font-semibold px-2 py-0.5 rounded-full text-[11px] capitalize ${
                    targetMemberProfile.role === 'admin'
                      ? 'bg-brand-primary-light text-brand-primary border border-brand-primary/20'
                      : targetMemberProfile.role === 'team_leader'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-brand-secondary-light text-brand-secondary'
                  }`}>
                    {targetMemberProfile.role === 'team_leader' ? 'Team Leader' : targetMemberProfile.role}
                  </span>
                </div>
              </div>

              {!isViewingOther && (
                <form action={logoutMember} className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl border border-border-main text-fg-muted hover:text-fg-primary hover:border-border-hover font-heading font-medium text-xs transition-all duration-200"
                  >
                    Logout
                  </button>
                </form>
              )}
            </div>

            {/* ─── SECTION 3: Riwayat Peran (Role History) ─── */}
            <section className="rounded-3xl border border-border-main bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-base text-fg-primary flex items-center gap-2">
                  <span>📜</span> Riwayat Peran
                </h3>
                <span className="text-[11px] font-heading text-fg-muted">Histori</span>
              </div>

              {historyAssignments.length > 0 ? (
                <div className="space-y-3">
                  {historyAssignments.map((h) => {
                    const cfg = ROLE_CONFIG[h.role];
                    return (
                      <div
                        key={h.id}
                        className="p-3.5 rounded-2xl bg-bg-surface border border-border-main flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 overflow-hidden">
                          <div className="flex items-center gap-2">
                            <span className={`font-heading font-extrabold text-sm px-2 py-0.5 rounded-md ${cfg.bg} ${cfg.text} border border-current`}>
                              {h.role}
                            </span>
                            <span className="font-heading font-semibold text-fg-primary truncate">
                              {cfg.name}
                            </span>
                          </div>
                          <p className="font-body text-[11px] text-fg-muted truncate">
                            {formatDate(h.session_date)} • {h.session_type === 'sparring' ? 'Sparring' : 'Non-Sparring'}
                          </p>
                        </div>

                        {h.is_representative && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-heading font-bold shrink-0">
                            ⭐ Rep
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-bg-surface border border-dashed border-border-main text-center">
                  <p className="font-body text-xs text-fg-muted">
                    Belum ada histori rotasi peran di minggu-minggu sebelumnya.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
