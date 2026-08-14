'use server';

import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type { MemberWithProfile, Profile, Team, TeamInsert, TeamUpdate, UserRole } from '@/lib/types';

/**
 * Checks if the current session user has admin role in profiles table.
 */
export async function verifyAdmin(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    return null;
  }

  return profile as Profile;
}

/**
 * Gets all members (joining profiles + members status + team info).
 */
export async function getAdminMembersList(): Promise<MemberWithProfile[]> {
  const admin = await verifyAdmin();
  if (!admin) return [];

  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  // Fetch profiles, members, and teams in parallel
  const [profilesRes, membersRes, teamsRes] = await Promise.all([
    adminClient.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('members').select('id, is_active, team_id'),
    supabase.from('teams').select('id, name'),
  ]);

  const profiles = (profilesRes.data ?? []) as Profile[];

  const membersMap = new Map<string, { is_active: boolean; team_id: string | null }>();
  if (membersRes.data) {
    membersRes.data.forEach((m: { id: string; is_active: boolean; team_id: string | null }) => {
      membersMap.set(m.id, { is_active: m.is_active, team_id: m.team_id });
    });
  }

  const teamNameMap = new Map<string, string>();
  if (teamsRes.data) {
    teamsRes.data.forEach((t: { id: string; name: string }) => {
      teamNameMap.set(t.id, t.name);
    });
  }

  return profiles.map((p) => {
    const memberRow = membersMap.get(p.id);
    const teamId = memberRow?.team_id ?? null;
    return {
      id: p.id,
      full_name: p.full_name,
      email: p.email,
      role: p.role,
      is_active: memberRow ? memberRow.is_active : true,
      team_id: teamId,
      team_name: teamId ? (teamNameMap.get(teamId) ?? null) : null,
      created_at: p.created_at,
    };
  });
}

/**
 * Toggles a member's active status in the `members` table.
 */
export async function toggleMemberActive(memberId: string, currentStatus: boolean) {
  const admin = await verifyAdmin();
  if (!admin) {
    return { success: false, error: 'Unauthorized: Hanya admin yang dapat mengubah status anggota.' };
  }

  const supabase = await createSupabaseServerClient();
  const newStatus = !currentStatus;

  const { error } = await supabase.from('members').upsert(
    {
      id: memberId,
      is_active: newStatus,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/ukm/admin/members');
  return { success: true, is_active: newStatus };
}

// ─── Team CRUD (Fase 4e) ────────────────────────────────────────────────────

/**
 * Fetches all teams ordered by name, including leader_id and leader's full_name.
 */
export async function getTeams(): Promise<(Team & { leader_name?: string | null })[]> {
  const admin = await verifyAdmin();
  if (!admin) return [];

  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  const { data: teams, error } = await supabase
    .from('teams')
    .select('*')
    .order('name', { ascending: true });

  if (error || !teams) return [];

  const leaderIds = teams
    .map((t: Team) => t.leader_id)
    .filter((id): id is string => Boolean(id));

  const leaderNameMap = new Map<string, string>();
  if (leaderIds.length > 0) {
    const { data: profiles } = await adminClient
      .from('profiles')
      .select('id, full_name')
      .in('id', leaderIds);

    if (profiles) {
      profiles.forEach((p) => leaderNameMap.set(p.id, p.full_name));
    }
  }

  return teams.map((t: Team) => ({
    ...t,
    leader_name: t.leader_id ? (leaderNameMap.get(t.leader_id) ?? 'Unknown') : null,
  }));
}

/**
 * Creates a new team.
 */
export async function createTeam(
  payload: TeamInsert
): Promise<{ success: boolean; team?: Team; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const name = payload.name.trim();
  if (!name) return { success: false, error: 'Nama tim tidak boleh kosong.' };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('teams')
    .insert({ name })
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/admin/members');
  return { success: true, team: data as Team };
}

/**
 * Renames a team.
 */
export async function updateTeam(
  teamId: string,
  payload: TeamUpdate
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const name = payload.name.trim();
  if (!name) return { success: false, error: 'Nama tim tidak boleh kosong.' };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('teams')
    .update({ name })
    .eq('id', teamId);

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/admin/members');
  return { success: true };
}

/**
 * Deletes a team.
 * Members in this team will have their team_id set to NULL (via ON DELETE SET NULL FK).
 */
export async function deleteTeam(
  teamId: string
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('teams')
    .delete()
    .eq('id', teamId);

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/admin/members');
  return { success: true };
}

/**
 * Assigns (or unassigns) a member to a team.
 * Pass null for teamId to remove the member from their current team.
 */
export async function assignMemberToTeam(
  memberId: string,
  teamId: string | null
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();

  // Upsert the members row — ensures the row exists even if member hasn't been activated yet
  const { error } = await supabase.from('members').upsert(
    {
      id: memberId,
      team_id: teamId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/admin/members');
  return { success: true };
}

/**
 * Updates a profile's role in profiles table ('member' | 'team_leader' | 'admin').
 */
export async function updateUserRole(
  userId: string,
  newRole: UserRole
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const adminClient = createSupabaseAdminClient();
  const { error } = await adminClient
    .from('profiles')
    .update({ role: newRole })
    .eq('id', userId);

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/admin/members');
  return { success: true };
}

/**
 * Assigns (or unassigns) a team leader to a team (sets teams.leader_id).
 */
export async function assignTeamLeader(
  teamId: string,
  leaderId: string | null
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized: Hanya admin yang dapat menugaskan ketua tim.' };

  const adminClient = createSupabaseAdminClient();

  try {
    // 1. If assigning a new leader, clear this leader from any existing team they lead (UNIQUE constraint)
    if (leaderId) {
      const { error: clearErr } = await adminClient
        .from('teams')
        .update({ leader_id: null })
        .eq('leader_id', leaderId);

      if (clearErr) {
        console.error('Error clearing previous leader team:', clearErr.message);
      }
    }

    // 2. Update the target team's leader_id
    const { error: updateErr } = await adminClient
      .from('teams')
      .update({ leader_id: leaderId })
      .eq('id', teamId);

    if (updateErr) {
      console.error('Error updating team leader_id:', updateErr.message);
      return {
        success: false,
        error: `Gagal menyimpan ketua tim: ${updateErr.message}. Pastikan script migrasi migration-fase4f-team-leader.sql sudah dijalankan di Supabase.`,
      };
    }

    // 3. If assigned, ensure the user's role in profiles is updated to 'team_leader'
    if (leaderId) {
      const { error: roleErr } = await adminClient
        .from('profiles')
        .update({ role: 'team_leader' })
        .eq('id', leaderId)
        .neq('role', 'admin'); // don't downgrade admin

      if (roleErr) {
        console.error('Error updating profile role to team_leader:', roleErr.message);
      }
    }

    revalidatePath('/ukm/admin/members');
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Terjadi kesalahan server.';
    console.error('assignTeamLeader exception:', message);
    return { success: false, error: message };
  }
}
