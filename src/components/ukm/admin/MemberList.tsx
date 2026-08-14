'use client';

import { useState, useTransition } from 'react';
import type { MemberWithProfile, Team, UserRole } from '@/lib/types';
import {
  toggleMemberActive,
  assignMemberToTeam,
  createTeam,
  updateTeam,
  deleteTeam,
  updateUserRole,
  assignTeamLeader,
} from '@/app/ukm/admin/members/actions';

interface MemberListProps {
  initialMembers: MemberWithProfile[];
  initialTeams: (Team & { leader_name?: string | null })[];
}

export default function MemberList({ initialMembers, initialTeams }: MemberListProps) {
  const [members, setMembers] = useState<MemberWithProfile[]>(initialMembers);
  const [teams, setTeams] = useState<(Team & { leader_name?: string | null })[]>(initialTeams);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [teamFilter, setTeamFilter] = useState<string>('all');
  const [isPending, startTransition] = useTransition();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Team management state
  const [showTeamManager, setShowTeamManager] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [editingTeam, setEditingTeam] = useState<{ id: string; name: string } | null>(null);
  const [teamLoadingId, setTeamLoadingId] = useState<string | null>(null);

  function showMsg(msg: string, isError = false) {
    if (isError) { setErrorMessage(msg); setSuccessMessage(null); }
    else { setSuccessMessage(msg); setErrorMessage(null); }
    setTimeout(() => { setErrorMessage(null); setSuccessMessage(null); }, 4000);
  }

  // Filter logic
  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.full_name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ? true
      : statusFilter === 'active' ? m.is_active
      : !m.is_active;

    const matchesTeam =
      teamFilter === 'all' ? true
      : teamFilter === 'none' ? !m.team_id
      : m.team_id === teamFilter;

    return matchesSearch && matchesStatus && matchesTeam;
  });

  const activeCount = members.filter((m) => m.is_active).length;
  const inactiveCount = members.length - activeCount;

  // ── Toggle Active ─────────────────────────────────────────────────────────
  function handleToggle(memberId: string, currentStatus: boolean) {
    setLoadingId(memberId);
    setErrorMessage(null);
    startTransition(async () => {
      const res = await toggleMemberActive(memberId, currentStatus);
      if (res.success && typeof res.is_active === 'boolean') {
        setMembers((prev) =>
          prev.map((item) =>
            item.id === memberId ? { ...item, is_active: res.is_active! } : item
          )
        );
      } else if (res.error) {
        showMsg(res.error, true);
      }
      setLoadingId(null);
    });
  }

  // ── Assign Team ───────────────────────────────────────────────────────────
  function handleAssignTeam(memberId: string, newTeamId: string | null) {
    setLoadingId('team-' + memberId);
    startTransition(async () => {
      const res = await assignMemberToTeam(memberId, newTeamId);
      if (res.success) {
        const teamName = newTeamId ? (teams.find((t) => t.id === newTeamId)?.name ?? null) : null;
        setMembers((prev) =>
          prev.map((m) =>
            m.id === memberId ? { ...m, team_id: newTeamId, team_name: teamName } : m
          )
        );
      } else {
        showMsg(res.error ?? 'Gagal mengubah tim.', true);
      }
      setLoadingId(null);
    });
  }

  // ── Change Profile Role ───────────────────────────────────────────────────
  function handleRoleChange(userId: string, newRole: UserRole) {
    setLoadingId('role-' + userId);
    startTransition(async () => {
      const res = await updateUserRole(userId, newRole);
      if (res.success) {
        setMembers((prev) =>
          prev.map((m) => (m.id === userId ? { ...m, role: newRole } : m))
        );
        showMsg(`Role pengguna berhasil diubah menjadi "${newRole}".`);
      } else {
        showMsg(res.error ?? 'Gagal mengubah role pengguna.', true);
      }
      setLoadingId(null);
    });
  }

  // ── Assign Team Leader ────────────────────────────────────────────────────
  function handleAssignLeader(teamId: string, leaderId: string | null) {
    setTeamLoadingId('leader-' + teamId);
    startTransition(async () => {
      const res = await assignTeamLeader(teamId, leaderId);
      if (res.success) {
        const leaderName = leaderId ? (members.find((m) => m.id === leaderId)?.full_name ?? null) : null;
        setTeams((prev) =>
          prev.map((t) => {
            if (t.id === teamId) {
              return { ...t, leader_id: leaderId, leader_name: leaderName };
            }
            if (leaderId && t.leader_id === leaderId) {
              return { ...t, leader_id: null, leader_name: null };
            }
            return t;
          })
        );
        if (leaderId) {
          setMembers((prev) =>
            prev.map((m) => (m.id === leaderId && m.role !== 'admin' ? { ...m, role: 'team_leader' } : m))
          );
        }
        showMsg(`Ketua tim berhasil diperbarui.`);
      } else {
        showMsg(res.error ?? 'Gagal menetapkan ketua tim.', true);
      }
      setTeamLoadingId(null);
    });
  }

  // ── Create Team ───────────────────────────────────────────────────────────
  function handleCreateTeam() {
    if (!newTeamName.trim()) return showMsg('Nama tim tidak boleh kosong.', true);
    setTeamLoadingId('create');
    startTransition(async () => {
      const res = await createTeam({ name: newTeamName.trim() });
      if (res.success && res.team) {
        setTeams((prev) => [...prev, res.team!].sort((a, b) => a.name.localeCompare(b.name)));
        setNewTeamName('');
        showMsg(`Tim "${res.team.name}" berhasil dibuat.`);
      } else {
        showMsg(res.error ?? 'Gagal membuat tim.', true);
      }
      setTeamLoadingId(null);
    });
  }

  // ── Update Team ───────────────────────────────────────────────────────────
  function handleUpdateTeam() {
    if (!editingTeam || !editingTeam.name.trim()) return;
    setTeamLoadingId('edit-' + editingTeam.id);
    startTransition(async () => {
      const res = await updateTeam(editingTeam.id, { name: editingTeam.name.trim() });
      if (res.success) {
        const updated = { ...editingTeam, name: editingTeam.name.trim() };
        setTeams((prev) =>
          prev.map((t) => (t.id === updated.id ? { ...t, name: updated.name } : t))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        // Also update member's team_name in state
        setMembers((prev) =>
          prev.map((m) =>
            m.team_id === updated.id ? { ...m, team_name: updated.name } : m
          )
        );
        setEditingTeam(null);
        showMsg(`Tim berhasil diubah menjadi "${updated.name}".`);
      } else {
        showMsg(res.error ?? 'Gagal mengubah nama tim.', true);
      }
      setTeamLoadingId(null);
    });
  }

  // ── Delete Team ───────────────────────────────────────────────────────────
  function handleDeleteTeam(teamId: string, teamName: string) {
    if (!confirm(`Hapus tim "${teamName}"? Semua anggota di tim ini akan menjadi tidak bertim.`)) return;
    setTeamLoadingId('delete-' + teamId);
    startTransition(async () => {
      const res = await deleteTeam(teamId);
      if (res.success) {
        setTeams((prev) => prev.filter((t) => t.id !== teamId));
        setMembers((prev) =>
          prev.map((m) => (m.team_id === teamId ? { ...m, team_id: null, team_name: null } : m))
        );
        showMsg(`Tim "${teamName}" berhasil dihapus.`);
      } else {
        showMsg(res.error ?? 'Gagal menghapus tim.', true);
      }
      setTeamLoadingId(null);
    });
  }

  return (
    <div className="space-y-6">
      {/* ─── Flash Messages ─── */}
      {(errorMessage || successMessage) && (
        <div className={`p-4 rounded-2xl border text-sm font-body flex items-center justify-between ${
          errorMessage ? 'bg-red-50 border-red-200 text-red-700' : 'bg-teal-50 border-teal-200 text-teal-700'
        }`}>
          <span>{errorMessage ?? successMessage}</span>
          <button
            onClick={() => { setErrorMessage(null); setSuccessMessage(null); }}
            className="font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* ─── Metric Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-3xl border border-border-main bg-white p-5 flex items-center justify-between shadow-custom-sm">
          <div>
            <span className="font-body text-xs text-fg-muted block mb-0.5">Total Terdaftar</span>
            <span className="font-heading text-2xl font-extrabold text-fg-primary">{members.length}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-bg-surface border border-border-main flex items-center justify-center text-fg-muted">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
        </div>

        <div className="rounded-3xl border border-border-main bg-white p-5 flex items-center justify-between shadow-custom-sm">
          <div>
            <span className="font-body text-xs text-fg-muted block mb-0.5">Aktif (Home League)</span>
            <span className="font-heading text-2xl font-extrabold text-brand-secondary">{activeCount}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-brand-secondary-light border border-brand-secondary/20 flex items-center justify-center text-brand-secondary">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <div className="rounded-3xl border border-border-main bg-white p-5 flex items-center justify-between shadow-custom-sm">
          <div>
            <span className="font-body text-xs text-fg-muted block mb-0.5">Tidak Aktif</span>
            <span className="font-heading text-2xl font-extrabold text-fg-muted">{inactiveCount}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-bg-surface border border-border-main flex items-center justify-center text-fg-muted">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          </div>
        </div>

        <div className="rounded-3xl border border-border-main bg-white p-5 flex items-center justify-between shadow-custom-sm">
          <div>
            <span className="font-body text-xs text-fg-muted block mb-0.5">Total Tim</span>
            <span className="font-heading text-2xl font-extrabold text-brand-primary">{teams.length}</span>
          </div>
          <button
            onClick={() => setShowTeamManager((v) => !v)}
            className="w-10 h-10 rounded-2xl bg-brand-primary-light border border-brand-primary/20 flex items-center justify-center text-brand-primary hover:bg-brand-primary hover:text-white transition-all duration-200"
            title="Kelola Tim"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* ─── Team Manager Panel ─── */}
      {showTeamManager && (
        <div className="rounded-3xl border border-border-main bg-white shadow-custom-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border-main bg-bg-surface/50 flex items-center justify-between">
            <div>
              <h3 className="font-heading font-bold text-fg-primary text-sm">Kelola Tim</h3>
              <p className="font-body text-xs text-fg-muted mt-0.5">
                Tambah, rename, atau hapus tim. Assign anggota ke tim via dropdown di tabel anggota.
              </p>
            </div>
            <button
              onClick={() => setShowTeamManager(false)}
              className="text-fg-muted hover:text-fg-primary font-bold"
            >
              ✕
            </button>
          </div>

          <div className="p-6 space-y-4">
            {/* Add team form */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCreateTeam(); }}
                placeholder="Nama tim baru (cth: Tim A)"
                className="flex-1 px-3 py-2 rounded-xl border border-border-main text-sm font-body text-fg-primary placeholder:text-fg-muted focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/10 transition-all"
              />
              <button
                onClick={handleCreateTeam}
                disabled={teamLoadingId === 'create' || isPending}
                className="px-4 py-2 rounded-xl bg-brand-primary text-white font-heading font-semibold text-sm hover:bg-brand-primary-hover transition-all disabled:opacity-50 flex items-center gap-1.5"
              >
                {teamLoadingId === 'create' ? (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                )}
                Tambah Tim
              </button>
            </div>

            {/* Teams list */}
            {teams.length === 0 ? (
              <p className="text-center font-body text-sm text-fg-muted py-4">
                Belum ada tim. Buat tim pertama di atas.
              </p>
            ) : (
              <div className="divide-y divide-border-main rounded-2xl border border-border-main overflow-hidden">
                {teams.map((team) => {
                  const memberCount = members.filter((m) => m.team_id === team.id).length;
                  const isEditing = editingTeam?.id === team.id;
                  return (
                    <div key={team.id} className="flex items-center gap-3 px-4 py-3 bg-white hover:bg-bg-surface/50 transition-colors">
                      <div className="w-8 h-8 rounded-xl bg-brand-primary-light border border-brand-primary/20 flex items-center justify-center text-brand-primary font-heading font-bold text-xs flex-shrink-0">
                        {team.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        {isEditing ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={editingTeam.name}
                              onChange={(e) => setEditingTeam({ ...editingTeam, name: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleUpdateTeam();
                                if (e.key === 'Escape') setEditingTeam(null);
                              }}
                              autoFocus
                              className="flex-1 px-2 py-1 rounded-lg border border-border-main text-sm font-body text-fg-primary focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/10"
                            />
                            <button
                              onClick={handleUpdateTeam}
                              disabled={teamLoadingId === 'edit-' + team.id}
                              className="px-2.5 py-1 rounded-lg bg-brand-secondary text-white font-heading font-semibold text-xs hover:bg-brand-secondary-hover transition-all disabled:opacity-50"
                            >
                              Simpan
                            </button>
                            <button
                              onClick={() => setEditingTeam(null)}
                              className="px-2.5 py-1 rounded-lg border border-border-main text-fg-muted font-heading text-xs hover:text-fg-primary transition-all"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div>
                            <span className="font-heading font-semibold text-sm text-fg-primary">{team.name}</span>
                            <span className="ml-2 text-xs font-body text-fg-muted">({memberCount} anggota)</span>
                            {team.leader_name && (
                              <span className="ml-2 px-2 py-0.5 rounded-full bg-brand-secondary-light text-brand-secondary text-[10px] font-heading font-semibold border border-brand-secondary/20">
                                👑 Ketua: {team.leader_name}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {!isEditing && (
                        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                          <div className="flex items-center gap-1 text-xs">
                            <span className="text-[10px] font-heading text-fg-muted uppercase">Ketua:</span>
                            <select
                              value={team.leader_id ?? ''}
                              onChange={(e) => handleAssignLeader(team.id, e.target.value || null)}
                              disabled={teamLoadingId === 'leader-' + team.id || isPending}
                              className="text-xs font-heading rounded-lg border border-border-main px-2 py-1 bg-white text-fg-primary focus:outline-none focus:border-brand-secondary"
                            >
                              <option value="">— Pilih Ketua Tim —</option>
                              {members.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.full_name} ({m.role})
                                </option>
                              ))}
                            </select>
                          </div>

                          <button
                            onClick={() => setEditingTeam({ id: team.id, name: team.name })}
                            className="w-7 h-7 rounded-lg border border-border-main text-fg-muted hover:border-brand-primary hover:text-brand-primary text-xs transition-all duration-150 flex items-center justify-center"
                            title="Rename tim"
                          >
                            ✎
                          </button>
                          <button
                            onClick={() => handleDeleteTeam(team.id, team.name)}
                            disabled={teamLoadingId === 'delete-' + team.id}
                            className="w-7 h-7 rounded-lg border border-border-main text-fg-muted hover:border-red-300 hover:text-red-600 hover:bg-red-50 text-xs transition-all duration-150 flex items-center justify-center disabled:opacity-40"
                            title="Hapus tim"
                          >
                            {teamLoadingId === 'delete-' + team.id ? (
                              <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                            ) : '✕'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Controls Header ─── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <svg className="w-4 h-4 text-fg-muted absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Cari nama atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-border-main bg-white text-fg-primary font-body text-sm placeholder:text-fg-muted focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-all shadow-custom-sm"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-bg-surface p-1 rounded-2xl border border-border-main">
            {(['all', 'active', 'inactive'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setStatusFilter(mode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-heading font-semibold transition-all duration-200 ${
                  statusFilter === mode
                    ? 'bg-white text-fg-primary shadow-custom-sm border border-border-main'
                    : 'text-fg-muted hover:text-fg-primary'
                }`}
              >
                {mode === 'all' ? 'Semua' : mode === 'active' ? 'Aktif' : 'Non-aktif'}
              </button>
            ))}
          </div>

          {/* Team Filter */}
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-border-main text-xs font-heading text-fg-primary bg-white focus:outline-none focus:border-brand-secondary transition-all shadow-custom-sm"
          >
            <option value="all">Semua Tim</option>
            <option value="none">Tanpa Tim</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ─── Members Table / Cards ─── */}
      <div className="rounded-3xl border border-border-main bg-white shadow-custom-sm overflow-hidden">
        {filteredMembers.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-2xl bg-bg-surface border border-border-main flex items-center justify-center mx-auto mb-3 text-fg-muted">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <p className="font-heading font-semibold text-fg-primary text-sm mb-1">Tidak ada data anggota</p>
            <p className="font-body text-xs text-fg-muted">Coba ubah kata kunci pencarian atau filter.</p>
          </div>
        ) : (
          <div className="divide-y divide-border-main">
            {filteredMembers.map((m) => {
              const isToggling = isPending && loadingId === m.id;
              const isAssigningTeam = isPending && loadingId === 'team-' + m.id;

              return (
                <div
                  key={m.id}
                  className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-bg-surface/50 transition-colors duration-200"
                >
                  {/* Left: Avatar & Info */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-brand-secondary-light text-brand-secondary font-heading font-bold text-sm flex items-center justify-center flex-shrink-0">
                      {m.full_name.charAt(0).toUpperCase() || 'M'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-heading font-bold text-base text-fg-primary truncate">
                          {m.full_name || 'Anggota Tanpa Nama'}
                        </span>
                        <select
                          value={m.role}
                          onChange={(e) => handleRoleChange(m.id, e.target.value as UserRole)}
                          disabled={isPending && loadingId === 'role-' + m.id}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-semibold uppercase border focus:outline-none cursor-pointer transition-all ${
                            m.role === 'admin'
                              ? 'bg-brand-primary-light text-brand-primary border-brand-primary/20'
                              : m.role === 'team_leader'
                              ? 'bg-brand-secondary-light text-brand-secondary border-brand-secondary/20'
                              : 'bg-bg-surface text-fg-muted border-border-main'
                          }`}
                        >
                          <option value="member">Member</option>
                          <option value="team_leader">Team Leader</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                      <span className="font-body text-xs text-fg-muted block truncate">{m.email}</span>
                    </div>
                  </div>

                  {/* Right: Team + Active Toggle */}
                  <div className="flex items-center gap-3 flex-wrap self-end sm:self-auto">
                    {/* Team Dropdown */}
                    <div className="flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-fg-muted flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <select
                        value={m.team_id ?? ''}
                        onChange={(e) => handleAssignTeam(m.id, e.target.value || null)}
                        disabled={isAssigningTeam || isPending}
                        className={`text-xs font-heading rounded-xl border px-2.5 py-1.5 bg-white focus:outline-none focus:border-brand-primary transition-all disabled:opacity-50 ${
                          m.team_id
                            ? 'border-brand-primary/40 text-brand-primary'
                            : 'border-border-main text-fg-muted'
                        }`}
                      >
                        <option value="">— Tanpa Tim —</option>
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                      {isAssigningTeam && (
                        <svg className="w-3.5 h-3.5 animate-spin text-brand-primary" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      )}
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-heading font-semibold ${
                        m.is_active
                          ? 'bg-brand-secondary-light text-brand-secondary border border-brand-secondary/20'
                          : 'bg-bg-surface text-fg-muted border border-border-main'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${m.is_active ? 'bg-brand-secondary' : 'bg-fg-muted'}`} />
                      {m.is_active ? 'Aktif HL' : 'Non-aktif'}
                    </span>

                    {/* Toggle Button */}
                    <button
                      type="button"
                      onClick={() => handleToggle(m.id, m.is_active)}
                      disabled={isToggling}
                      className={`px-4 py-2 rounded-xl font-heading font-semibold text-xs transition-all duration-200 flex items-center gap-1.5 disabled:opacity-50 ${
                        m.is_active
                          ? 'bg-bg-surface hover:bg-red-50 text-fg-muted hover:text-red-600 border border-border-main hover:border-red-200'
                          : 'bg-brand-secondary hover:bg-brand-secondary-hover text-white hover:shadow-custom-sm'
                      }`}
                    >
                      {isToggling ? (
                        <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      ) : null}
                      {m.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
