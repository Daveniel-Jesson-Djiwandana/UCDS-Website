'use client';

import { useState, useTransition } from 'react';
import type {
  SessionWithAssignments,
  TeamRollingPreview,
  TeamAssignmentSlot,
  BPRole,
  SessionType,
  AttendanceSummary,
  AttendanceStatus,
} from '@/lib/types';
import {
  createSession,
  generateRolling,
  overrideTeamAssignment,
  removeTeamAssignment,
  publishSession,
  setRepresentative,
  clearRepresentative,
  rerandomizeRepresentative,
  getAttendanceForSession,
  upsertAttendance,
  getSessionPreview,
} from '@/app/ukm/admin/sessions/actions';

const BP_ROLES: BPRole[] = ['OG', 'OO', 'CG', 'CO'];
const ROLE_LABELS: Record<BPRole, string> = {
  OG: 'Opening Government',
  OO: 'Opening Opposition',
  CG: 'Closing Government',
  CO: 'Closing Opposition',
};
const ROLE_COLORS: Record<BPRole, { badge: string; ring: string; header: string }> = {
  OG: { badge: 'bg-[#EFF6FF] text-[#2563EB] border-[#2563EB]', ring: 'ring-[#2563EB]/20', header: 'bg-[#EFF6FF] border-[#18181B] text-[#2563EB]' },
  OO: { badge: 'bg-[#FFF1F2] text-[#E11D48] border-[#E11D48]', ring: 'ring-[#E11D48]/20', header: 'bg-[#FFF1F2] border-[#18181B] text-[#E11D48]' },
  CG: { badge: 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]', ring: 'ring-[#0D9488]/20', header: 'bg-[#F0FDFA] border-[#18181B] text-[#0D9488]' },
  CO: { badge: 'bg-[#FAF5FF] text-[#7C3AED] border-[#7C3AED]', ring: 'ring-[#7C3AED]/20', header: 'bg-[#FAF5FF] border-[#18181B] text-[#7C3AED]' },
};

const ATTENDANCE_CONFIG: Record<
  AttendanceStatus,
  { label: string; icon: string; badge: string; next: AttendanceStatus }
> = {
  present: { label: 'Hadir',   icon: '✓', badge: 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]', next: 'absent'  },
  absent:  { label: 'Absen',   icon: '✕', badge: 'bg-[#FFF1F2] text-[#E11D48] border-[#E11D48]', next: 'pending' },
  pending: { label: 'Pending', icon: '?', badge: 'bg-[#FAF8F5] text-[#9CA3AF] border-[#18181B]/20', next: 'present' },
};

interface Props {
  initialSessions: SessionWithAssignments[];
}

export default function SessionManager({ initialSessions }: Props) {
  const [sessions, setSessions] = useState<SessionWithAssignments[]>(initialSessions);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(
    initialSessions.find((s) => s.status === 'draft')?.id ?? initialSessions[0]?.id ?? null
  );
  const [preview, setPreview] = useState<TeamRollingPreview | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'rolling' | 'attendance'>('rolling');
  const [attendanceData, setAttendanceData] = useState<AttendanceSummary | null>(null);
  const [attendanceFetched, setAttendanceFetched] = useState<string | null>(null);
  const [attendanceLoadingId, setAttendanceLoadingId] = useState<string | null>(null);

  // Form state
  const [formDate, setFormDate] = useState('');
  const [formType, setFormType] = useState<SessionType>('sparring');
  const [formMotion, setFormMotion] = useState('');

  const [isPending, startTransition] = useTransition();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;

  function showMsg(msg: string, isError = false) {
    if (isError) { setError(msg); setSuccessMsg(null); }
    else { setSuccessMsg(msg); setError(null); }
    setTimeout(() => { setError(null); setSuccessMsg(null); }, 5000);
  }

  function selectSession(id: string) {
    setActiveSessionId(id);
    setPreview(null);
    setActiveTab('rolling');
    setAttendanceData(null);
    setAttendanceFetched(null);

    // Fetch existing preview if available
    startTransition(async () => {
      const res = await getSessionPreview(id);
      if (res.success && res.preview) {
        setPreview(res.preview);
      }
    });
  }

  // ── Create Session ────────────────────────────────────────────────────────
  function handleCreate() {
    if (!formDate) return showMsg('Pilih tanggal sesi terlebih dahulu.', true);
    setLoadingAction('create');
    startTransition(async () => {
      const res = await createSession(formDate, formType, formMotion);
      if (res.success && res.session) {
        const newSession: SessionWithAssignments = {
          ...res.session,
          teamAssignments: [],
          representatives: [],
          attendanceSummary: { presentCount: 0, totalActive: sessions[0]?.attendanceSummary?.totalActive ?? 0 },
        };
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
        setPreview(null);
        setActiveTab('rolling');
        setAttendanceData(null);
        setAttendanceFetched(null);
        setShowCreateForm(false);
        setFormDate(''); setFormType('sparring'); setFormMotion('');
        showMsg('Sesi berhasil dibuat!');
      } else {
        showMsg(res.error ?? 'Gagal membuat sesi.', true);
      }
      setLoadingAction(null);
    });
  }

  // ── Fetch Attendance ──────────────────────────────────────────────────────
  function handleFetchAttendance(sessionId: string) {
    if (attendanceFetched === sessionId && attendanceData) return;
    setLoadingAction('fetch-attendance-' + sessionId);
    startTransition(async () => {
      const res = await getAttendanceForSession(sessionId);
      if (res.success && res.data) {
        setAttendanceData(res.data);
        setAttendanceFetched(sessionId);
        setSessions((prev) =>
          prev.map((s) =>
            s.id === sessionId
              ? { ...s, attendanceSummary: { presentCount: res.data!.presentCount, totalActive: res.data!.totalActive } }
              : s
          )
        );
      } else {
        showMsg(res.error ?? 'Gagal memuat data kehadiran.', true);
      }
      setLoadingAction(null);
    });
  }

  // ── Tab switch ────────────────────────────────────────────────────────────
  function handleTabSwitch(tab: 'rolling' | 'attendance') {
    setActiveTab(tab);
    if (tab === 'attendance' && activeSessionId) {
      handleFetchAttendance(activeSessionId);
    }
  }

  // ── Toggle Attendance ─────────────────────────────────────────────────────
  function handleToggleAttendance(sessionId: string, memberId: string, currentStatus: AttendanceStatus) {
    const nextStatus = ATTENDANCE_CONFIG[currentStatus].next;
    setAttendanceLoadingId(memberId);
    startTransition(async () => {
      const res = await upsertAttendance(sessionId, memberId, nextStatus);
      if (res.success) {
        setAttendanceData((prev) => {
          if (!prev) return prev;
          const updatedMembers = prev.members.map((m) =>
            m.member_id === memberId ? { ...m, status: nextStatus } : m
          );
          const ORDER: Record<AttendanceStatus, number> = { present: 0, pending: 1, absent: 2 };
          updatedMembers.sort((a, b) => {
            const diff = ORDER[a.status] - ORDER[b.status];
            return diff !== 0 ? diff : a.full_name.localeCompare(b.full_name);
          });
          const newPresentCount = updatedMembers.filter((m) => m.status === 'present').length;
          setSessions((prevS) =>
            prevS.map((s) =>
              s.id === sessionId
                ? { ...s, attendanceSummary: { presentCount: newPresentCount, totalActive: prev.totalActive } }
                : s
            )
          );
          return { ...prev, members: updatedMembers, presentCount: newPresentCount };
        });
      } else {
        showMsg(res.error ?? 'Gagal mengubah status kehadiran.', true);
      }
      setAttendanceLoadingId(null);
    });
  }

  // ── Generate Rolling ──────────────────────────────────────────────────────
  function handleGenerate(sessionId: string) {
    setLoadingAction('generate-' + sessionId);
    startTransition(async () => {
      const res = await generateRolling(sessionId);
      if (res.success && res.preview) {
        setPreview(res.preview);
        setActiveTab('rolling');
        showMsg('Rolling tim berhasil di-generate! Periksa hasilnya sebelum publish.');
      } else {
        showMsg(res.error ?? 'Gagal generate rolling.', true);
      }
      setLoadingAction(null);
    });
  }

  // ── Override Team Assignment ──────────────────────────────────────────────
  function handleOverrideTeam(slot: TeamAssignmentSlot, targetRole: BPRole) {
    if (!slot.assignment_id) return;
    if (slot.role === targetRole) return;
    setLoadingAction('override-' + slot.assignment_id);
    startTransition(async () => {
      const res = await overrideTeamAssignment(slot.assignment_id!, targetRole);
      if (res.success) {
        // Refresh preview from server
        const prevRes = await getSessionPreview(activeSessionId!);
        if (prevRes.success && prevRes.preview) {
          setPreview(prevRes.preview);
        }
      } else {
        showMsg(res.error ?? 'Gagal memindahkan tim.', true);
      }
      setLoadingAction(null);
    });
  }

  // ── Remove Team Assignment ────────────────────────────────────────────────
  function handleRemoveTeam(slot: TeamAssignmentSlot, fromRole: BPRole) {
    if (!slot.assignment_id) return;
    setLoadingAction('remove-' + slot.assignment_id);
    startTransition(async () => {
      const res = await removeTeamAssignment(slot.assignment_id!);
      if (res.success && preview) {
        setPreview((prev) => {
          if (!prev) return prev;
          const updated = { ...prev };
          updated[fromRole] = updated[fromRole].filter((s) => s.assignment_id !== slot.assignment_id);
          return updated;
        });
      } else {
        showMsg(res.error ?? 'Gagal menghapus tim dari sesi.', true);
      }
      setLoadingAction(null);
    });
  }

  // ── Change Representative ─────────────────────────────────────────────────
  function handleChangeRepresentative(sessionId: string, role: BPRole, memberId: string) {
    setLoadingAction(`rep-${sessionId}-${role}`);
    startTransition(async () => {
      const res = memberId
        ? await setRepresentative(sessionId, role, memberId)
        : await clearRepresentative(sessionId, role);

      if (res.success) {
        const prevRes = await getSessionPreview(sessionId);
        if (prevRes.success && prevRes.preview) {
          setPreview(prevRes.preview);
        }
      } else {
        showMsg(res.error ?? 'Gagal mengubah perwakilan.', true);
      }
      setLoadingAction(null);
    });
  }

  // ── Re-randomize Representative (Fair Algorithm) ──────────────────────────
  function handleRerandomizeRepresentative(sessionId: string, role: BPRole) {
    setLoadingAction(`rep-${sessionId}-${role}`);
    startTransition(async () => {
      const res = await rerandomizeRepresentative(sessionId, role);
      if (res.success && res.chosen) {
        const prevRes = await getSessionPreview(sessionId);
        if (prevRes.success && prevRes.preview) {
          setPreview(prevRes.preview);
        }
        showMsg(`🎲 Perwakilan ${role} diacak ulang (fair): ${res.chosen.full_name}`);
      } else {
        showMsg(res.error ?? 'Gagal mengacak perwakilan.', true);
      }
      setLoadingAction(null);
    });
  }

  // ── Publish ───────────────────────────────────────────────────────────────
  function handlePublish(sessionId: string) {
    if (!preview) return showMsg('Generate rolling dulu sebelum publish.', true);
    setLoadingAction('publish-' + sessionId);
    startTransition(async () => {
      const res = await publishSession(sessionId);
      if (res.success) {
        setSessions((prev) =>
          prev.map((s) => (s.id === sessionId ? { ...s, status: 'published' } : s))
        );
        showMsg('Sesi berhasil dipublish! Hasil rolling sudah final.');
      } else {
        showMsg(res.error ?? 'Gagal publish sesi.', true);
      }
      setLoadingAction(null);
    });
  }

  const isSessionPublished = activeSession?.status === 'published';
  const presentCount = activeSession?.attendanceSummary?.presentCount ?? attendanceData?.presentCount ?? 0;
  const totalActive = activeSession?.attendanceSummary?.totalActive ?? attendanceData?.totalActive ?? 0;
  const canGenerate = presentCount > 0;

  return (
    <div className="space-y-6">
      {/* ── Flash Messages ── */}
      {(error || successMsg) && (
        <div className={`p-4 rounded-2xl border-2 border-[#18181B] text-xs sm:text-sm font-body font-bold flex items-center justify-between shadow-[3px_3px_0px_#18181B] ${
          error ? 'bg-[#FFF1F2] text-[#E11D48]' : 'bg-[#F0FDFA] text-[#0D9488]'
        }`}>
          <span>{error ?? successMsg}</span>
          <button onClick={() => { setError(null); setSuccessMsg(null); }} className="font-bold ml-4 p-1">✕</button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* ════════════════ LEFT: Session List ════════════════ */}
        <aside className="w-full lg:w-72 shrink-0 space-y-3">
          <button
            id="btn-create-session"
            onClick={() => setShowCreateForm((v) => !v)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF5E36] text-white font-display font-bold text-xs sm:text-sm border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:bg-[#E84B25] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] active:translate-y-0 transition-all duration-200"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            {showCreateForm ? 'Tutup Form' : 'Buat Sesi Baru'}
          </button>

          {showCreateForm && (
            <div className="rounded-2xl border-2 border-[#18181B] bg-white p-5 shadow-[4px_4px_0px_#18181B] space-y-4">
              <h3 className="font-display font-extrabold text-[#18181B] text-sm">Sesi Baru</h3>
              <div className="space-y-3">
                <div>
                  <label className="font-display text-xs font-bold text-[#18181B] block mb-1">Tanggal <span className="text-[#FF5E36]">*</span></label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#18181B] text-xs font-body text-[#18181B] focus:outline-none focus:border-[#FF5E36] transition-all shadow-[1px_1px_0px_#18181B]"
                  />
                </div>
                <div>
                  <label className="font-display text-xs font-bold text-[#18181B] block mb-1">Jenis Sesi</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as SessionType)}
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#18181B] text-xs font-display font-semibold text-[#18181B] focus:outline-none focus:border-[#FF5E36] transition-all bg-white shadow-[1px_1px_0px_#18181B]"
                  >
                    <option value="sparring">⚔ Sparring (Debat BP)</option>
                    <option value="non_sparring">📚 Non-Sparring (Materi/Latihan)</option>
                  </select>
                </div>
                <div>
                  <label className="font-display text-xs font-bold text-[#18181B] block mb-1">Mosi / Materi</label>
                  <textarea
                    value={formMotion}
                    onChange={(e) => setFormMotion(e.target.value)}
                    placeholder="Mosi atau deskripsi sesi..."
                    rows={3}
                    className="w-full px-3 py-2 rounded-xl border-2 border-[#18181B] text-xs font-body text-[#18181B] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] transition-all resize-none shadow-[1px_1px_0px_#18181B]"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  id="btn-create-session-submit"
                  onClick={handleCreate}
                  disabled={loadingAction === 'create'}
                  className="flex-1 py-2 rounded-xl bg-[#FF5E36] text-white border-2 border-[#18181B] font-display font-bold text-xs hover:bg-[#E84B25] shadow-[2px_2px_0px_#18181B] active:translate-y-0.5 transition-all disabled:opacity-50"
                >
                  {loadingAction === 'create' ? 'Membuat...' : 'Buat Sesi'}
                </button>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-3 py-2 rounded-xl border-2 border-[#18181B] text-[#4B5563] font-display font-bold text-xs hover:bg-[#FAF8F5] transition-all"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          <div className="rounded-2xl border-2 border-[#18181B] bg-white shadow-[3px_3px_0px_#18181B] overflow-hidden">
            {sessions.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-body text-xs text-[#9CA3AF]">Belum ada sesi.</p>
              </div>
            ) : (
              <div className="divide-y-2 divide-[#18181B]/10 max-h-[500px] overflow-y-auto">
                {sessions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => selectSession(s.id)}
                    className={`w-full text-left p-3.5 sm:p-4 transition-colors duration-150 hover:bg-[#FAF8F5] ${
                      activeSessionId === s.id ? 'bg-[#FFF2EE] border-l-4 border-l-[#FF5E36]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-display font-bold text-xs sm:text-sm text-[#18181B] block truncate">
                          {new Date(s.session_date + 'T00:00:00').toLocaleDateString('id-ID', {
                            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
                          })}
                        </span>
                        <span className="font-body text-[11px] text-[#4B5563] truncate block">
                          {s.session_type === 'sparring' ? '⚔ Sparring' : '📚 Non-Sparring'}
                          {s.motion_materi ? ` · ${s.motion_materi.substring(0, 22)}${s.motion_materi.length > 22 ? '…' : ''}` : ''}
                        </span>
                        {s.attendanceSummary && (
                          <span className={`inline-block mt-1 text-[10px] font-display font-bold px-2 py-0.5 rounded-full border-2 ${
                            s.attendanceSummary.presentCount > 0
                              ? 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]'
                              : 'bg-[#FAF8F5] text-[#9CA3AF] border-[#18181B]/20'
                          }`}>
                            {s.attendanceSummary.presentCount}/{s.attendanceSummary.totalActive} hadir
                          </span>
                        )}
                      </div>
                      <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase border-2 ${
                        s.status === 'published'
                          ? 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]'
                          : 'bg-[#FEFCE8] text-[#D97706] border-[#D97706]'
                      }`}>
                        {s.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* ════════════════ RIGHT: Session Detail ════════════════ */}
        <div className="flex-1 min-w-0">
          {!activeSession ? (
            <div className="rounded-2xl border-2 border-dashed border-[#18181B]/30 bg-white p-12 text-center shadow-[3px_3px_0px_#18181B]">
              <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border-2 border-[#18181B] flex items-center justify-center mx-auto mb-3 text-[#9CA3AF]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="font-display font-bold text-[#18181B] text-sm mb-1">Pilih atau buat sesi</p>
              <p className="font-body text-xs text-[#4B5563]">Klik sesi dari daftar kiri atau buat sesi baru.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Session Header Card */}
              <div className="rounded-2xl border-2 border-[#18181B] bg-white p-5 sm:p-6 shadow-[4px_4px_0px_#18181B]">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-display font-bold uppercase border-2 ${
                        activeSession.status === 'published'
                          ? 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]'
                          : 'bg-[#FEFCE8] text-[#D97706] border-[#D97706]'
                      }`}>
                        {activeSession.status === 'published' ? '✓ Published' : '✎ Draft'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-display font-bold uppercase bg-[#FAF8F5] text-[#4B5563] border-2 border-[#18181B]/20">
                        {activeSession.session_type === 'sparring' ? '⚔ Sparring' : '📚 Non-Sparring'}
                      </span>
                    </div>
                    <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#18181B]">
                      {new Date(activeSession.session_date + 'T00:00:00').toLocaleDateString('id-ID', {
                        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                      })}
                    </h2>
                    {activeSession.motion_materi && (
                      <p className="font-body text-xs sm:text-sm text-[#4B5563] mt-2 leading-relaxed bg-[#FAF8F5] p-3 rounded-xl border border-[#18181B]/15">
                        <strong className="text-[#18181B]">Mosi / Materi:</strong> {activeSession.motion_materi}
                      </p>
                    )}
                  </div>

                  {!isSessionPublished && (
                    <div className="flex flex-col sm:flex-row gap-2 shrink-0 items-start sm:items-center">
                      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 text-xs font-display font-bold ${
                        canGenerate
                          ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0D9488]'
                          : 'bg-[#FAF8F5] border-[#18181B]/20 text-[#9CA3AF]'
                      }`}>
                        <span>{canGenerate ? '✓' : '○'}</span>
                        <span>{presentCount} hadir / {totalActive} aktif</span>
                      </div>

                      <button
                        id={`btn-generate-${activeSession.id}`}
                        onClick={() => {
                          if (!canGenerate) {
                            showMsg('Tandai kehadiran di tab "Kehadiran" sebelum generate rolling.', true);
                            handleTabSwitch('attendance');
                            return;
                          }
                          handleGenerate(activeSession.id);
                        }}
                        disabled={isPending && loadingAction === 'generate-' + activeSession.id}
                        className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border-2 font-display font-bold text-xs sm:text-sm transition-all duration-200 disabled:opacity-50 ${
                          canGenerate
                            ? 'bg-[#FF5E36] hover:bg-[#E84B25] text-white border-[#18181B] shadow-[2px_2px_0px_#18181B] hover:shadow-none'
                            : 'border-[#18181B]/30 text-[#9CA3AF] hover:border-[#FF5E36] hover:text-[#FF5E36]'
                        }`}
                      >
                        {loadingAction === 'generate-' + activeSession.id ? (
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        )}
                        Generate Rolling
                      </button>

                      {preview && (
                        <button
                          id={`btn-publish-${activeSession.id}`}
                          onClick={() => handlePublish(activeSession.id)}
                          disabled={isPending && loadingAction === 'publish-' + activeSession.id}
                          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] text-white border-2 border-[#18181B] hover:bg-[#0F766E] font-display font-bold text-xs sm:text-sm shadow-[2px_2px_0px_#18181B] hover:shadow-none transition-all duration-200 disabled:opacity-50"
                        >
                          {loadingAction === 'publish-' + activeSession.id ? 'Publishing...' : '✓ Publish Sesi'}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {!isSessionPublished && (
                  <div className="mt-5 flex gap-2 border-t-2 border-[#18181B]/10 pt-4">
                    <button
                      onClick={() => handleTabSwitch('rolling')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-display font-bold border-2 transition-all duration-150 ${
                        activeTab === 'rolling'
                          ? 'bg-[#18181B] text-white border-[#18181B] shadow-[2px_2px_0px_#18181B]'
                          : 'text-[#4B5563] hover:text-[#18181B] bg-white border-[#18181B]/20'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Rolling
                      {preview && (
                        <span className="ml-1 w-2 h-2 rounded-full bg-[#FF5E36] inline-block" />
                      )}
                    </button>
                    <button
                      onClick={() => handleTabSwitch('attendance')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-display font-bold border-2 transition-all duration-150 ${
                        activeTab === 'attendance'
                          ? 'bg-[#18181B] text-white border-[#18181B] shadow-[2px_2px_0px_#18181B]'
                          : 'text-[#4B5563] hover:text-[#18181B] bg-white border-[#18181B]/20'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Kehadiran
                      {presentCount > 0 && (
                        <span className="ml-1 px-1.5 py-0.2 rounded-full bg-[#FF5E36] text-white text-[10px] font-bold">
                          {presentCount}
                        </span>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* ══════ TAB: ATTENDANCE ══════ */}
              {!isSessionPublished && activeTab === 'attendance' && (
                <div className="rounded-2xl border-2 border-[#18181B] bg-white shadow-[4px_4px_0px_#18181B] overflow-hidden">
                  <div className="px-5 py-4 border-b-2 border-[#18181B] bg-[#FAF8F5] flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="font-display font-extrabold text-[#18181B] text-sm">Konfirmasi Kehadiran Anggota</h3>
                      <p className="font-body text-xs text-[#4B5563] mt-0.5">
                        Klik status untuk toggle: Pending → Hadir → Absen → Pending
                      </p>
                    </div>
                    <div className={`px-3 py-1 rounded-xl border-2 text-xs font-display font-bold ${
                      canGenerate
                        ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0D9488]'
                        : 'bg-[#FFF2EE] border-[#FF5E36] text-[#FF5E36]'
                    }`}>
                      {canGenerate ? '✓' : '⚠'} {presentCount} hadir / {totalActive} aktif
                    </div>
                  </div>

                  {loadingAction === 'fetch-attendance-' + activeSession.id ? (
                    <div className="py-12 flex items-center justify-center gap-3 text-[#4B5563]">
                      <svg className="w-5 h-5 animate-spin text-[#FF5E36]" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      <span className="font-body text-sm font-bold">Memuat data kehadiran...</span>
                    </div>
                  ) : !attendanceData ? (
                    <div className="py-8 text-center font-body text-xs text-[#4B5563]">
                      Belum ada data kehadiran.
                    </div>
                  ) : attendanceData.members.length === 0 ? (
                    <div className="py-8 text-center font-body text-xs text-[#4B5563]">
                      Belum ada anggota aktif. Aktifkan anggota di halaman{' '}
                      <a href="/ukm/admin/members" className="text-[#FF5E36] font-bold underline">Kelola Anggota</a>.
                    </div>
                  ) : (
                    <div className="divide-y-2 divide-[#18181B]/10 max-h-[500px] overflow-y-auto">
                      {attendanceData.members.map((member) => {
                        const cfg = ATTENDANCE_CONFIG[member.status];
                        const isLoading = attendanceLoadingId === member.member_id;
                        return (
                          <div
                            key={member.member_id}
                            className={`flex items-center justify-between gap-3 px-5 py-3.5 transition-colors duration-100 ${
                              member.status === 'present' ? 'bg-[#F0FDFA]/50' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-display font-extrabold text-xs shrink-0 ${cfg.badge} border-2`}>
                                {member.full_name.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <span className="font-display font-bold text-sm text-[#18181B] block truncate">
                                  {member.full_name}
                                </span>
                                <span className="font-body text-xs text-[#4B5563] truncate block">
                                  {member.email}
                                </span>
                              </div>
                            </div>

                            <button
                              onClick={() => handleToggleAttendance(activeSession.id, member.member_id, member.status)}
                              disabled={isLoading || isPending}
                              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 text-xs font-display font-bold transition-all duration-150 hover:scale-105 disabled:opacity-50 ${cfg.badge}`}
                            >
                              {isLoading ? (
                                <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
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

                  {attendanceData && attendanceData.presentCount === 0 && (
                    <div className="px-5 py-3 border-t-2 border-[#FF5E36] bg-[#FFF2EE] flex items-center gap-2 text-[#FF5E36] text-xs font-body font-bold">
                      <span>⚠</span>
                      <span>Tandai setidaknya 1 anggota sebagai <strong>Hadir</strong> agar Generate Rolling bisa dijalankan.</span>
                    </div>
                  )}
                </div>
              )}

              {/* ══════ TAB: ROLLING (TEAM-BASED) ══════ */}
              {(isSessionPublished || activeTab === 'rolling') && (
                <>
                  {preview ? (
                    <>
                      {!isSessionPublished && (
                        <div className="p-3.5 rounded-2xl bg-[#FFF2EE] border-2 border-[#18181B] text-[#18181B] text-xs font-body shadow-[2px_2px_0px_#18181B]">
                          <strong className="text-[#FF5E36]">💡 Preview Rolling Berbasis Tim</strong> — Lapis 1 menentukan role per Tim. Lapis 2 (sparring) memilih 1 perwakilan individu. Pindahkan tim dengan tombol role, atau ubah perwakilan via dropdown.
                        </div>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {BP_ROLES.map((role) => {
                          const colors = ROLE_COLORS[role];
                          const slots = preview[role];

                          // Gather all present members across teams in this role for representative selector
                          const allRoleMembers = slots.flatMap((s) => s.members);
                          const currentRep = slots.find((s) => s.representative)?.representative ?? null;

                          return (
                            <div key={role} className="rounded-2xl border-2 border-[#18181B] bg-white shadow-[3px_3px_0px_#18181B] overflow-hidden flex flex-col">
                              {/* Header */}
                              <div className={`px-4 sm:px-5 py-3 border-b-2 ${colors.header} flex items-center justify-between`}>
                                <div>
                                  <span className="font-display font-extrabold text-sm sm:text-base">{role}</span>
                                  <span className="font-body text-xs ml-2 opacity-80">{ROLE_LABELS[role]}</span>
                                </div>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-display font-bold border-2 ${colors.badge}`}>
                                  {slots.length} tim
                                </span>
                              </div>

                              {/* Sparring Representative Box */}
                              {activeSession.session_type === 'sparring' && (
                                <div className="p-3 bg-[#FFFDF0] border-b-2 border-[#18181B] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <span className="font-display font-bold text-xs text-[#18181B] flex items-center gap-1">
                                      ⭐ Perwakilan:
                                    </span>
                                    <span className="font-body text-xs text-[#18181B] truncate block font-bold">
                                      {currentRep ? currentRep.full_name : '— Belum Dipilih —'}
                                    </span>
                                  </div>

                                  {!isSessionPublished && (
                                    <select
                                      value={currentRep?.member_id ?? ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === '__rerandomize__') {
                                          handleRerandomizeRepresentative(activeSession.id, role);
                                        } else {
                                          handleChangeRepresentative(activeSession.id, role, val);
                                        }
                                      }}
                                      disabled={isPending && loadingAction === `rep-${activeSession.id}-${role}`}
                                      className="text-xs font-display font-semibold rounded-xl border-2 border-[#18181B] px-2 py-1 bg-white text-[#18181B] focus:outline-none focus:border-[#FF5E36] max-w-full sm:max-w-[200px] truncate"
                                    >
                                      <option value="__rerandomize__">🎲 Acak Ulang (Fair Algorithm)</option>
                                      <option value="">— Kosongkan Perwakilan —</option>
                                      <optgroup label="Pilih Anggota Manual">
                                        {allRoleMembers.map((m) => (
                                          <option key={m.member_id} value={m.member_id}>
                                            {m.full_name}
                                          </option>
                                        ))}
                                      </optgroup>
                                    </select>
                                  )}
                                </div>
                              )}

                              {/* Teams List */}
                              <div className="divide-y-2 divide-[#18181B]/10 flex-1">
                                {slots.length === 0 ? (
                                  <p className="px-5 py-4 text-xs font-body text-[#9CA3AF] italic">Tidak ada tim.</p>
                                ) : (
                                  slots.map((slot) => {
                                    const isLoading = loadingAction?.includes(slot.assignment_id ?? '');
                                    return (
                                      <div key={slot.team_id} className="p-4 space-y-2 hover:bg-[#FAF8F5] transition-colors">
                                        <div className="flex items-center justify-between gap-2">
                                          <div className="flex items-center gap-2 min-w-0">
                                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-display font-extrabold text-xs shrink-0 ${colors.badge} border-2`}>
                                              {slot.team_name.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="font-display font-bold text-sm text-[#18181B] truncate">
                                              {slot.team_name}
                                            </span>
                                          </div>

                                          {!isSessionPublished && (
                                            <div className="flex items-center gap-1 shrink-0">
                                              {BP_ROLES.filter((r) => r !== role).map((targetRole) => (
                                                <button
                                                  key={targetRole}
                                                  title={`Pindah ${slot.team_name} ke ${targetRole}`}
                                                  disabled={isLoading}
                                                  onClick={() => handleOverrideTeam(slot, targetRole)}
                                                  className={`w-6 h-6 rounded-md text-[10px] font-display font-bold border-2 transition-all hover:scale-105 disabled:opacity-40 ${ROLE_COLORS[targetRole].badge}`}
                                                >
                                                  {targetRole}
                                                </button>
                                              ))}
                                              <button
                                                title="Hapus tim dari sesi"
                                                disabled={isLoading}
                                                onClick={() => handleRemoveTeam(slot, role)}
                                                className="w-6 h-6 rounded-md text-xs font-bold border-2 bg-[#FAF8F5] border-[#18181B] text-[#4B5563] hover:bg-[#FFF1F2] hover:text-[#E11D48] transition-all hover:scale-105 disabled:opacity-40 flex items-center justify-center"
                                              >
                                                ✕
                                              </button>
                                            </div>
                                          )}
                                        </div>

                                        {/* Member badges inside team */}
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                          {slot.members.length === 0 ? (
                                            <span className="text-[11px] font-body text-[#9CA3AF] italic">Tidak ada anggota hadir</span>
                                          ) : (
                                            slot.members.map((m) => {
                                              const isRep = slot.representative?.member_id === m.member_id;
                                              return (
                                                <span
                                                  key={m.member_id}
                                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-body border-2 ${
                                                    isRep
                                                      ? 'bg-[#FFF2EE] border-[#FF5E36] text-[#FF5E36] font-bold shadow-[1px_1px_0px_#18181B]'
                                                      : 'bg-[#FAF8F5] border-[#18181B]/20 text-[#18181B]'
                                                  }`}
                                                >
                                                  {isRep && <span>⭐</span>}
                                                  {m.full_name}
                                                </span>
                                              );
                                            })
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border-2 border-dashed border-[#18181B]/30 bg-white p-12 text-center shadow-[3px_3px_0px_#18181B]">
                      <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border-2 border-[#18181B] flex items-center justify-center mx-auto mb-3 text-[#9CA3AF]">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </div>
                      <p className="font-display font-bold text-[#18181B] text-sm mb-1">Belum ada rolling</p>
                      <p className="font-body text-xs text-[#4B5563]">
                        {canGenerate
                          ? <>Klik <strong>Generate Rolling</strong> di atas untuk men-generate pembagian role berbasis tim otomatis.</>
                          : <>Tandai kehadiran di tab <strong>Kehadiran</strong> terlebih dahulu, lalu klik <strong>Generate Rolling</strong>.</>
                        }
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
