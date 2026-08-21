'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { logoutMember, selfCheckin } from '../actions';
import type { MemberDashboardData, BPRole, AttendanceStatus } from '@/lib/types';
import {
  SmallSparkle,
  SparkleDoodle,
  DebateMotifEmblem,
  HandwrittenUnderline,
  WashiTape,
} from '@/components/handdrawn/Doodles';

interface DashboardMemberViewProps {
  data: MemberDashboardData;
}

const ROLE_CONFIG: Record<
  BPRole,
  { name: string; bg: string; text: string; border: string; desc: string; icon: string }
> = {
  OG: {
    name: 'Opening Government',
    bg: 'bg-[#EFF6FF]',
    text: 'text-[#1E3A8A]',
    border: 'border-[#18181B]',
    desc: 'Membuka perdebatan, mendefinisikan mosi, dan memberikan argumen awal dari pihak Pemerintah.',
    icon: '🏛️',
  },
  OO: {
    name: 'Opening Opposition',
    bg: 'bg-[#FFFBEB]',
    text: 'text-[#92400E]',
    border: 'border-[#18181B]',
    desc: 'Merespon pembukaan Pemerintah, memberikan sanggahan, dan membangun kasus awal Pihak Oposisi.',
    icon: '🛡️',
  },
  CG: {
    name: 'Closing Government',
    bg: 'bg-[#F0FDFA]',
    text: 'text-[#115E59]',
    border: 'border-[#18181B]',
    desc: 'Memperluas kasus Pemerintah (Extension), membawa sudut pandang baru, dan menyimpulkan perdebatan.',
    icon: '⚔️',
  },
  CO: {
    name: 'Closing Opposition',
    bg: 'bg-[#FFF1F2]',
    text: 'text-[#9F1239]',
    border: 'border-[#18181B]',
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
  const [checkinStatus, setCheckinStatus] = useState<AttendanceStatus | null>(
    myAttendanceStatus ?? null
  );
  const [checkinPending, startCheckinTransition] = useTransition();
  const [checkinMsg, setCheckinMsg] = useState<string | null>(null);

  function handleCheckin(status: AttendanceStatus) {
    if (!upcomingDraftSession) return;
    startCheckinTransition(async () => {
      const res = await selfCheckin(upcomingDraftSession.id, status);
      if (res.success) {
        setCheckinStatus(status);
        setCheckinMsg(
          status === 'present'
            ? '✅ Kehadiran kamu berhasil dicatat!'
            : '📝 Konfirmasi ketidakhadiran berhasil dicatat.'
        );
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
    <main className="min-h-screen bg-[#FAF8F5] pb-16 flex flex-col">
      {/* ─── Navbar ─── */}
      <nav className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b-2 border-[#18181B]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-[#4B5563] hover:text-[#18181B] font-display font-semibold text-sm transition-colors duration-200 group"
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
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md overflow-hidden bg-white border border-[#18181B]/15 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/Logo UCDS 2027.jpeg"
                  alt="Logo UCDS"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <span>UCDS</span>
            </div>
          </Link>

          {/* User badge + Admin / Leader Links */}
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                href="/ukm/admin"
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#18181B] text-white hover:bg-[#FF5E36] hover:border-[#18181B] border-2 border-[#18181B] font-display font-bold text-xs transition-all duration-200 hover:-translate-y-0.5 shadow-[2px_2px_0px_#18181B]"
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
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF5E36] text-white hover:bg-[#E84B25] border-2 border-[#18181B] font-display font-bold text-xs transition-all duration-200 hover:-translate-y-0.5 shadow-[2px_2px_0px_#18181B]"
              >
                <span>📋 Input Absensi Tim</span>
              </Link>
            )}
            <div className="text-right hidden sm:block">
              <span className="font-display font-bold text-sm text-[#18181B] block">
                {profile.full_name}
              </span>
              <span className="font-body text-xs text-[#4B5563] capitalize font-medium">{profile.role}</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#FFF2EE] border-2 border-[#18181B] flex items-center justify-center text-[#FF5E36] font-display font-extrabold text-sm flex-shrink-0 shadow-[1px_1px_0px_#18181B]">
              {profile.full_name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </nav>

      {/* ─── Admin Preview Switcher (If Admin) ─── */}
      {isAdmin && (
        <div className="bg-[#FFFBEB] border-b-2 border-[#18181B] px-4 sm:px-8 py-3">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#18181B] font-medium">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FDE68A] text-[#92400E] border border-[#18181B] font-display font-bold uppercase tracking-wider text-[10px]">
                Mode Admin
              </span>
              <span className="font-body font-semibold">Simulasi Tampilan Dashboard Member:</span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={isViewingOther ? targetMemberProfile.id : ''}
                onChange={handlePreviewChange}
                className="px-3.5 py-1.5 rounded-xl border-2 border-[#18181B] bg-white text-[#18181B] text-xs focus:outline-none focus:ring-2 focus:ring-[#FF5E36]/30 font-display font-bold w-full sm:w-64 shadow-[2px_2px_0px_#18181B]"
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
                  className="px-4 py-1.5 rounded-full bg-[#18181B] text-white hover:bg-[#FF5E36] border-2 border-[#18181B] font-display font-bold text-xs transition-all duration-200 whitespace-nowrap shadow-[2px_2px_0px_#18181B]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── Hero / Header Section ─── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-8 pt-8 pb-6 w-full relative">
        {isViewingOther && (
          <div className="mb-5 p-4 rounded-2xl bg-[#EFF6FF] border-2 border-[#18181B] text-[#1E3A8A] text-xs flex items-center justify-between shadow-[3px_3px_0px_#18181B]">
            <span className="font-body">
              🔍 Menampilkan dashboard sebagai <strong>{targetMemberProfile.full_name}</strong> ({targetMemberProfile.email})
            </span>
            <button
              onClick={handleResetPreview}
              className="text-[#2563EB] hover:text-[#FF5E36] font-display font-bold text-xs underline"
            >
              Kembali ke akun saya
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 mb-3">
          <SmallSparkle size={14} color="#FF5E36" />
          <span className="font-display font-bold text-[10px] uppercase tracking-[0.2em] text-[#FF5E36]">
            Member Dashboard · Home League
          </span>
        </div>

        <div className="relative">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight leading-tight mb-2">
            Halo, {targetMemberProfile.full_name.split(' ')[0]}{' '}
            <span className="relative inline-block">
              <span className="font-handwritten text-[#FF5E36]">Debater</span>
              <HandwrittenUnderline width={100} color="#FACC15" className="absolute -bottom-1 left-0" />
            </span>
            !
          </h1>
          <SparkleDoodle size={24} color="#FF5E36" className="absolute -top-3 right-0 sm:right-10 opacity-70 animate-float" />
        </div>

        <p className="font-body text-sm sm:text-base text-[#4B5563] max-w-2xl leading-relaxed mt-2">
          Berikut adalah rotasi peran debat BP minggu ini, materi diskusi kelompok, dan pengumuman aktivitas UKM UCDS.
        </p>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 w-full flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ─── Left & Middle Column (2 Cols on lg): Active Session & Announcements ─── */}
          <div className="lg:col-span-2 space-y-8">
            {/* ─── SECTION 0: Self-Checkin Card (Fase 4d) ─── */}
            {upcomingDraftSession && !isViewingOther && (
              <section>
                <div
                  className={`rounded-3xl border-2 border-[#18181B] p-6 shadow-[4px_4px_0px_#18181B] transition-all duration-300 ${
                    checkinStatus === 'present'
                      ? 'bg-[#F0FDFA]'
                      : checkinStatus === 'absent'
                      ? 'bg-[#F4EFE6]'
                      : 'bg-[#FFF2EE]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-full border border-[#18181B] ${
                            checkinStatus === 'present'
                              ? 'bg-[#10B981]'
                              : checkinStatus === 'absent'
                              ? 'bg-[#9CA3AF]'
                              : 'bg-[#FF5E36] animate-pulse'
                          }`}
                        />
                        <span className="font-display font-bold text-[10px] uppercase tracking-widest text-[#18181B]">
                          Konfirmasi Kehadiran Sesi Mendatang
                        </span>
                      </div>
                      <h3 className="font-display font-extrabold text-lg text-[#18181B]">
                        {new Date(upcomingDraftSession.session_date + 'T00:00:00').toLocaleDateString('id-ID', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </h3>
                      <p className="font-body text-xs text-[#4B5563] mt-0.5 font-medium">
                        {upcomingDraftSession.session_type === 'sparring' ? '⚔ Sesi Sparring' : '📚 Sesi Non-Sparring'}
                        {upcomingDraftSession.motion_materi ? ` · ${upcomingDraftSession.motion_materi}` : ''}
                      </p>

                      {checkinStatus && (
                        <div
                          className={`inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-xs font-display font-bold border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
                            checkinStatus === 'present'
                              ? 'bg-[#10B981] text-white'
                              : 'bg-[#9CA3AF] text-white'
                          }`}
                        >
                          {checkinStatus === 'present' ? '✓ Kamu sudah konfirmasi hadir' : '✕ Kamu konfirmasi tidak hadir'}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2.5 flex-shrink-0">
                      <button
                        onClick={() => handleCheckin('present')}
                        disabled={checkinPending || checkinStatus === 'present'}
                        className={`flex items-center gap-1.5 px-5 py-2.5 rounded-full font-display font-bold text-xs transition-all duration-200 border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:transform-none ${
                          checkinStatus === 'present'
                            ? 'bg-[#10B981] text-white'
                            : 'bg-[#FF5E36] text-white hover:bg-[#E84B25]'
                        }`}
                      >
                        ✅ Saya Hadir
                      </button>
                      <button
                        onClick={() => handleCheckin('absent')}
                        disabled={checkinPending || checkinStatus === 'absent'}
                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full font-display font-bold text-xs transition-all duration-200 border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 ${
                          checkinStatus === 'absent'
                            ? 'bg-[#4B5563] text-white'
                            : 'bg-white text-[#18181B] hover:bg-[#FAF8F5]'
                        }`}
                      >
                        ❌ Tidak Bisa Hadir
                      </button>
                    </div>
                  </div>

                  {checkinMsg && (
                    <div className="mt-3.5 px-4 py-2.5 rounded-2xl bg-white border-2 border-[#18181B] text-xs font-body font-bold text-[#18181B] shadow-[2px_2px_0px_#18181B]">
                      {checkinMsg}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ─── SECTION 1: Active Weekly Session ─── */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SmallSparkle size={14} color="#FF5E36" />
                  <h2 className="font-display text-xl font-extrabold text-[#18181B]">
                    Sesi Mingguan Aktif
                  </h2>
                </div>
                {activeSessionData && (
                  <span className="px-3.5 py-1 rounded-full bg-[#10B981] text-white border-2 border-[#18181B] text-xs font-display font-bold shadow-[2px_2px_0px_#18181B]">
                    Published
                  </span>
                )}
              </div>

              {activeSessionData ? (
                <div className="rounded-3xl border-2 border-[#18181B] bg-[#FFFDF9] shadow-[4px_4px_0px_#18181B] overflow-hidden">
                  {/* Session Banner */}
                  <div className="p-6 sm:p-7 border-b-2 border-[#18181B] bg-[#FAF8F5]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2 text-xs font-body text-[#4B5563]">
                        <svg className="w-4 h-4 text-[#FF5E36]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="font-display font-bold text-[#18181B]">
                          {formatDate(activeSessionData.session.session_date)}
                        </span>
                      </div>

                      <span
                        className={`px-3.5 py-1 rounded-full text-xs font-display font-bold capitalize border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
                          activeSessionData.session.session_type === 'sparring'
                            ? 'bg-[#FF5E36] text-white'
                            : 'bg-[#EFF6FF] text-[#1E3A8A]'
                        }`}
                      >
                        {activeSessionData.session.session_type === 'sparring'
                          ? '🔥 Sparring Session'
                          : '📚 Non-Sparring Session'}
                      </span>
                    </div>

                    {/* Motion / Topic */}
                    <div className="mb-6">
                      <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#4B5563] block mb-1.5">
                        {activeSessionData.session.session_type === 'sparring'
                          ? 'Mosi Debat Sparring'
                          : 'Materi / Topik Diskusi'}
                      </span>
                      <blockquote className="font-display font-bold text-lg sm:text-xl text-[#18181B] leading-snug border-l-4 border-[#FF5E36] pl-4 py-2.5 bg-[#FFF2EE] border-2 border-r-[#18181B] border-y-[#18181B] rounded-r-2xl shadow-[2px_2px_0px_#18181B]">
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
                              className={`p-5 rounded-2xl border-2 border-[#18181B] ${roleConfig.bg} shadow-[3px_3px_0px_#18181B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}
                            >
                              <div className="flex items-start gap-3.5">
                                <span className="text-3xl">{roleConfig.icon}</span>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap mb-1">
                                    <span className="font-display font-extrabold text-2xl tracking-tight text-[#18181B]">
                                      {info.role}
                                    </span>
                                    <span className={`font-display font-bold text-xs px-2.5 py-0.5 rounded-lg ${roleConfig.text} bg-white border-2 border-[#18181B]`}>
                                      {roleConfig.name}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-lg bg-[#FF5E36] text-white border-2 border-[#18181B] font-display font-bold text-xs shadow-[1px_1px_0px_#18181B]">
                                      {info.team_name}
                                    </span>
                                  </div>
                                  <p className="font-body text-xs text-[#4B5563] mt-1 max-w-md leading-relaxed font-medium">
                                    {roleConfig.desc}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Representative Special Indicator */}
                            {info.is_representative && (
                              <div className="p-5 rounded-2xl bg-[#FF5E36] text-white border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] flex items-center gap-3.5">
                                <span className="text-3xl">⭐</span>
                                <div>
                                  <h4 className="font-display font-extrabold text-sm tracking-wide text-white">
                                    Kamu Maju Sparring Minggu Ini!
                                  </h4>
                                  <p className="font-body text-xs text-white/90 mt-0.5 leading-relaxed">
                                    Kamu terpilih sebagai perwakilan utama untuk membawakan role <strong>{info.role}</strong> dari tim <strong>{info.team_name}</strong> di sesi sparring. Persiapkan argumen terbaikmu!
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()
                    ) : (
                      <div className="p-4 rounded-2xl bg-[#FFFBEB] border-2 border-[#18181B] text-[#92400E] text-xs font-body font-semibold">
                        Tim kamu belum mendapatkan role assignment untuk sesi ini, atau kamu belum terdaftar dalam tim.
                      </div>
                    )}
                  </div>

                  {/* Teammates & Co-Role Teams Section */}
                  {activeSessionData.teamRoleInfo && (
                    <div className="p-6 bg-[#FFFDF9] space-y-5">
                      {/* My Team Members */}
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-display font-bold text-[#18181B]">
                          <svg className="w-4 h-4 text-[#FF5E36]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>Anggota {activeSessionData.teamRoleInfo.team_name} ({activeSessionData.teamRoleInfo.role})</span>
                        </div>

                        <p className="font-body text-xs text-[#4B5563] bg-[#FAF8F5] p-3.5 rounded-2xl border-2 border-[#18181B]/10">
                          💡 <strong>Instruksi Tim:</strong> Seluruh anggota tim berada di role <em>{activeSessionData.teamRoleInfo.role}</em>. Berdiskusilah bersama untuk menyusun argumen dan case building.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {activeSessionData.teamRoleInfo.team_members.map((tm) => {
                            const isSelf = tm.member_id === targetMemberProfile.id;
                            const isRep = activeSessionData.teamRoleInfo?.representative?.member_id === tm.member_id;
                            return (
                              <div
                                key={tm.member_id}
                                className={`p-3.5 rounded-2xl border-2 border-[#18181B] flex items-center justify-between gap-3 shadow-[2px_2px_0px_#18181B] ${
                                  isSelf
                                    ? 'bg-[#FFF2EE]'
                                    : 'bg-[#FAF8F5]'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 overflow-hidden">
                                  <div className="w-8 h-8 rounded-full bg-[#18181B] text-white flex items-center justify-center font-display font-extrabold text-xs flex-shrink-0">
                                    {tm.full_name.charAt(0).toUpperCase()}
                                  </div>
                                  <div className="truncate">
                                    <span className="font-display font-bold text-xs text-[#18181B] block truncate">
                                      {tm.full_name} {isSelf && <span className="text-[#FF5E36] font-bold">(Kamu)</span>}
                                    </span>
                                  </div>
                                </div>

                                {isRep && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-[#FF5E36] border border-[#18181B] text-white text-[10px] font-display font-bold flex items-center gap-1 shrink-0 shadow-[1px_1px_0px_#18181B]">
                                    ⭐ Rep
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Other Teams in Same Role */}
                      {activeSessionData.teamRoleInfo.coRoleTeams.length > 0 && (
                        <div className="pt-3 border-t-2 border-[#18181B]/10 space-y-2">
                          <span className="text-xs font-display font-bold text-[#4B5563] block">
                            Tim Lain yang Mendapat Role {activeSessionData.teamRoleInfo.role}:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {activeSessionData.teamRoleInfo.coRoleTeams.map((coTeam) => (
                              <div key={coTeam.team_id} className="px-3.5 py-2 rounded-xl bg-[#FAF8F5] border-2 border-[#18181B]/20 text-xs">
                                <span className="font-display font-bold text-[#18181B] block">{coTeam.team_name}</span>
                                <span className="font-body text-[#4B5563] text-[11px]">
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
                <div className="rounded-3xl border-2 border-dashed border-[#18181B]/30 bg-[#FFFDF9] p-8 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#FFF2EE] border-2 border-[#18181B] flex items-center justify-center mx-auto shadow-[2px_2px_0px_#18181B]">
                    <DebateMotifEmblem size={30} color="#2563EB" accentColor="#FF5E36" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#18181B]">
                    Belum Ada Sesi Mingguan Aktif
                  </h3>
                  <p className="font-body text-xs text-[#4B5563] max-w-md mx-auto leading-relaxed">
                    Admin belum mempublikasikan jadwal rotasi peran Home League untuk minggu ini. Silakan cek kembali dalam waktu dekat.
                  </p>
                </div>
              )}
            </section>

            {/* ─── SECTION 2: Quiz & Aktivitas (Announcements) ─── */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SmallSparkle size={14} color="#FF5E36" />
                  <h2 className="font-display text-xl font-extrabold text-[#18181B]">
                    Quiz &amp; Aktivitas
                  </h2>
                </div>
                <span className="text-xs font-display font-bold text-[#4B5563]">Pengumuman</span>
              </div>

              {announcements.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {announcements.map((ann) => (
                    <a
                      key={ann.id}
                      href={ann.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group p-5 rounded-3xl border-2 border-[#18181B] bg-[#FFFDF9] shadow-[3px_3px_0px_#18181B] hover:shadow-[5px_5px_0px_#FF5E36] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="w-9 h-9 rounded-xl bg-[#FFF2EE] border-2 border-[#18181B] flex items-center justify-center text-[#FF5E36] shadow-[1px_1px_0px_#18181B]">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                          </span>
                          <svg className="w-4 h-4 text-[#4B5563] group-hover:text-[#FF5E36] transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </div>
                        <h3 className="font-display font-bold text-base text-[#18181B] group-hover:text-[#FF5E36] transition-colors duration-200">
                          {ann.title}
                        </h3>
                        {ann.description && (
                          <p className="font-body text-xs text-[#4B5563] leading-relaxed line-clamp-3">
                            {ann.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t-2 border-[#18181B]/10 flex items-center justify-between text-xs font-display font-bold text-[#FF5E36]">
                        <span>Buka Link Aktivitas</span>
                        <span>→</span>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border-2 border-dashed border-[#18181B]/30 bg-[#FFFDF9] p-6 flex flex-col items-center justify-center text-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF2EE] border-2 border-[#18181B] flex items-center justify-center text-[#FF5E36]">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="font-display font-bold text-sm text-[#18181B]">
                    Belum Ada Quiz atau Aktivitas Aktif
                  </h3>
                  <p className="font-body text-xs text-[#4B5563] max-w-sm">
                    Link quiz atau pengumuman aktivitas dari admin akan muncul di section ini.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* ─── Right Column (1 Col on lg): History & Profile ─── */}
          <div className="space-y-8">
            {/* Profile Info Card — Polaroid style with Washi Tape */}
            <div className="relative rounded-3xl border-2 border-[#18181B] bg-white p-6 shadow-[4px_4px_0px_#18181B] space-y-4">
              <WashiTape width={52} className="absolute -top-3 left-1/2 -translate-x-1/2" />

              <div className="flex items-center gap-3 pt-2">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF2EE] border-2 border-[#18181B] flex items-center justify-center text-[#FF5E36] font-display font-extrabold text-xl shrink-0 shadow-[2px_2px_0px_#18181B]">
                  {targetMemberProfile.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <h3 className="font-display font-bold text-base text-[#18181B] truncate">
                    {targetMemberProfile.full_name}
                  </h3>
                  <p className="font-body text-xs text-[#4B5563] truncate">{targetMemberProfile.email}</p>
                </div>
              </div>

              <div className="pt-2 border-t-2 border-[#18181B]/10 space-y-2 text-xs font-body">
                <div className="flex justify-between items-center">
                  <span className="text-[#4B5563] font-medium">Role Akun</span>
                  <span
                    className={`font-display font-bold px-3 py-1 rounded-full text-[11px] capitalize border-2 border-[#18181B] shadow-[1px_1px_0px_#18181B] ${
                      targetMemberProfile.role === 'admin'
                        ? 'bg-[#18181B] text-white'
                        : targetMemberProfile.role === 'team_leader'
                        ? 'bg-[#FF5E36] text-white'
                        : 'bg-[#F0FDFA] text-[#0D9488]'
                    }`}
                  >
                    {targetMemberProfile.role === 'team_leader' ? 'Team Leader' : targetMemberProfile.role}
                  </span>
                </div>
              </div>

              {!isViewingOther && (
                <form action={logoutMember} className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-full border-2 border-[#18181B] text-[#18181B] hover:bg-[#18181B] hover:text-white font-display font-bold text-xs transition-all duration-200 shadow-[2px_2px_0px_#18181B] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]"
                  >
                    Logout
                  </button>
                </form>
              )}
            </div>

            {/* ─── SECTION 3: Riwayat Peran (Role History) ─── */}
            <section className="rounded-3xl border-2 border-[#18181B] bg-[#FFFDF9] p-6 shadow-[4px_4px_0px_#18181B] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SmallSparkle size={14} color="#FF5E36" />
                  <h3 className="font-display font-bold text-base text-[#18181B]">
                    Riwayat Peran
                  </h3>
                </div>
                <span className="text-[11px] font-display font-bold text-[#4B5563]">Histori</span>
              </div>

              {historyAssignments.length > 0 ? (
                <div className="space-y-3">
                  {historyAssignments.map((h) => {
                    const cfg = ROLE_CONFIG[h.role];
                    return (
                      <div
                        key={h.id}
                        className="p-3.5 rounded-2xl bg-[#FAF8F5] border-2 border-[#18181B]/20 flex items-center justify-between gap-3 text-xs shadow-[1px_1px_0px_#18181B]"
                      >
                        <div className="space-y-1 overflow-hidden">
                          <div className="flex items-center gap-2">
                            <span className={`font-display font-extrabold text-xs px-2 py-0.5 rounded-md border-2 border-[#18181B] ${cfg.bg} ${cfg.text}`}>
                              {h.role}
                            </span>
                            <span className="font-display font-bold text-[#18181B] truncate">
                              {cfg.name}
                            </span>
                          </div>
                          <p className="font-body text-[11px] text-[#4B5563] truncate">
                            {formatDate(h.session_date)} • {h.session_type === 'sparring' ? 'Sparring' : 'Non-Sparring'}
                          </p>
                        </div>

                        {h.is_representative && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FF5E36] border border-[#18181B] text-white text-[10px] font-display font-bold shrink-0 shadow-[1px_1px_0px_#18181B]">
                            ⭐ Rep
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#FAF8F5] border-2 border-dashed border-[#18181B]/20 text-center">
                  <p className="font-body text-xs text-[#4B5563]">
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
