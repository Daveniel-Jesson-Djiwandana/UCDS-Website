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
  OG: { badge: 'bg-blue-50 text-blue-700 border-blue-200',   ring: 'ring-blue-200',   header: 'bg-blue-50 border-blue-100 text-blue-700' },
  OO: { badge: 'bg-red-50 text-red-700 border-red-200',      ring: 'ring-red-200',    header: 'bg-red-50 border-red-100 text-red-700'   },
  CG: { badge: 'bg-teal-50 text-teal-700 border-teal-200',   ring: 'ring-teal-200',   header: 'bg-teal-50 border-teal-100 text-teal-700' },
  CO: { badge: 'bg-purple-50 text-purple-700 border-purple-200', ring: 'ring-purple-200', header: 'bg-purple-50 border-purple-100 text-purple-700' },
};

const ATTENDANCE_CONFIG: Record<
  AttendanceStatus,
  { label: string; icon: string; badge: string; next: AttendanceStatus }
> = {
  present: { label: 'Hadir',   icon: '✓', badge: 'bg-emerald-50 text-emerald-700 border-emerald-300', next: 'absent'  },
  absent:  { label: 'Absen',   icon: '✕', badge: 'bg-red-50 text-red-700 border-red-300',             next: 'pending' },
  pending: { label: 'Pending', icon: '?', badge: 'bg-slate-50 text-slate-500 border-slate-200',        next: 'present' },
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
        <div className={`p-4 rounded-2xl border text-sm font-body flex items-center justify-between ${
          error ? 'bg-red-50 border-red-200 text-red-700' : 'bg-teal-50 border-teal-200 text-teal-700'
        }`}>
          <span>{error ?? successMsg}</span>
          <button onClick={() => { setError(null); setSuccessMsg(null); }} className="font-bold ml-4">✕</button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* ════════════════ LEFT: Session List ════════════════ */}
        <aside className="w-full lg:w-72 flex-shrink-0 space-y-3">
          <button
            id="btn-create-session"
            onClick={() => setShowCreateForm((v) => !v)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-brand-secondary text-white font-heading font-semibold text-sm hover:bg-brand-secondary-hover transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Buat Sesi Baru
          </button>

          {showCreateForm && (
            <div className="rounded-3xl border border-border-main bg-white p-5 shadow-custom-sm space-y-4">
              <h3 className="font-heading font-bold text-fg-primary text-sm">Sesi Baru</h3>
              <div className="space-y-3">
                <div>
                  <label className="font-body text-xs text-fg-muted block mb-1">Tanggal *</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-border-main text-sm font-body text-fg-primary focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-all"
                  />
                </div>
                <div>
                  <label className="font-body text-xs text-fg-muted block mb-1">Jenis Sesi</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as SessionType)}
                    className="w-full px-3 py-2 rounded-xl border border-border-main text-sm font-body text-fg-primary focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-all bg-white"
                  >
                    <option value="sparring">Sparring</option>
                    <option value="non_sparring">Non-Sparring</option>
                  </select>
                </div>
                <div>
                  <label className="font-body text-xs text-fg-muted block mb-1">Mosi / Materi</label>
                  <textarea
                    value={formMotion}
                    onChange={(e) => setFormMotion(e.target.value)}
                    placeholder="Opsional..."
                    rows={3}
                    className="w-full px-3 py-2 rounded-xl border border-border-main text-sm font-body text-fg-primary placeholder:text-fg-muted focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-all resize-none"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  id="btn-create-session-submit"
                  onClick={handleCreate}
                  disabled={loadingAction === 'create'}
                  className="flex-1 py-2 rounded-xl bg-brand-secondary text-white font-heading font-semibold text-xs hover:bg-brand-secondary-hover transition-all disabled:opacity-50"
                >
                  {loadingAction === 'create' ? 'Membuat...' : 'Buat'}
                </button>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-3 py-2 rounded-xl border border-border-main text-fg-muted font-heading text-xs hover:border-border-hover transition-all"
                >
                  Batal
                </button>
              </div>
            </div>
          )}

          <div className="rounded-3xl border border-border-main bg-white shadow-custom-sm overflow-hidden">
            {sessions.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-body text-xs text-fg-muted">Belum ada sesi.</p>
              </div>
            ) : (
              <div className="divide-y divide-border-main">
                {sessions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => selectSession(s.id)}
                    className={`w-full text-left p-4 transition-colors duration-150 hover:bg-bg-surface/70 ${
                      activeSessionId === s.id ? 'bg-brand-secondary-light' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-heading font-bold text-sm text-fg-primary block truncate">
                          {new Date(s.session_date + 'T00:00:00').toLocaleDateString('id-ID', {
                            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
                          })}
                        </span>
                        <span className="font-body text-xs text-fg-muted truncate block">
                          {s.session_type === 'sparring' ? 'Sparring' : 'Non-Sparring'}
                          {s.motion_materi ? ` · ${s.motion_materi.substring(0, 25)}${s.motion_materi.length > 25 ? '…' : ''}` : ''}
                        </span>
                        {s.attendanceSummary && (
                          <span className={`inline-block mt-1 text-[10px] font-heading font-semibold px-1.5 py-0.5 rounded-full border ${
                            s.attendanceSummary.presentCount > 0
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-50 text-slate-400 border-slate-200'
                          }`}>
                            {s.attendanceSummary.presentCount}/{s.attendanceSummary.totalActive} hadir
                          </span>
                        )}
                      </div>
                      <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-heading font-semibold uppercase ${
                        s.status === 'published'
                          ? 'bg-brand-secondary-light text-brand-secondary border border-brand-secondary/20'
                          : 'bg-bg-surface text-fg-muted border border-border-main'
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
            <div className="rounded-3xl border border-border-main bg-white p-12 text-center shadow-custom-sm">
              <div className="w-12 h-12 rounded-2xl bg-bg-surface border border-border-main flex items-center justify-center mx-auto mb-3 text-fg-muted">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="font-heading font-semibold text-fg-primary text-sm mb-1">Pilih atau buat sesi</p>
              <p className="font-body text-xs text-fg-muted">Klik sesi dari daftar kiri atau buat sesi baru.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Session Header Card */}
              <div className="rounded-3xl border border-border-main bg-white p-6 shadow-custom-sm">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-heading font-semibold uppercase ${
                        activeSession.status === 'published'
                          ? 'bg-brand-secondary-light text-brand-secondary border border-brand-secondary/20'
                          : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                      }`}>
                        {activeSession.status === 'published' ? '✓ Published' : '✎ Draft'}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-heading font-semibold uppercase bg-bg-surface text-fg-muted border border-border-main">
                        {activeSession.session_type === 'sparring' ? '⚔ Sparring' : '📚 Non-Sparring'}
                      </span>
                    </div>
                    <h2 className="font-heading font-extrabold text-xl text-fg-primary">
                      {new Date(activeSession.session_date + 'T00:00:00').toLocaleDateString('id-ID', {
                        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                      })}
                    </h2>
                    {activeSession.motion_materi && (
                      <p className="font-body text-sm text-fg-secondary mt-1 leading-relaxed">
                        {activeSession.motion_materi}
                      </p>
                    )}
                  </div>

                  {!isSessionPublished && (
                    <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0 items-start">
                      <div className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-heading font-semibold ${
                        canGenerate
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}>
                        <span>{canGenerate ? '✓' : '○'}</span>
                        <span>{presentCount} hadir dari {totalActive} aktif</span>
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
                        className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl border font-heading font-semibold text-sm transition-all duration-200 disabled:opacity-50 ${
                          canGenerate
                            ? 'border-brand-secondary text-brand-secondary hover:bg-brand-secondary-light'
                            : 'border-slate-200 text-slate-400 hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50'
                        }`}
                      >
                        {loadingAction === 'generate-' + activeSession.id ? (
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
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
                          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-brand-secondary text-white hover:bg-brand-secondary-hover font-heading font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-50"
                        >
                          {loadingAction === 'publish-' + activeSession.id ? 'Publishing...' : '✓ Publish'}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {!isSessionPublished && (
                  <div className="mt-5 flex gap-1 border-t border-border-main pt-4">
                    <button
                      onClick={() => handleTabSwitch('rolling')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-heading font-semibold transition-all duration-150 ${
                        activeTab === 'rolling'
                          ? 'bg-brand-secondary text-white shadow-sm'
                          : 'text-fg-muted hover:text-fg-primary hover:bg-bg-surface border border-border-main'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Rolling
                      {preview && (
                        <span className="ml-1 w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                      )}
                    </button>
                    <button
                      onClick={() => handleTabSwitch('attendance')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-heading font-semibold transition-all duration-150 ${
                        activeTab === 'attendance'
                          ? 'bg-brand-secondary text-white shadow-sm'
                          : 'text-fg-muted hover:text-fg-primary hover:bg-bg-surface border border-border-main'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Kehadiran
                      {presentCount > 0 && (
                        <span className="ml-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                          {presentCount}
                        </span>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* ══════ TAB: ATTENDANCE ══════ */}
              {!isSessionPublished && activeTab === 'attendance' && (
                <div className="rounded-3xl border border-border-main bg-white shadow-custom-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-border-main bg-bg-surface/50 flex items-center justify-between">
                    <div>
                      <h3 className="font-heading font-bold text-fg-primary text-sm">Konfirmasi Kehadiran</h3>
                      <p className="font-body text-xs text-fg-muted mt-0.5">
                        Klik status untuk mengubah: Pending → Hadir → Absen → Pending
                      </p>
                    </div>
                    <div className={`px-3 py-1.5 rounded-xl border text-xs font-heading font-bold ${
                      canGenerate
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-amber-50 border-amber-200 text-amber-700'
                    }`}>
                      {canGenerate ? '✓' : '⚠'} {presentCount} hadir / {totalActive} aktif
                    </div>
                  </div>

                  {loadingAction === 'fetch-attendance-' + activeSession.id ? (
                    <div className="py-12 flex items-center justify-center gap-3 text-fg-muted">
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      <span className="font-body text-sm">Memuat data kehadiran...</span>
                    </div>
                  ) : !attendanceData ? (
                    <div className="py-8 text-center font-body text-sm text-fg-muted">
                      Belum ada data kehadiran.
                    </div>
                  ) : attendanceData.members.length === 0 ? (
                    <div className="py-8 text-center font-body text-sm text-fg-muted">
                      Belum ada anggota aktif. Aktifkan anggota di halaman{' '}
                      <a href="/ukm/admin/members" className="text-brand-secondary underline">Kelola Anggota</a>.
                    </div>
                  ) : (
                    <div className="divide-y divide-border-main">
                      {attendanceData.members.map((member) => {
                        const cfg = ATTENDANCE_CONFIG[member.status];
                        const isLoading = attendanceLoadingId === member.member_id;
                        return (
                          <div
                            key={member.member_id}
                            className={`flex items-center justify-between gap-3 px-6 py-3.5 transition-colors duration-100 ${
                              member.status === 'present' ? 'bg-emerald-50/30' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-heading font-bold text-xs flex-shrink-0 ${cfg.badge} border`}>
                                {member.full_name.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <span className="font-heading font-semibold text-sm text-fg-primary block truncate">
                                  {member.full_name}
                                </span>
                                <span className="font-body text-xs text-fg-muted truncate block">
                                  {member.email}
                                </span>
                              </div>
                            </div>

                            <button
                              onClick={() => handleToggleAttendance(activeSession.id, member.member_id, member.status)}
                              disabled={isLoading || isPending}
                              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-heading font-semibold transition-all duration-150 hover:scale-105 disabled:opacity-50 ${cfg.badge}`}
                            >
                              {isLoading ? (
                                <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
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

                  {attendanceData && attendanceData.presentCount === 0 && (
                    <div className="px-6 py-3 border-t border-amber-200 bg-amber-50 flex items-center gap-2 text-amber-700 text-xs font-body">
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
                        <div className="p-3 rounded-2xl bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs font-body">
                          <strong>Preview Rolling Berbasis Tim</strong> — Lapis 1 menentukan role per Tim. Lapis 2 (sparring) memilih 1 perwakilan individu. Pindahkan tim dengan tombol role, atau ubah perwakilan via dropdown.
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
                            <div key={role} className="rounded-3xl border bg-white shadow-custom-sm overflow-hidden flex flex-col">
                              {/* Header */}
                              <div className={`px-5 py-3 border-b ${colors.header} flex items-center justify-between`}>
                                <div>
                                  <span className="font-heading font-extrabold text-sm">{role}</span>
                                  <span className="font-body text-xs ml-2 opacity-70">{ROLE_LABELS[role]}</span>
                                </div>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-heading font-bold border ${colors.badge}`}>
                                  {slots.length} tim
                                </span>
                              </div>

                              {/* Sparring Representative Box */}
                              {activeSession.session_type === 'sparring' && (
                                <div className="p-3.5 bg-amber-50/60 border-b border-amber-200/60 flex items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <span className="font-heading font-bold text-xs text-amber-800 flex items-center gap-1">
                                      ⭐ Perwakilan Sparring:
                                    </span>
                                    <span className="font-body text-xs text-amber-900 truncate block font-medium">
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
                                      className="text-xs font-heading rounded-xl border border-amber-300 px-2 py-1 bg-white text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 max-w-[200px] truncate"
                                    >
                                      <option value="__rerandomize__">🎲 Random Pick (Sesuai Aturan)</option>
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
                              <div className="divide-y divide-border-main flex-1">
                                {slots.length === 0 ? (
                                  <p className="px-5 py-4 text-xs font-body text-fg-muted italic">Tidak ada tim.</p>
                                ) : (
                                  slots.map((slot) => {
                                    const isLoading = loadingAction?.includes(slot.assignment_id ?? '');
                                    return (
                                      <div key={slot.team_id} className="p-4 space-y-2 hover:bg-bg-surface/50 transition-colors">
                                        <div className="flex items-center justify-between gap-2">
                                          <div className="flex items-center gap-2 min-w-0">
                                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-heading font-bold text-xs flex-shrink-0 ${colors.badge} border`}>
                                              {slot.team_name.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="font-heading font-bold text-sm text-fg-primary truncate">
                                              {slot.team_name}
                                            </span>
                                          </div>

                                          {!isSessionPublished && (
                                            <div className="flex items-center gap-1 flex-shrink-0">
                                              {BP_ROLES.filter((r) => r !== role).map((targetRole) => (
                                                <button
                                                  key={targetRole}
                                                  title={`Pindah ${slot.team_name} ke ${targetRole}`}
                                                  disabled={isLoading}
                                                  onClick={() => handleOverrideTeam(slot, targetRole)}
                                                  className={`w-7 h-7 rounded-lg text-[10px] font-heading font-bold border transition-all duration-150 hover:scale-105 disabled:opacity-40 ${ROLE_COLORS[targetRole].badge}`}
                                                >
                                                  {targetRole}
                                                </button>
                                              ))}
                                              <button
                                                title="Hapus tim dari sesi"
                                                disabled={isLoading}
                                                onClick={() => handleRemoveTeam(slot, role)}
                                                className="w-7 h-7 rounded-lg text-xs font-bold border bg-bg-surface border-border-main text-fg-muted hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all duration-150 hover:scale-105 disabled:opacity-40"
                                              >
                                                ✕
                                              </button>
                                            </div>
                                          )}
                                        </div>

                                        {/* Member badges inside team */}
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                          {slot.members.length === 0 ? (
                                            <span className="text-[11px] font-body text-fg-muted italic">Tidak ada anggota hadir</span>
                                          ) : (
                                            slot.members.map((m) => {
                                              const isRep = slot.representative?.member_id === m.member_id;
                                              return (
                                                <span
                                                  key={m.member_id}
                                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-body border ${
                                                    isRep
                                                      ? 'bg-amber-100 border-amber-300 text-amber-900 font-medium shadow-xs'
                                                      : 'bg-bg-surface border-border-main text-fg-secondary'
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
                    <div className="rounded-3xl border border-dashed border-border-hover bg-bg-surface p-12 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-border-main flex items-center justify-center mx-auto mb-3 text-fg-muted">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </div>
                      <p className="font-heading font-semibold text-fg-primary text-sm mb-1">Belum ada rolling</p>
                      <p className="font-body text-xs text-fg-muted">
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
