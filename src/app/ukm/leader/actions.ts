'use server';

import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { getCurrentProfile } from '@/app/ukm/actions';
import type {
  Profile,
  TeamLeaderAttendanceData,
  AttendanceStatus,
  AttendanceMemberRow,
  WeeklySession,
  Team,
  BPRole,
} from '@/lib/types';
import { rerandomizeRepresentative } from '@/app/ukm/admin/sessions/actions';

/**
 * Checks if the current session user has team_leader role in profiles table.
 */
export async function verifyTeamLeader(): Promise<Profile | null> {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== 'team_leader') {
    return null;
  }
  return profile;
}

/**
 * Fetches attendance data for the team led by the current Team Leader.
 * Returns the upcoming draft session and all active team members with their attendance statuses.
 */
export async function getTeamLeaderAttendanceData(): Promise<TeamLeaderAttendanceData | null> {
  const profile = await verifyTeamLeader();
  if (!profile) return null;

  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  // 1. Fetch team led by this leader
  const { data: teamData, error: teamError } = await supabase
    .from('teams')
    .select('*')
    .eq('leader_id', profile.id)
    .maybeSingle();

  if (teamError || !teamData) {
    return {
      profile,
      team: { id: '', name: 'Belum Ditugaskan', leader_id: null, created_at: '' },
      session: null,
      members: [],
      presentCount: 0,
      totalMembers: 0,
    };
  }

  const team = teamData as Team;

  // 2. Fetch upcoming draft session needing attendance (must be today or in the future)
  const todayStr = new Date().toISOString().split('T')[0];
  const { data: draftSession } = await supabase
    .from('weekly_sessions')
    .select('*')
    .eq('status', 'draft')
    .gte('session_date', todayStr)
    .order('session_date', { ascending: true })
    .limit(1)
    .maybeSingle();

  const session = (draftSession as WeeklySession) ?? null;

  // 3. Fetch active members belonging to this team
  const { data: teamMembers } = await supabase
    .from('members')
    .select('id, is_active')
    .eq('team_id', team.id)
    .eq('is_active', true);

  if (!teamMembers || teamMembers.length === 0) {
    return {
      profile,
      team,
      session,
      members: [],
      presentCount: 0,
      totalMembers: 0,
    };
  }

  const memberIds = teamMembers.map((m) => m.id);

  // 4. Fetch member profiles (admin client to bypass profiles RLS safely)
  const { data: profiles } = await adminClient
    .from('profiles')
    .select('id, full_name, email')
    .in('id', memberIds)
    .order('full_name', { ascending: true });

  const profileMap = new Map<string, { full_name: string; email: string }>();
  if (profiles) {
    profiles.forEach((p) => profileMap.set(p.id, { full_name: p.full_name, email: p.email }));
  }

  // 5. Fetch existing attendance records if session exists
  const attendanceMap = new Map<string, AttendanceStatus>();
  if (session) {
    const { data: existingAttendance } = await supabase
      .from('session_attendance')
      .select('member_id, status')
      .eq('session_id', session.id)
      .in('member_id', memberIds);

    if (existingAttendance) {
      for (const a of existingAttendance) {
        attendanceMap.set(a.member_id, a.status as AttendanceStatus);
      }
    }
  }

  // 6. Merge members with their attendance status (default 'pending')
  const members: AttendanceMemberRow[] = memberIds.map((id) => {
    const p = profileMap.get(id);
    return {
      member_id: id,
      full_name: p?.full_name ?? 'Unknown',
      email: p?.email ?? '',
      status: attendanceMap.get(id) ?? 'pending',
    };
  });

  // Sort: present first, then pending, then absent
  const ORDER: Record<AttendanceStatus, number> = { present: 0, pending: 1, absent: 2 };
  members.sort((a, b) => {
    const diff = ORDER[a.status] - ORDER[b.status];
    if (diff !== 0) return diff;
    return a.full_name.localeCompare(b.full_name);
  });

  const presentCount = members.filter((m) => m.status === 'present').length;

  // 6. Fetch team's assigned role & representative for this session if available
  let teamRoleInfo: {
    role: BPRole;
    representative: { member_id: string; full_name: string } | null;
  } | null = null;

  if (session) {
    const { data: roleAss } = await supabase
      .from('role_assignments')
      .select('role')
      .eq('session_id', session.id)
      .eq('team_id', team.id)
      .maybeSingle();

    if (roleAss) {
      const teamRole = roleAss.role as BPRole;
      let repInfo: { member_id: string; full_name: string } | null = null;

      const { data: rep } = await supabase
        .from('session_representatives')
        .select('member_id')
        .eq('session_id', session.id)
        .eq('role', teamRole)
        .maybeSingle();

      if (rep) {
        const { data: repProf } = await adminClient
          .from('profiles')
          .select('full_name')
          .eq('id', rep.member_id)
          .single();

        if (repProf) {
          repInfo = { member_id: rep.member_id, full_name: repProf.full_name };
        }
      }

      teamRoleInfo = {
        role: teamRole,
        representative: repInfo,
      };
    }
  }

  return {
    profile,
    team,
    session,
    members,
    presentCount,
    totalMembers: members.length,
    teamRoleInfo,
  };
}

/**
 * Team Leader: Batch update all team members' attendance to a given status (e.g. 'present').
 */
export async function bulkUpsertTeamAttendance(
  sessionId: string,
  targetStatus: AttendanceStatus
): Promise<{ success: boolean; error?: string }> {
  const profile = await verifyTeamLeader();
  if (!profile) return { success: false, error: 'Unauthorized: Akses khusus Team Leader.' };

  const supabase = await createSupabaseServerClient();

  // Fetch team led by this leader
  const { data: teamData } = await supabase
    .from('teams')
    .select('id')
    .eq('leader_id', profile.id)
    .maybeSingle();

  if (!teamData) return { success: false, error: 'Tim tidak ditemukan.' };

  // Fetch active members of this team
  const { data: teamMembers } = await supabase
    .from('members')
    .select('id')
    .eq('team_id', teamData.id)
    .eq('is_active', true);

  if (!teamMembers || teamMembers.length === 0) {
    return { success: false, error: 'Tidak ada anggota aktif dalam tim ini.' };
  }

  const rows = teamMembers.map((m) => ({
    session_id: sessionId,
    member_id: m.id,
    status: targetStatus,
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from('session_attendance')
    .upsert(rows, { onConflict: 'session_id,member_id' });

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/leader/attendance');
  revalidatePath('/ukm/admin/sessions');
  return { success: true };
}

/**
 * Team Leader: Re-randomize representative for their team's assigned role in a sparring draft session.
 * STRICT VALIDATION: Team leader can ONLY randomize representative for the role their team is assigned to.
 * Candidate pool = present members across ALL teams assigned to that role.
 */
export async function rerandomizeTeamLeaderRepresentative(
  sessionId: string,
  targetRole: BPRole
): Promise<{ success: boolean; chosen?: { id: string; full_name: string }; error?: string }> {
  // 1. Authenticate Team Leader
  const profile = await verifyTeamLeader();
  if (!profile) return { success: false, error: 'Unauthorized: Akses khusus Team Leader.' };

  const supabase = await createSupabaseServerClient();

  // 2. Fetch team led by this leader
  const { data: team } = await supabase
    .from('teams')
    .select('id, name')
    .eq('leader_id', profile.id)
    .maybeSingle();

  if (!team) return { success: false, error: 'Unauthorized: Anda belum ditugaskan memimpin tim mana pun.' };

  // 3. Fetch session and validate status is 'draft' and session_type is 'sparring'
  const { data: session } = await supabase
    .from('weekly_sessions')
    .select('id, status, session_type')
    .eq('id', sessionId)
    .maybeSingle();

  if (!session) return { success: false, error: 'Sesi tidak ditemukan.' };
  if (session.status !== 'draft') {
    return { success: false, error: 'Sesi ini sudah dipublish dan tidak dapat diubah lagi.' };
  }
  if (session.session_type !== 'sparring') {
    return { success: false, error: 'Acak perwakilan hanya berlaku untuk sesi sparring.' };
  }

  // 4. STRICT SERVER-SIDE VALIDATION:
  // Check if team led by this leader is assigned to targetRole in this session
  const { data: teamRoleAssignment } = await supabase
    .from('role_assignments')
    .select('role')
    .eq('session_id', sessionId)
    .eq('team_id', team.id)
    .maybeSingle();

  if (!teamRoleAssignment) {
    return { success: false, error: 'Rolling role untuk tim Anda belum di-generate oleh Admin.' };
  }

  if (teamRoleAssignment.role !== targetRole) {
    return {
      success: false,
      error: `Unauthorized: Tim Anda (${team.name}) mendapatkan role ${teamRoleAssignment.role}. Anda tidak dapat mengacak role ${targetRole}.`,
    };
  }

  // 5. Validation passed! Trigger the fair pickRepresentative algorithm
  const res = await rerandomizeRepresentative(sessionId, targetRole);

  if (res.success) {
    revalidatePath('/ukm/leader/attendance');
    revalidatePath('/ukm/admin/sessions');
  }

  return res;
}
