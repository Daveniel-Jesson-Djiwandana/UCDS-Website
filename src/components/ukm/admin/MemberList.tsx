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
        <div className={`p-4 rounded-2xl border-2 border-[#18181B] text-xs sm:text-sm font-body font-bold flex items-center justify-between shadow-[3px_3px_0px_#18181B] ${
          errorMessage ? 'bg-[#FFF1F2] text-[#E11D48]' : 'bg-[#F0FDFA] text-[#0D9488]'
        }`}>
          <span>{errorMessage ?? successMessage}</span>
          <button
            onClick={() => { setErrorMessage(null); setSuccessMessage(null); }}
            className="font-bold ml-4 p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* ─── Metric Cards ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border-2 border-[#18181B] bg-white p-4 sm:p-5 flex items-center justify-between shadow-[3px_3px_0px_#18181B]">
          <div>
            <span className="font-body text-[10px] sm:text-xs text-[#4B5563] block mb-0.5">Total Terdaftar</span>
            <span className="font-display text-xl sm:text-2xl font-extrabold text-[#18181B]">{members.length}</span>
          </div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FAF8F5] border-2 border-[#18181B] flex items-center justify-center text-[#18181B] shrink-0">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-[#18181B] bg-white p-4 sm:p-5 flex items-center justify-between shadow-[3px_3px_0px_#18181B]">
          <div>
            <span className="font-body text-[10px] sm:text-xs text-[#4B5563] block mb-0.5">Aktif (Home League)</span>
            <span className="font-display text-xl sm:text-2xl font-extrabold text-[#0D9488]">{activeCount}</span>
          </div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#F0FDFA] border-2 border-[#18181B] flex items-center justify-center text-[#0D9488] shrink-0">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-[#18181B] bg-white p-4 sm:p-5 flex items-center justify-between shadow-[3px_3px_0px_#18181B]">
          <div>
            <span className="font-body text-[10px] sm:text-xs text-[#4B5563] block mb-0.5">Tidak Aktif</span>
            <span className="font-display text-xl sm:text-2xl font-extrabold text-[#9CA3AF]">{inactiveCount}</span>
          </div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FAF8F5] border-2 border-[#18181B] flex items-center justify-center text-[#9CA3AF] shrink-0">
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-[#18181B] bg-white p-4 sm:p-5 flex items-center justify-between shadow-[3px_3px_0px_#18181B]">
          <div>
            <span className="font-body text-[10px] sm:text-xs text-[#4B5563] block mb-0.5">Total Tim</span>
            <span className="font-display text-xl sm:text-2xl font-extrabold text-[#FF5E36]">{teams.length}</span>
          </div>
          <button
            onClick={() => setShowTeamManager((v) => !v)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFF2EE] border-2 border-[#18181B] text-[#FF5E36] hover:bg-[#FF5E36] hover:text-white transition-all duration-200 flex items-center justify-center shrink-0 shadow-[1px_1px_0px_#18181B] active:translate-y-0.5"
            title="Kelola Tim"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* ─── Team Manager Panel ─── */}
      {showTeamManager && (
        <div className="rounded-2xl border-2 border-[#18181B] bg-white shadow-[4px_4px_0px_#18181B] overflow-hidden">
          <div className="px-5 py-4 border-b-2 border-[#18181B] bg-[#FAF8F5] flex items-center justify-between">
            <div>
              <h3 className="font-display font-extrabold text-[#18181B] text-sm">Kelola Tim Home League</h3>
              <p className="font-body text-xs text-[#4B5563] mt-0.5">
                Tambah, ubah nama, atau hapus tim. Penetapan anggota dilakukan via dropdown di tabel anggota.
              </p>
            </div>
            <button
              onClick={() => setShowTeamManager(false)}
              className="text-[#4B5563] hover:text-[#18181B] font-bold p-1"
            >
              ✕
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            {/* Add team form */}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCreateTeam(); }}
                placeholder="Nama tim baru (cth: Tim Alpha)"
                className="flex-1 px-4 py-2.5 rounded-xl border-2 border-[#18181B] text-sm font-body text-[#18181B] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] focus:ring-2 focus:ring-[#FF5E36]/20 shadow-[1px_1px_0px_#18181B]"
              />
              <button
                onClick={handleCreateTeam}
                disabled={teamLoadingId === 'create' || isPending}
                className="px-5 py-2.5 rounded-xl bg-[#FF5E36] text-white border-2 border-[#18181B] font-display font-bold text-xs sm:text-sm hover:bg-[#E84B25] transition-all shadow-[2px_2px_0px_#18181B] active:translate-y-0.5 disabled:opacity-50 flex items-center justify-center gap-1.5 shrink-0"
              >
                {teamLoadingId === 'create' ? (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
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
              <p className="text-center font-body text-xs text-[#4B5563] py-4">
                Belum ada tim. Buat tim pertama di atas.
              </p>
            ) : (
              <div className="divide-y-2 divide-[#18181B]/10 rounded-xl border-2 border-[#18181B] overflow-hidden">
                {teams.map((team) => {
                  const memberCount = members.filter((m) => m.team_id === team.id).length;
                  const isEditing = editingTeam?.id === team.id;
                  return (
                    <div key={team.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 bg-white hover:bg-[#FAF8F5] transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#FFF2EE] border-2 border-[#18181B] flex items-center justify-center text-[#FF5E36] font-display font-extrabold text-xs shrink-0">
                          {team.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={editingTeam.name}
                                onChange={(e) => setEditingTeam({ ...editingTeam, name: e.target.value })}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleUpdateTeam();
                                  if (e.key === 'Escape') setEditingTeam(null);
                                }}
                                autoFocus
                                className="px-2 py-1 rounded-lg border-2 border-[#18181B] text-xs font-body text-[#18181B] focus:outline-none focus:border-[#FF5E36]"
                              />
                              <button
                                onClick={handleUpdateTeam}
                                disabled={teamLoadingId === 'edit-' + team.id}
                                className="px-2.5 py-1 rounded-lg bg-[#0D9488] text-white border border-[#18181B] font-display font-bold text-xs hover:bg-[#0F766E]"
                              >
                                Simpan
                              </button>
                              <button
                                onClick={() => setEditingTeam(null)}
                                className="px-2.5 py-1 rounded-lg border border-[#18181B] text-[#4B5563] font-display text-xs"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-display font-bold text-sm text-[#18181B]">{team.name}</span>
                              <span className="text-xs font-body text-[#4B5563]">({memberCount} anggota)</span>
                              {team.leader_name && (
                                <span className="px-2 py-0.5 rounded-full bg-[#FFF2EE] text-[#FF5E36] text-[10px] font-display font-bold border border-[#FF5E36]/30">
                                  👑 Ketua: {team.leader_name}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {!isEditing && (
                        <div className="flex items-center gap-2 shrink-0 flex-wrap self-end sm:self-auto">
                          <div className="flex items-center gap-1 text-xs">
                            <span className="text-[10px] font-display font-bold text-[#4B5563] uppercase">Ketua:</span>
                            <select
                              value={team.leader_id ?? ''}
                              onChange={(e) => handleAssignLeader(team.id, e.target.value || null)}
                              disabled={teamLoadingId === 'leader-' + team.id || isPending}
                              className="text-xs font-display rounded-lg border-2 border-[#18181B] px-2 py-1 bg-white text-[#18181B] focus:outline-none focus:border-[#FF5E36]"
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
                            className="w-7 h-7 rounded-lg border-2 border-[#18181B] text-[#18181B] hover:bg-[#FAF8F5] text-xs transition-colors flex items-center justify-center"
                            title="Rename tim"
                          >
                            ✎
                          </button>
                          <button
                            onClick={() => handleDeleteTeam(team.id, team.name)}
                            disabled={teamLoadingId === 'delete-' + team.id}
                            className="w-7 h-7 rounded-lg border-2 border-[#18181B] text-[#E11D48] hover:bg-[#FFF1F2] text-xs transition-colors flex items-center justify-center disabled:opacity-40"
                            title="Hapus tim"
                          >
                            {teamLoadingId === 'delete-' + team.id ? (
                              <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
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
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <svg className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Cari nama atau email anggota..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#18181B] bg-white text-[#18181B] font-body text-xs sm:text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] focus:ring-2 focus:ring-[#FF5E36]/20 transition-all shadow-[2px_2px_0px_#18181B]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border-2 border-[#18181B] shadow-[2px_2px_0px_#18181B]">
            {(['all', 'active', 'inactive'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setStatusFilter(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold transition-all ${
                  statusFilter === mode
                    ? 'bg-[#18181B] text-white'
                    : 'text-[#4B5563] hover:text-[#18181B]'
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
            className="px-3 py-2 rounded-xl border-2 border-[#18181B] text-xs font-display font-bold text-[#18181B] bg-white focus:outline-none focus:border-[#FF5E36] transition-all shadow-[2px_2px_0px_#18181B]"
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
      <div className="rounded-2xl border-2 border-[#18181B] bg-white shadow-[4px_4px_0px_#18181B] overflow-hidden">
        {filteredMembers.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border-2 border-[#18181B] flex items-center justify-center mx-auto mb-3 text-[#9CA3AF]">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <p className="font-display font-bold text-[#18181B] text-sm mb-1">Tidak ada data anggota</p>
            <p className="font-body text-xs text-[#4B5563]">Coba ubah kata kunci pencarian atau filter.</p>
          </div>
        ) : (
          <div className="divide-y-2 divide-[#18181B]/10">
            {filteredMembers.map((m) => {
              const isToggling = isPending && loadingId === m.id;
              const isAssigningTeam = isPending && loadingId === 'team-' + m.id;

              return (
                <div
                  key={m.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-[#FAF8F5]/80 transition-colors"
                >
                  {/* Left: Avatar & Info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF2EE] border-2 border-[#18181B] text-[#FF5E36] font-display font-extrabold text-sm flex items-center justify-center shrink-0">
                      {m.full_name.charAt(0).toUpperCase() || 'M'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-bold text-sm sm:text-base text-[#18181B] truncate">
                          {m.full_name || 'Anggota Tanpa Nama'}
                        </span>
                        <select
                          value={m.role}
                          onChange={(e) => handleRoleChange(m.id, e.target.value as UserRole)}
                          disabled={isPending && loadingId === 'role-' + m.id}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase border-2 focus:outline-none cursor-pointer transition-all ${
                            m.role === 'admin'
                              ? 'bg-[#FFF2EE] text-[#FF5E36] border-[#FF5E36]'
                              : m.role === 'team_leader'
                              ? 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]'
                              : 'bg-[#FAF8F5] text-[#4B5563] border-[#18181B]/20'
                          }`}
                        >
                          <option value="member">Member</option>
                          <option value="team_leader">Team Leader</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                      <span className="font-body text-xs text-[#4B5563] block truncate">{m.email}</span>
                    </div>
                  </div>

                  {/* Right: Team + Active Toggle */}
                  <div className="flex items-center gap-2 sm:gap-3 flex-wrap self-end sm:self-auto">
                    {/* Team Dropdown */}
                    <div className="flex items-center gap-1">
                      <select
                        value={m.team_id ?? ''}
                        onChange={(e) => handleAssignTeam(m.id, e.target.value || null)}
                        disabled={isAssigningTeam || isPending}
                        className={`text-xs font-display font-semibold rounded-xl border-2 px-2.5 py-1.5 bg-white focus:outline-none focus:border-[#FF5E36] transition-all disabled:opacity-50 ${
                          m.team_id
                            ? 'border-[#18181B] text-[#18181B]'
                            : 'border-[#18181B]/30 text-[#9CA3AF]'
                        }`}
                      >
                        <option value="">— Tanpa Tim —</option>
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                      {isAssigningTeam && (
                        <svg className="w-3.5 h-3.5 animate-spin text-[#FF5E36]" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      )}
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-display font-bold border-2 ${
                        m.is_active
                          ? 'bg-[#F0FDFA] text-[#0D9488] border-[#0D9488]'
                          : 'bg-[#FAF8F5] text-[#9CA3AF] border-[#18181B]/20'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${m.is_active ? 'bg-[#0D9488]' : 'bg-[#9CA3AF]'}`} />
                      {m.is_active ? 'Aktif' : 'Non-aktif'}
                    </span>

                    {/* Toggle Button */}
                    <button
                      type="button"
                      onClick={() => handleToggle(m.id, m.is_active)}
                      disabled={isToggling}
                      className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl font-display font-bold text-xs border-2 transition-all duration-200 flex items-center gap-1.5 disabled:opacity-50 ${
                        m.is_active
                          ? 'bg-white hover:bg-[#FFF1F2] text-[#4B5563] hover:text-[#E11D48] border-[#18181B]'
                          : 'bg-[#FF5E36] hover:bg-[#E84B25] text-white border-[#18181B] shadow-[2px_2px_0px_#18181B] hover:shadow-none'
                      }`}
                    >
                      {isToggling ? (
                        <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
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
