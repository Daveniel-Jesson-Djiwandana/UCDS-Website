'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import type { TeamLeaderAttendanceData, AttendanceStatus, AttendanceMemberRow } from '@/lib/types';
import { upsertAttendance } from '@/app/ukm/admin/sessions/actions';
import { bulkUpsertTeamAttendance, rerandomizeTeamLeaderRepresentative } from '@/app/ukm/leader/actions';
import { SmallSparkle, SparkleDoodle, DebateMotifEmblem } from '@/components/handdrawn/Doodles';

interface Props {
  initialData: TeamLeaderAttendanceData;
}

const ATTENDANCE_CONFIG: Record<
  AttendanceStatus,
  { label: string; icon: string; badge: string; next: AttendanceStatus }
> = {
  present: {
    label: 'Hadir',
    icon: '✓',
    badge: 'bg-[#10B981] text-white border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B]',
    next: 'absent',
  },
  absent: {
    label: 'Absen',
    icon: '✕',
    badge: 'bg-[#EF4444] text-white border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B]',
    next: 'pending',
  },
  pending: {
    label: 'Pending',
    icon: '?',
    badge: 'bg-[#FAF8F5] text-[#18181B] border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B]',
    next: 'present',
  },
};

export default function TeamLeaderAttendanceView({ initialData }: Props) {
  const {
    profile,
    team,
    session: initialSession,
    members: initialMembers,
    presentCount: initialPresent,
    totalMembers,
  } = initialData;
  const [session] = useState(initialSession);
  const [members, setMembers] = useState<AttendanceMemberRow[]>(initialMembers);
  const [presentCount, setPresentCount] = useState(initialPresent);

  const [isPending, startTransition] = useTransition();
  const [loadingMemberId, setLoadingMemberId] = useState<string | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [repLoading, setRepLoading] = useState(false);
  const [teamRoleInfo, setTeamRoleInfo] = useState(initialData.teamRoleInfo);

  function showMsg(msg: string, isError = false) {
    if (isError) {
      setErrorMsg(msg);
      setSuccessMsg(null);
    } else {
      setSuccessMsg(msg);
      setErrorMsg(null);
    }
    setTimeout(() => {
      setErrorMsg(null);
      setSuccessMsg(null);
    }, 4000);
  }

  // ── Re-randomize Representative for Team's Assigned Role ───────────
  function handleRerandomizeRep() {
    if (!session || !teamRoleInfo) return;
    setRepLoading(true);
    startTransition(async () => {
      const res = await rerandomizeTeamLeaderRepresentative(session.id, teamRoleInfo.role);
      if (res.success && res.chosen) {
        setTeamRoleInfo((prev) =>
          prev
            ? {
                ...prev,
                representative: { member_id: res.chosen!.id, full_name: res.chosen!.full_name },
              }
            : prev
        );
        showMsg(`🎲 Perwakilan ${teamRoleInfo.role} berhasil diacak ulang: ${res.chosen.full_name}`);
      } else {
        showMsg(res.error ?? 'Gagal mengacak perwakilan.', true);
      }
      setRepLoading(false);
    });
  }

  // ── Toggle Single Member Attendance ─────────────────────────────────────
  function handleToggle(memberId: string, currentStatus: AttendanceStatus) {
    if (!session) return;
    const nextStatus = ATTENDANCE_CONFIG[currentStatus].next;
    setLoadingMemberId(memberId);
    startTransition(async () => {
      const res = await upsertAttendance(session.id, memberId, nextStatus);
      if (res.success) {
        setMembers((prev) => {
          const updated = prev.map((m) =>
            m.member_id === memberId ? { ...m, status: nextStatus } : m
          );
          const ORDER: Record<AttendanceStatus, number> = { present: 0, pending: 1, absent: 2 };
          updated.sort((a, b) => {
            const diff = ORDER[a.status] - ORDER[b.status];
            return diff !== 0 ? diff : a.full_name.localeCompare(b.full_name);
          });
          const newPresentCount = updated.filter((m) => m.status === 'present').length;
          setPresentCount(newPresentCount);
          return updated;
        });
      } else {
        showMsg(res.error ?? 'Gagal mengubah status kehadiran.', true);
      }
      setLoadingMemberId(null);
    });
  }

  // ── Bulk Mark All Present ────────────────────────────────────────────────
  function handleBulkPresent() {
    if (!session) return;
    setBulkLoading(true);
    startTransition(async () => {
      const res = await bulkUpsertTeamAttendance(session.id, 'present');
      if (res.success) {
        setMembers((prev) =>
          prev.map((m) => ({ ...m, status: 'present' as AttendanceStatus }))
        );
        setPresentCount(members.length);
        showMsg(`✓ Seluruh anggota ${team.name} berhasil ditandai Hadir!`);
      } else {
        showMsg(res.error ?? 'Gagal memproses presensi tim.', true);
      }
      setBulkLoading(false);
    });
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] pb-16 flex flex-col">
      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b-2 border-[#18181B]/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/ukm/dashboard"
            className="flex items-center gap-2 text-[#4B5563] hover:text-[#18181B] font-display font-semibold text-xs sm:text-sm transition-colors duration-200 group"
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
            Kembali ke Dashboard
          </Link>

          <div className="flex items-center gap-2">
            <span className="px-4 py-1.5 rounded-full bg-[#FF5E36] text-white border-2 border-[#18181B] text-xs font-display font-bold shadow-[2px_2px_0px_#18181B]">
              Ketua {team.name || 'Tim'}
            </span>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-6 flex-1 w-full relative">
        {/* ── Header ── */}
        <section className="space-y-2 relative">
          <div className="flex items-center gap-2">
            <SmallSparkle size={14} color="#FF5E36" />
            <span className="font-display font-bold text-[10px] uppercase tracking-[0.2em] text-[#FF5E36]">
              Presensi Tim · {team.name}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#18181B] tracking-tight">
            Input Kehadiran {team.name}
            <span className="text-[#FF5E36]">.</span>
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#4B5563]">
            Tandai kehadiran anggota tim {team.name} untuk sesi mingguan mendatang.
          </p>
          <SparkleDoodle size={24} color="#FF5E36" className="absolute top-0 right-2 opacity-60 animate-float" />
        </section>

        {/* ── Flash Messages ── */}
        {(errorMsg || successMsg) && (
          <div
            className={`p-4 rounded-2xl border-2 border-[#18181B] text-sm font-body flex items-center justify-between shadow-[3px_3px_0px_#18181B] ${
              errorMsg
                ? 'bg-[#FFF1F2] text-[#E11D48]'
                : 'bg-[#F0FDFA] text-[#0D9488]'
            }`}
          >
            <span className="font-bold">{errorMsg ?? successMsg}</span>
            <button
              onClick={() => {
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="font-extrabold ml-4 text-xs hover:opacity-75"
            >
              ✕
            </button>
          </div>
        )}

        {/* ── No Team Assigned Alert ── */}
        {!team.id ? (
          <div className="rounded-3xl border-2 border-[#18181B] bg-[#FFFBEB] p-8 text-center space-y-3 shadow-[4px_4px_0px_#18181B]">
            <div className="w-14 h-14 rounded-2xl bg-[#FDE68A] border-2 border-[#18181B] text-[#92400E] flex items-center justify-center mx-auto text-xl shadow-[2px_2px_0px_#18181B]">
              ⚠️
            </div>
            <h3 className="font-display font-bold text-[#18181B] text-base">Belum Ditugaskan ke Tim</h3>
            <p className="font-body text-xs text-[#4B5563] max-w-md mx-auto leading-relaxed">
              Akun Anda ber-role Team Leader tetapi belum ditautkan sebagai ketua tim mana pun. Silakan hubungi admin UKM.
            </p>
          </div>
        ) : !session ? (
          /* ── No Draft Session Alert ── */
          <div className="rounded-3xl border-2 border-dashed border-[#18181B]/30 bg-[#FFFDF9] p-10 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF2EE] border-2 border-[#18181B] text-[#FF5E36] flex items-center justify-center mx-auto shadow-[2px_2px_0px_#18181B]">
              <DebateMotifEmblem size={28} color="#2563EB" accentColor="#FF5E36" />
            </div>
            <h3 className="font-display font-bold text-[#18181B] text-base">Belum Ada Sesi Draft Mendatang</h3>
            <p className="font-body text-xs text-[#4B5563] max-w-md mx-auto leading-relaxed">
              Admin belum membuat sesi draft baru yang memerlukan pengisian absensi tim saat ini.
            </p>
          </div>
        ) : (
          /* ── Session Attendance Main Card ── */
          <div className="space-y-6">
            {/* Session Info Banner */}
            <div className="rounded-3xl border-2 border-[#18181B] bg-[#FFFDF9] p-6 sm:p-7 shadow-[4px_4px_0px_#18181B] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-display font-bold uppercase bg-[#FAF8F5] text-[#18181B] border-2 border-[#18181B]">
                      ✎ Draft Sesi
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-display font-bold uppercase bg-[#FFF2EE] text-[#FF5E36] border-2 border-[#18181B]">
                      {session.session_type === 'sparring' ? '⚔ Sparring' : '📚 Non-Sparring'}
                    </span>
                  </div>
                  <h2 className="font-display font-extrabold text-xl text-[#18181B]">
                    {new Date(session.session_date + 'T00:00:00').toLocaleDateString('id-ID', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </h2>
                  {session.motion_materi && (
                    <p className="font-body text-xs text-[#4B5563] mt-1 italic font-medium">
                      &ldquo;{session.motion_materi}&rdquo;
                    </p>
                  )}
                </div>

                {/* Counter Badge */}
                <div
                  className={`px-4 py-2.5 rounded-2xl border-2 border-[#18181B] flex items-center gap-2 self-start sm:self-auto shadow-[2px_2px_0px_#18181B] ${
                    presentCount > 0
                      ? 'bg-[#FFF2EE] text-[#FF5E36]'
                      : 'bg-[#FAF8F5] text-[#4B5563]'
                  }`}
                >
                  <span className="font-display font-extrabold text-xl text-[#18181B]">{presentCount}</span>
                  <span className="font-body text-xs text-[#4B5563] font-bold">/ {totalMembers} Anggota Hadir</span>
                </div>
              </div>

              {/* Quick Action Button */}
              <div className="pt-3 border-t-2 border-[#18181B]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <span className="font-body text-xs text-[#4B5563]">
                  Klik tombol status di setiap anggota untuk toggle (Pending → Hadir → Absen)
                </span>
                <button
                  onClick={handleBulkPresent}
                  disabled={bulkLoading || isPending}
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#FF5E36] text-white hover:bg-[#E84B25] border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] font-display font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
                >
                  {bulkLoading ? (
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <span>✅</span>
                  )}
                  Tandai Semua Hadir ({team.name})
                </button>
              </div>
            </div>

            {/* Sparring Representative Box for Team Leader */}
            {session.session_type === 'sparring' && (
              <div className="rounded-3xl border-2 border-[#18181B] bg-[#FFFBEB] p-6 shadow-[4px_4px_0px_#18181B] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-display font-bold text-xs uppercase tracking-wider text-[#18181B]">
                        Perwakilan Sparring Role ({teamRoleInfo ? teamRoleInfo.role : 'Belum Ada Role'})
                      </span>
                      {teamRoleInfo && (
                        <span className="px-2.5 py-0.5 rounded-md bg-[#FF5E36] text-white border border-[#18181B] font-display font-bold text-xs shadow-[1px_1px_0px_#18181B]">
                          {teamRoleInfo.role}
                        </span>
                      )}
                    </div>
                    <div className="font-display font-extrabold text-base text-[#18181B] flex items-center gap-2">
                      <span>⭐ Representative:</span>
                      <span className="text-[#FF5E36] font-bold">
                        {teamRoleInfo?.representative
                          ? teamRoleInfo.representative.full_name
                          : '— Belum Dipilih —'}
                      </span>
                    </div>
                    <p className="font-body text-xs text-[#4B5563] mt-1 leading-relaxed font-medium">
                      {teamRoleInfo
                        ? `Perwakilan dipilih dari gabungan anggota hadir dari tim-tim yang mendapat role ${teamRoleInfo.role} (sesuai aturan pemerataan & penalti sesi sebelumnya).`
                        : 'Admin belum men-generate rolling role untuk sesi ini.'}
                    </p>
                  </div>

                  {teamRoleInfo && (
                    <button
                      onClick={handleRerandomizeRep}
                      disabled={repLoading || isPending}
                      className="px-5 py-2.5 rounded-full bg-[#18181B] text-white hover:bg-[#FF5E36] border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B] font-display font-bold text-xs transition-all duration-200 flex items-center justify-center gap-1.5 disabled:opacity-50 flex-shrink-0"
                    >
                      {repLoading ? (
                        <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      ) : (
                        <span>🎲</span>
                      )}
                      Acak Ulang Perwakilan ({teamRoleInfo.role})
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Members List */}
            <div className="rounded-3xl border-2 border-[#18181B] bg-[#FFFDF9] shadow-[4px_4px_0px_#18181B] overflow-hidden">
              <div className="px-6 py-4 border-b-2 border-[#18181B] bg-[#FAF8F5] flex items-center justify-between">
                <h3 className="font-display font-bold text-[#18181B] text-sm">
                  Daftar Anggota {team.name} ({totalMembers})
                </h3>
                <span className="font-body text-xs text-[#4B5563] font-medium">
                  Klik status untuk mengubah
                </span>
              </div>

              {members.length === 0 ? (
                <div className="py-12 text-center font-body text-xs text-[#4B5563]">
                  Belum ada anggota aktif yang terdaftar di {team.name}.
                </div>
              ) : (
                <div className="divide-y-2 divide-[#18181B]/10">
                  {members.map((m) => {
                    const cfg = ATTENDANCE_CONFIG[m.status];
                    const isLoading = loadingMemberId === m.member_id;
                    const isLeaderSelf = m.member_id === profile.id;

                    return (
                      <div
                        key={m.member_id}
                        className={`p-4 sm:px-6 flex items-center justify-between gap-4 transition-colors duration-150 ${
                          m.status === 'present' ? 'bg-[#F0FDFA]/50' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-extrabold text-xs flex-shrink-0 ${cfg.badge}`}>
                            {m.full_name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-sm text-[#18181B] block truncate">
                                {m.full_name}
                              </span>
                              {isLeaderSelf && (
                                <span className="px-2 py-0.5 rounded-full bg-[#FF5E36] text-white text-[10px] font-display font-bold border border-[#18181B] shadow-[1px_1px_0px_#18181B]">
                                  Kamu (Ketua)
                                </span>
                              )}
                            </div>
                            <span className="font-body text-xs text-[#4B5563] block truncate">
                              {m.email}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleToggle(m.member_id, m.status)}
                          disabled={isLoading || isPending}
                          className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-display font-bold transition-all duration-150 hover:scale-105 active:scale-95 disabled:opacity-50 ${cfg.badge}`}
                        >
                          {isLoading ? (
                            <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                          ) : (
                            <span>{cfg.icon}</span>
                          )}
                          {cfg.label}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
