'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import type { TeamLeaderAttendanceData, AttendanceStatus, AttendanceMemberRow } from '@/lib/types';
import { upsertAttendance } from '@/app/ukm/admin/sessions/actions';
import { bulkUpsertTeamAttendance, rerandomizeTeamLeaderRepresentative } from '@/app/ukm/leader/actions';

interface Props {
  initialData: TeamLeaderAttendanceData;
}

const ATTENDANCE_CONFIG: Record<
  AttendanceStatus,
  { label: string; icon: string; badge: string; next: AttendanceStatus }
> = {
  present: { label: 'Hadir',   icon: '✓', badge: 'bg-emerald-50 text-emerald-700 border-emerald-300', next: 'absent'  },
  absent:  { label: 'Absen',   icon: '✕', badge: 'bg-red-50 text-red-700 border-red-300',             next: 'pending' },
  pending: { label: 'Pending', icon: '?', badge: 'bg-slate-50 text-slate-500 border-slate-200',        next: 'present' },
};

export default function TeamLeaderAttendanceView({ initialData }: Props) {
  const { profile, team, session: initialSession, members: initialMembers, presentCount: initialPresent, totalMembers } = initialData;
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
    if (isError) { setErrorMsg(msg); setSuccessMsg(null); }
    else { setSuccessMsg(msg); setErrorMsg(null); }
    setTimeout(() => { setErrorMsg(null); setSuccessMsg(null); }, 4000);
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
    <main className="min-h-screen bg-bg-main pb-16">
      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-border-main">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            href="/ukm/dashboard"
            className="flex items-center gap-2 text-fg-muted hover:text-fg-primary font-heading font-medium text-xs sm:text-sm transition-colors duration-200"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Dashboard
          </Link>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-brand-secondary-light border border-brand-secondary/20 text-brand-secondary text-xs font-heading font-semibold">
              Ketua {team.name || 'Tim'}
            </span>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* ── Header ── */}
        <section className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-primary-light border border-brand-primary/20 text-brand-primary text-[11px] font-semibold tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
            Presensi Tim · {team.name}
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-fg-primary tracking-tight">
            Input Kehadiran {team.name}<span className="text-brand-secondary">.</span>
          </h1>
          <p className="font-body text-xs sm:text-sm text-fg-secondary">
            Tandai kehadiran anggota {team.name} untuk sesi mingguan mendatang.
          </p>
        </section>

        {/* ── Flash Messages ── */}
        {(errorMsg || successMsg) && (
          <div className={`p-4 rounded-2xl border text-sm font-body flex items-center justify-between ${
            errorMsg ? 'bg-red-50 border-red-200 text-red-700' : 'bg-teal-50 border-teal-200 text-teal-700'
          }`}>
            <span>{errorMsg ?? successMsg}</span>
            <button onClick={() => { setErrorMsg(null); setSuccessMsg(null); }} className="font-bold ml-4">✕</button>
          </div>
        )}

        {/* ── No Team Assigned Alert ── */}
        {!team.id ? (
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto text-xl">
              ⚠️
            </div>
            <h3 className="font-heading font-bold text-amber-900 text-base">Belum Ditugaskan ke Tim</h3>
            <p className="font-body text-xs text-amber-800 max-w-md mx-auto">
              Akun Anda ber-role Team Leader tetapi belum ditautkan sebagai ketua tim mana pun. Silakan hubungi admin.
            </p>
          </div>
        ) : !session ? (
          /* ── No Draft Session Alert ── */
          <div className="rounded-3xl border border-dashed border-border-hover bg-bg-surface p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-primary-light text-brand-primary flex items-center justify-center mx-auto text-xl">
              📅
            </div>
            <h3 className="font-heading font-bold text-fg-primary text-base">Belum Ada Sesi Draft Mendatang</h3>
            <p className="font-body text-xs text-fg-muted max-w-md mx-auto">
              Admin belum membuat sesi draft baru yang memerlukan pengisian absensi tim saat ini.
            </p>
          </div>
        ) : (
          /* ── Session Attendance Main Card ── */
          <div className="space-y-6">
            {/* Session Info Banner */}
            <div className="rounded-3xl border border-border-main bg-white p-6 shadow-custom-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-heading font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200">
                      ✎ Draft Sesi
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-heading font-bold uppercase bg-bg-surface text-fg-muted border border-border-main">
                      {session.session_type === 'sparring' ? '⚔ Sparring' : '📚 Non-Sparring'}
                    </span>
                  </div>
                  <h2 className="font-heading font-extrabold text-xl text-fg-primary">
                    {new Date(session.session_date + 'T00:00:00').toLocaleDateString('id-ID', {
                      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    })}
                  </h2>
                  {session.motion_materi && (
                    <p className="font-body text-xs text-fg-secondary mt-1">
                      {session.motion_materi}
                    </p>
                  )}
                </div>

                {/* Counter Badge */}
                <div className={`px-4 py-2.5 rounded-2xl border flex items-center gap-2 self-start sm:self-auto ${
                  presentCount > 0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}>
                  <span className="font-heading font-extrabold text-lg">{presentCount}</span>
                  <span className="font-body text-xs text-fg-muted">/ {totalMembers} Anggota Hadir</span>
                </div>
              </div>

              {/* Quick Action Button */}
              <div className="pt-2 border-t border-border-main flex items-center justify-between gap-3">
                <span className="font-body text-xs text-fg-muted hidden sm:inline">
                  Klik status di tiap anggota untuk toggle individual (Pending → Hadir → Absen)
                </span>
                <button
                  onClick={handleBulkPresent}
                  disabled={bulkLoading || isPending}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-brand-secondary text-white hover:bg-brand-secondary-hover font-heading font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-2 shadow-custom-sm disabled:opacity-50"
                >
                  {bulkLoading ? (
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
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
              <div className="rounded-3xl border border-amber-200/80 bg-amber-50/60 p-6 shadow-custom-sm space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-heading font-bold text-xs uppercase tracking-wider text-amber-800">
                        Perwakilan Sparring Role ({teamRoleInfo ? teamRoleInfo.role : 'Belum Ada Role'})
                      </span>
                      {teamRoleInfo && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-200 text-amber-900 font-heading font-bold text-xs">
                          {teamRoleInfo.role}
                        </span>
                      )}
                    </div>
                    <div className="font-heading font-extrabold text-base text-amber-950 flex items-center gap-2">
                      <span>⭐ Representative:</span>
                      <span className="text-amber-900 font-bold">
                        {teamRoleInfo?.representative
                          ? teamRoleInfo.representative.full_name
                          : '— Belum Dipilih —'}
                      </span>
                    </div>
                    <p className="font-body text-xs text-amber-800 mt-1">
                      {teamRoleInfo
                        ? `Perwakilan dipilih dari gabungan anggota hadir dari tim-tim yang mendapat role ${teamRoleInfo.role} (sesuai aturan pemerataan & penalti sesi sebelumnya).`
                        : 'Admin belum men-generate rolling role untuk sesi ini.'}
                    </p>
                  </div>

                  {teamRoleInfo && (
                    <button
                      onClick={handleRerandomizeRep}
                      disabled={repLoading || isPending}
                      className="px-4 py-2.5 rounded-2xl bg-amber-600 text-white hover:bg-amber-700 font-heading font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50 flex-shrink-0"
                    >
                      {repLoading ? (
                        <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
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
            <div className="rounded-3xl border border-border-main bg-white shadow-custom-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-border-main bg-bg-surface/50 flex items-center justify-between">
                <h3 className="font-heading font-bold text-fg-primary text-sm">
                  Daftar Anggota {team.name} ({totalMembers})
                </h3>
                <span className="font-body text-xs text-fg-muted">
                  Klik status untuk mengubah
                </span>
              </div>

              {members.length === 0 ? (
                <div className="py-12 text-center font-body text-xs text-fg-muted">
                  Belum ada anggota aktif yang terdaftar di {team.name}.
                </div>
              ) : (
                <div className="divide-y divide-border-main">
                  {members.map((m) => {
                    const cfg = ATTENDANCE_CONFIG[m.status];
                    const isLoading = loadingMemberId === m.member_id;
                    const isLeaderSelf = m.member_id === profile.id;

                    return (
                      <div
                        key={m.member_id}
                        className={`p-4 sm:px-6 flex items-center justify-between gap-4 transition-colors duration-150 ${
                          m.status === 'present' ? 'bg-emerald-50/30' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-heading font-bold text-xs flex-shrink-0 ${cfg.badge} border`}>
                            {m.full_name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-heading font-bold text-sm text-fg-primary block truncate">
                                {m.full_name}
                              </span>
                              {isLeaderSelf && (
                                <span className="px-1.5 py-0.5 rounded bg-brand-secondary-light text-brand-secondary text-[10px] font-heading font-semibold border border-brand-secondary/20">
                                  Kamu (Ketua)
                                </span>
                              )}
                            </div>
                            <span className="font-body text-xs text-fg-muted block truncate">
                              {m.email}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleToggle(m.member_id, m.status)}
                          disabled={isLoading || isPending}
                          className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-heading font-semibold transition-all duration-150 hover:scale-105 disabled:opacity-50 ${cfg.badge}`}
                        >
                          {isLoading ? (
                            <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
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
