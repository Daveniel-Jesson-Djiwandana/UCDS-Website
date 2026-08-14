'use server';

import { revalidatePath } from 'next/cache';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { computeFullRolling, pickRepresentative, BP_ROLES } from '@/lib/rolling-algorithm';
import { verifyAdmin } from '@/app/ukm/admin/members/actions';
import type {
  WeeklySession,
  SessionType,
  BPRole,
  TeamRollingPreview,
  TeamAssignmentSlot,
  SessionWithAssignments,
  AttendanceStatus,
  AttendanceSummary,
  AttendanceMemberRow,
  SessionRepresentative,
  TeamMemberInfo,
  UserRole,
} from '@/lib/types';

// ─── Session CRUD ────────────────────────────────────────────────────────────

/**
 * Creates a new weekly_session with status 'draft'.
 */
export async function createSession(
  sessionDate: string,
  sessionType: SessionType,
  motionMateri: string
) {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('weekly_sessions')
    .insert({
      session_date: sessionDate,
      session_type: sessionType,
      motion_materi: motionMateri || null,
      status: 'draft',
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };
  revalidatePath('/ukm/admin/sessions');
  return { success: true, session: data as WeeklySession };
}

/**
 * Fetches all sessions ordered by date descending, with team assignments,
 * representatives, and attendance summaries.
 */
export async function getSessions(): Promise<SessionWithAssignments[]> {
  const admin = await verifyAdmin();
  if (!admin) return [];

  const supabase = await createSupabaseServerClient();

  const { data: sessions } = await supabase
    .from('weekly_sessions')
    .select('*')
    .order('session_date', { ascending: false });

  if (!sessions || sessions.length === 0) return [];

  const sessionIds = sessions.map((s: WeeklySession) => s.id);

  // Fetch team assignments
  const { data: assignments } = await supabase
    .from('role_assignments')
    .select('id, session_id, team_id, role, created_at')
    .in('session_id', sessionIds);

  // Fetch team names
  const teamNameMap = new Map<string, string>();
  if (assignments && assignments.length > 0) {
    const teamIds = Array.from(new Set(assignments.map((a) => a.team_id)));
    const { data: teams } = await supabase
      .from('teams')
      .select('id, name')
      .in('id', teamIds);
    if (teams) {
      teams.forEach((t) => teamNameMap.set(t.id, t.name));
    }
  }

  // Fetch representatives
  const { data: reps } = await supabase
    .from('session_representatives')
    .select('id, session_id, role, member_id, created_at')
    .in('session_id', sessionIds);

  // Fetch attendance records for all sessions
  const { data: attendanceRows } = await supabase
    .from('session_attendance')
    .select('session_id, status')
    .in('session_id', sessionIds);

  // Fetch total active member count once
  const { data: activeMembers } = await supabase
    .from('members')
    .select('id')
    .eq('is_active', true);
  const totalActive = activeMembers?.length ?? 0;

  // Build attendance summary map
  const presentCountMap = new Map<string, number>();
  if (attendanceRows) {
    for (const row of attendanceRows) {
      if (row.status === 'present') {
        presentCountMap.set(row.session_id, (presentCountMap.get(row.session_id) ?? 0) + 1);
      }
    }
  }

  // Build assignment map
  const assignMap = new Map<string, typeof assignments>();
  if (assignments) {
    for (const a of assignments) {
      if (!assignMap.has(a.session_id)) assignMap.set(a.session_id, []);
      assignMap.get(a.session_id)!.push(a);
    }
  }

  // Build representative map
  const repMap = new Map<string, typeof reps>();
  if (reps) {
    for (const r of reps) {
      if (!repMap.has(r.session_id)) repMap.set(r.session_id, []);
      repMap.get(r.session_id)!.push(r);
    }
  }

  return sessions.map((s: WeeklySession) => ({
    ...s,
    teamAssignments: (assignMap.get(s.id) ?? []).map((a) => ({
      id: a.id,
      session_id: a.session_id,
      team_id: a.team_id,
      role: a.role as BPRole,
      created_at: a.created_at,
      team_name: teamNameMap.get(a.team_id) ?? 'Tim Tidak Dikenal',
    })),
    representatives: (repMap.get(s.id) ?? []).map((r) => ({
      id: r.id,
      session_id: r.session_id,
      role: r.role as BPRole,
      member_id: r.member_id,
      created_at: r.created_at,
    })) as SessionRepresentative[],
    attendanceSummary: {
      presentCount: presentCountMap.get(s.id) ?? 0,
      totalActive,
    },
  }));
}

// ─── Attendance Management (Fase 4d) ─────────────────────────────────────────

/**
 * Fetches all active members with their attendance status for a given session.
 */
export async function getAttendanceForSession(sessionId: string): Promise<{
  success: boolean;
  data?: AttendanceSummary;
  error?: string;
}> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  // 1. All active members
  const { data: activeMembers, error: membersError } = await supabase
    .from('members')
    .select('id, is_active, team_id')
    .eq('is_active', true);

  if (membersError) return { success: false, error: membersError.message };
  if (!activeMembers || activeMembers.length === 0) {
    return { success: true, data: { totalActive: 0, presentCount: 0, members: [] } };
  }

  const memberIds = activeMembers.map((m) => m.id);

  // 2. Fetch profiles via admin client (bypass RLS)
  const { data: profiles } = await adminClient
    .from('profiles')
    .select('id, full_name, email')
    .in('id', memberIds)
    .order('full_name', { ascending: true });

  const profileMap = new Map<string, { full_name: string; email: string }>();
  if (profiles) {
    profiles.forEach((p) => profileMap.set(p.id, { full_name: p.full_name, email: p.email }));
  }

  // 3. Existing attendance records for this session
  const { data: existingAttendance } = await supabase
    .from('session_attendance')
    .select('member_id, status')
    .eq('session_id', sessionId);

  const attendanceMap = new Map<string, AttendanceStatus>();
  if (existingAttendance) {
    for (const a of existingAttendance) {
      attendanceMap.set(a.member_id, a.status as AttendanceStatus);
    }
  }

  // 4. Merge: each active member gets their status (default 'pending')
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

  return {
    success: true,
    data: {
      totalActive: activeMembers.length,
      presentCount,
      members,
    },
  };
}

/**
 * Set attendance status for a specific member in a session.
 * Authorized for Admins (any member) and Team Leaders (members in their led team).
 */
export async function upsertAttendance(
  sessionId: string,
  memberId: string,
  status: AttendanceStatus
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized: Harap login terlebih dahulu.' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile) return { success: false, error: 'Unauthorized: Profil pengguna tidak ditemukan.' };

  // Admin has full access to update any member's attendance
  if (profile.role === 'admin') {
    const { error } = await supabase
      .from('session_attendance')
      .upsert(
        {
          session_id: sessionId,
          member_id: memberId,
          status,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'session_id,member_id' }
      );

    if (error) return { success: false, error: error.message };
    revalidatePath('/ukm/admin/sessions');
    revalidatePath('/ukm/leader/attendance');
    return { success: true };
  }

  // Team Leader has access to update members belonging to their led team
  if (profile.role === 'team_leader') {
    const { data: team } = await supabase
      .from('teams')
      .select('id')
      .eq('leader_id', user.id)
      .maybeSingle();

    if (!team) {
      return { success: false, error: 'Unauthorized: Anda belum ditugaskan sebagai ketua tim.' };
    }

    const { data: member } = await supabase
      .from('members')
      .select('id')
      .eq('id', memberId)
      .eq('team_id', team.id)
      .maybeSingle();

    if (!member) {
      return { success: false, error: 'Unauthorized: Anggota ini bukan bagian dari tim Anda.' };
    }

    const { error } = await supabase
      .from('session_attendance')
      .upsert(
        {
          session_id: sessionId,
          member_id: memberId,
          status,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'session_id,member_id' }
      );

    if (error) return { success: false, error: error.message };
    revalidatePath('/ukm/admin/sessions');
    revalidatePath('/ukm/leader/attendance');
    return { success: true };
  }

  return { success: false, error: 'Unauthorized: Akses ditolak.' };
}

// ─── Rolling Algorithm ────────────────────────────────────────────────────────

/**
 * Runs the 2-layer team-based rolling algorithm for a given session.
 *
 * Layer 1: Assigns roles to teams (teams present = team has ≥1 present member).
 * Layer 2 (sparring only): Picks one representative per role from present members
 *   of teams assigned to that role.
 */
export async function generateRolling(sessionId: string): Promise<{
  success: boolean;
  preview?: TeamRollingPreview;
  error?: string;
}> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  // 0. Get session info (need session_type)
  const { data: session, error: sessionError } = await supabase
    .from('weekly_sessions')
    .select('id, session_type')
    .eq('id', sessionId)
    .single();

  if (sessionError || !session) {
    return { success: false, error: 'Sesi tidak ditemukan.' };
  }
  const isSparring = session.session_type === 'sparring';

  // 1. Fetch PRESENT members for this session
  const { data: presentAttendance, error: attError } = await supabase
    .from('session_attendance')
    .select('member_id')
    .eq('session_id', sessionId)
    .eq('status', 'present');

  if (attError) return { success: false, error: attError.message };

  if (!presentAttendance || presentAttendance.length === 0) {
    return {
      success: false,
      error: 'Belum ada anggota yang ditandai hadir untuk sesi ini. Tandai kehadiran di tab "Kehadiran" sebelum generate rolling.',
    };
  }

  const presentMemberIds = new Set(presentAttendance.map((a) => a.member_id));

  // 2. Fetch members with their team_id to group by team
  const { data: membersData, error: membersError } = await supabase
    .from('members')
    .select('id, team_id, is_active')
    .eq('is_active', true)
    .in('id', Array.from(presentMemberIds));

  if (membersError) return { success: false, error: membersError.message };

  // Collect team_ids of present members (ignore members without a team)
  const presentByTeam = new Map<string, string[]>(); // team_id → [member_id, ...]
  if (membersData) {
    for (const m of membersData) {
      if (m.team_id) {
        if (!presentByTeam.has(m.team_id)) presentByTeam.set(m.team_id, []);
        presentByTeam.get(m.team_id)!.push(m.id);
      }
    }
  }

  if (presentByTeam.size === 0) {
    return {
      success: false,
      error: 'Tidak ada anggota hadir yang terdaftar dalam tim. Pastikan anggota sudah di-assign ke tim di halaman Kelola Anggota.',
    };
  }

  // 3. Fetch team info for active teams present in this session
  const activeTeamIds = Array.from(presentByTeam.keys());
  const { data: teamsData } = await supabase
    .from('teams')
    .select('id, name')
    .in('id', activeTeamIds);

  if (!teamsData || teamsData.length === 0) {
    return { success: false, error: 'Data tim tidak ditemukan.' };
  }

  const activeTeams = teamsData.map((t) => ({ id: t.id, name: t.name }));

  // 4. Fetch profiles for all present members (for names & roles)
  const allPresentMemberIds = Array.from(presentMemberIds);
  const { data: profilesData } = await adminClient
    .from('profiles')
    .select('id, full_name, role')
    .in('id', allPresentMemberIds);

  const profileMap = new Map<string, { full_name: string; role: UserRole }>();
  if (profilesData) {
    profilesData.forEach((p) => profileMap.set(p.id, { full_name: p.full_name, role: p.role as UserRole }));
  }

  // Build teamMembers map: team_id → TeamMemberInfo[]
  const teamMembers = new Map<string, TeamMemberInfo[]>();
  for (const [teamId, memberIds] of presentByTeam) {
    teamMembers.set(
      teamId,
      memberIds.map((id) => ({
        member_id: id,
        full_name: profileMap.get(id)?.full_name ?? 'Unknown',
        role: profileMap.get(id)?.role ?? 'member',
      }))
    );
  }

  // 5. Build TEAM role history (from published role_assignments)
  const { data: allTeamAssignments } = await supabase
    .from('role_assignments')
    .select('team_id, role, weekly_sessions!inner(status)')
    .eq('weekly_sessions.status', 'published');

  const teamRoleHistory = new Map<string, Record<BPRole, number>>();
  for (const team of activeTeams) {
    teamRoleHistory.set(team.id, { OG: 0, OO: 0, CG: 0, CO: 0 });
  }
  if (allTeamAssignments) {
    for (const a of allTeamAssignments) {
      const counts = teamRoleHistory.get(a.team_id);
      if (counts) counts[a.role as BPRole] = (counts[a.role as BPRole] ?? 0) + 1;
    }
  }

  // 6. Find previous PUBLISHED session for diversity check
  const { data: lastSession } = await supabase
    .from('weekly_sessions')
    .select('id')
    .eq('status', 'published')
    .neq('id', sessionId)
    .order('session_date', { ascending: false })
    .limit(1)
    .maybeSingle();

  const lastSessionTeamRoles = new Map<string, BPRole>();
  if (lastSession) {
    const { data: lastAssignments } = await supabase
      .from('role_assignments')
      .select('team_id, role')
      .eq('session_id', lastSession.id);

    if (lastAssignments) {
      for (const a of lastAssignments) {
        lastSessionTeamRoles.set(a.team_id, a.role as BPRole);
      }
    }
  }

  // 7. (Sparring only) Build MEMBER representative history
  const memberRepHistory = new Map<string, number>();
  const lastSessionReps = new Set<string>();

  if (isSparring) {
    // Career rep count per member (all-time from session_representatives)
    const { data: allReps } = await supabase
      .from('session_representatives')
      .select('member_id');

    if (allReps) {
      for (const r of allReps) {
        memberRepHistory.set(r.member_id, (memberRepHistory.get(r.member_id) ?? 0) + 1);
      }
    }

    // Find the immediately preceding SPARRING session for recency penalty
    const { data: lastSparringSession } = await supabase
      .from('weekly_sessions')
      .select('id')
      .eq('status', 'published')
      .eq('session_type', 'sparring')
      .neq('id', sessionId)
      .order('session_date', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (lastSparringSession) {
      const { data: lastReps } = await supabase
        .from('session_representatives')
        .select('member_id')
        .eq('session_id', lastSparringSession.id);

      if (lastReps) {
        for (const r of lastReps) {
          lastSessionReps.add(r.member_id);
        }
      }
    }
  }

  // 8. Run full rolling algorithm
  const preview = computeFullRolling({
    activeTeams,
    teamMembers,
    teamRoleHistory,
    lastSessionTeamRoles,
    memberRepHistory,
    lastSessionReps,
    isSparring,
  });

  // 9. Delete old draft assignments and representatives for this session
  await Promise.all([
    supabase.from('role_assignments').delete().eq('session_id', sessionId),
    supabase.from('session_representatives').delete().eq('session_id', sessionId),
  ]);

  // 10. Insert new team assignments
  const assignmentRows: { session_id: string; team_id: string; role: string }[] = [];
  for (const role of BP_ROLES) {
    for (const slot of preview[role]) {
      assignmentRows.push({
        session_id: sessionId,
        team_id: slot.team_id,
        role: slot.role,
      });
    }
  }

  const { data: insertedAssignments, error: insertError } = await supabase
    .from('role_assignments')
    .insert(assignmentRows)
    .select('id, team_id, role');

  if (insertError) return { success: false, error: insertError.message };

  // Map assignment_ids back into preview
  if (insertedAssignments) {
    const idMap = new Map<string, string>(); // team_id+role → assignment_id
    for (const row of insertedAssignments) {
      idMap.set(`${row.team_id}:${row.role}`, row.id);
    }
    for (const role of BP_ROLES) {
      for (const slot of preview[role]) {
        slot.assignment_id = idMap.get(`${slot.team_id}:${slot.role}`) ?? null;
      }
    }
  }

  // 11. (Sparring only) Insert representative records
  if (isSparring) {
    const repRows: { session_id: string; role: string; member_id: string }[] = [];
    for (const role of BP_ROLES) {
      // Find the representative across all slots for this role
      let rep: { member_id: string } | null = null;
      for (const slot of preview[role]) {
        if (slot.representative) {
          rep = { member_id: slot.representative.member_id };
          break;
        }
      }
      if (rep) {
        repRows.push({
          session_id: sessionId,
          role,
          member_id: rep.member_id,
        });
      }
    }

    if (repRows.length > 0) {
      await supabase
        .from('session_representatives')
        .insert(repRows);
    }
  }

  revalidatePath('/ukm/admin/sessions');
  return { success: true, preview };
}

/**
 * Overrides the role of a team assignment (moves team to a different role).
 */
export async function overrideTeamAssignment(
  assignmentId: string,
  newRole: BPRole
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('role_assignments')
    .update({ role: newRole })
    .eq('id', assignmentId);

  if (error) return { success: false, error: error.message };
  revalidatePath('/ukm/admin/sessions');
  return { success: true };
}

/**
 * Removes a team assignment from a session.
 */
export async function removeTeamAssignment(
  assignmentId: string
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('role_assignments')
    .delete()
    .eq('id', assignmentId);

  if (error) return { success: false, error: error.message };
  revalidatePath('/ukm/admin/sessions');
  return { success: true };
}

/**
 * Publishes a session (locks rolling, sets status = 'published').
 */
export async function publishSession(sessionId: string) {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('weekly_sessions')
    .update({ status: 'published', updated_at: new Date().toISOString() })
    .eq('id', sessionId);

  if (error) return { success: false, error: error.message };
  revalidatePath('/ukm/admin/sessions');
  revalidatePath('/ukm/dashboard');
  return { success: true };
}

/**
 * Sets the representative for a role in a sparring session.
 * Replaces any existing representative for that role.
 */
export async function setRepresentative(
  sessionId: string,
  role: BPRole,
  memberId: string
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('session_representatives')
    .upsert(
      { session_id: sessionId, role, member_id: memberId },
      { onConflict: 'session_id,role' }
    );

  if (error) return { success: false, error: error.message };
  revalidatePath('/ukm/admin/sessions');
  return { success: true };
}

/**
 * Clears the representative for a role in a sparring session.
 */
export async function clearRepresentative(
  sessionId: string,
  role: BPRole
): Promise<{ success: boolean; error?: string }> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from('session_representatives')
    .delete()
    .eq('session_id', sessionId)
    .eq('role', role);

  if (error) return { success: false, error: error.message };
  revalidatePath('/ukm/admin/sessions');
  return { success: true };
}

/**
 * Fetches current live preview (team assignments + representatives for a draft session) from DB.
 */
export async function getSessionPreview(sessionId: string): Promise<{
  success: boolean;
  preview?: TeamRollingPreview;
  error?: string;
}> {
  const admin = await verifyAdmin();
  if (!admin) return { success: false, error: 'Unauthorized' };

  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  // Fetch team assignments
  const { data: assignments, error: assignError } = await supabase
    .from('role_assignments')
    .select('id, team_id, role')
    .eq('session_id', sessionId);

  if (assignError) return { success: false, error: assignError.message };

  // Fetch session type
  const { data: sessionData } = await supabase
    .from('weekly_sessions')
    .select('session_type')
    .eq('id', sessionId)
    .maybeSingle();

  const isSparring = sessionData?.session_type === 'sparring';

  // Fetch team names + members
  const teamNameMap = new Map<string, string>();
  const teamMembersMap = new Map<string, TeamMemberInfo[]>();

  if (assignments && assignments.length > 0) {
    const teamIds = Array.from(new Set(assignments.map((a) => a.team_id)));

    // Team names
    const { data: teams } = await supabase
      .from('teams')
      .select('id, name')
      .in('id', teamIds);
    if (teams) {
      teams.forEach((t) => teamNameMap.set(t.id, t.name));
    }

    // Present members in each team (for this session)
    const { data: presentAttendance } = await supabase
      .from('session_attendance')
      .select('member_id')
      .eq('session_id', sessionId)
      .eq('status', 'present');

    const presentIds = new Set((presentAttendance ?? []).map((a) => a.member_id));

    const { data: membersInTeams } = await supabase
      .from('members')
      .select('id, team_id')
      .in('team_id', teamIds)
      .eq('is_active', true);

    const memberIdsForTeams = (membersInTeams ?? [])
      .filter((m) => presentIds.has(m.id))
      .map((m) => m.id);

    if (memberIdsForTeams.length > 0) {
      const { data: profiles } = await adminClient
        .from('profiles')
        .select('id, full_name')
        .in('id', memberIdsForTeams);

      const profileMap = new Map<string, string>();
      if (profiles) {
        profiles.forEach((p) => profileMap.set(p.id, p.full_name));
      }

      for (const m of membersInTeams ?? []) {
        if (!presentIds.has(m.id)) continue;
        if (!teamMembersMap.has(m.team_id)) teamMembersMap.set(m.team_id, []);
        teamMembersMap.get(m.team_id)!.push({
          member_id: m.id,
          full_name: profileMap.get(m.id) ?? 'Unknown',
        });
      }
    }
  }

  // Fetch existing representatives for this session
  const repByRole = new Map<BPRole, string>(); // role → member_id
  const repNameByMemberId = new Map<string, string>();

  if (isSparring) {
    const { data: reps } = await supabase
      .from('session_representatives')
      .select('role, member_id')
      .eq('session_id', sessionId);

    if (reps) {
      for (const r of reps) {
        repByRole.set(r.role as BPRole, r.member_id);
      }

      // Fetch names for representatives
      const repMemberIds = reps.map((r) => r.member_id);
      if (repMemberIds.length > 0) {
        const { data: repProfiles } = await adminClient
          .from('profiles')
          .select('id, full_name')
          .in('id', repMemberIds);
        if (repProfiles) {
          repProfiles.forEach((p) => repNameByMemberId.set(p.id, p.full_name));
        }
      }
    }
  }

  // Build preview
  const preview: TeamRollingPreview = { OG: [], OO: [], CG: [], CO: [] };

  if (assignments) {
    for (const a of assignments) {
      const role = a.role as BPRole;
      const teamId = a.team_id;
      const repMemberId = repByRole.get(role) ?? null;
      const teamMembersList = teamMembersMap.get(teamId) ?? [];

      // Representative belongs to this team if they are in this team's member list
      const isRepInThisTeam = repMemberId
        ? teamMembersList.some((m) => m.member_id === repMemberId)
        : false;

      const slot: TeamAssignmentSlot = {
        assignment_id: a.id,
        team_id: teamId,
        team_name: teamNameMap.get(teamId) ?? 'Tim Tidak Dikenal',
        role,
        members: teamMembersList,
        representative:
          isSparring && repMemberId && isRepInThisTeam
            ? { member_id: repMemberId, full_name: repNameByMemberId.get(repMemberId) ?? 'Unknown' }
            : null,
      };
      preview[role].push(slot);
    }

    // Sort each role's slots alphabetically by team name
    for (const role of BP_ROLES) {
      preview[role].sort((a, b) => a.team_name.localeCompare(b.team_name));
    }
  }

  return { success: true, preview };
}

/**
 * Re-runs the pickRepresentative algorithm for a specific role in a sparring session.
 * Uses the exact same fair selection logic: candidates = present members in assigned teams for that role,
 * weighted by career representative count, with heavy penalty for the immediately preceding sparring session's representative.
 */
export async function rerandomizeRepresentative(
  sessionId: string,
  role: BPRole
): Promise<{ success: boolean; chosen?: { id: string; full_name: string }; error?: string }> {
  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Unauthorized: Harap login terlebih dahulu.' };

  const { data: userProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!userProfile || (userProfile.role !== 'admin' && userProfile.role !== 'team_leader')) {
    return { success: false, error: 'Unauthorized: Akses ditolak.' };
  }

  // If team_leader, verify they are leader of a team assigned to this role in this session
  if (userProfile.role === 'team_leader') {
    const { data: team } = await supabase
      .from('teams')
      .select('id, name')
      .eq('leader_id', user.id)
      .maybeSingle();

    if (!team) return { success: false, error: 'Unauthorized: Anda belum memimpin tim mana pun.' };

    const { data: assignment } = await supabase
      .from('role_assignments')
      .select('role')
      .eq('session_id', sessionId)
      .eq('team_id', team.id)
      .maybeSingle();

    if (!assignment || assignment.role !== role) {
      return {
        success: false,
        error: `Unauthorized: Tim Anda (${team.name}) mendapatkan role ${assignment?.role ?? 'lain'}. Anda tidak berhak mengacak role ${role}.`,
      };
    }
  }

  // 1. Fetch teams assigned to this role in this session
  const { data: assignments, error: assignError } = await supabase
    .from('role_assignments')
    .select('team_id')
    .eq('session_id', sessionId)
    .eq('role', role);

  if (assignError || !assignments || assignments.length === 0) {
    return { success: false, error: 'Tidak ada tim yang di-assign ke role ini.' };
  }

  const teamIds = assignments.map((a) => a.team_id);

  // 2. Fetch present members in these teams for this session
  const { data: presentAttendance } = await supabase
    .from('session_attendance')
    .select('member_id')
    .eq('session_id', sessionId)
    .eq('status', 'present');

  if (!presentAttendance || presentAttendance.length === 0) {
    return { success: false, error: 'Belum ada anggota yang ditandai hadir.' };
  }

  const presentIds = new Set(presentAttendance.map((a) => a.member_id));

  const { data: membersInTeams } = await supabase
    .from('members')
    .select('id')
    .in('team_id', teamIds)
    .eq('is_active', true);

  const candidateIds = (membersInTeams ?? [])
    .filter((m) => presentIds.has(m.id))
    .map((m) => m.id);

  if (candidateIds.length === 0) {
    return { success: false, error: 'Tidak ada anggota hadir di tim yang mendapat role ini.' };
  }

  // Fetch profiles for candidates (including role to exclude team_leaders from automatic picks)
  const { data: candidateProfiles } = await adminClient
    .from('profiles')
    .select('id, full_name, role')
    .in('id', candidateIds);

  if (!candidateProfiles || candidateProfiles.length === 0) {
    return { success: false, error: 'Data profil anggota tidak ditemukan.' };
  }

  const candidates = candidateProfiles.map((p) => ({
    id: p.id,
    full_name: p.full_name,
    role: p.role,
  }));

  // 3. Build career rep history (all-time)
  const { data: allReps } = await supabase
    .from('session_representatives')
    .select('member_id');

  const repHistory = new Map<string, number>();
  if (allReps) {
    for (const r of allReps) {
      repHistory.set(r.member_id, (repHistory.get(r.member_id) ?? 0) + 1);
    }
  }

  // 4. Build last session reps (for recency penalty)
  const { data: lastSparringSession } = await supabase
    .from('weekly_sessions')
    .select('id')
    .eq('status', 'published')
    .eq('session_type', 'sparring')
    .neq('id', sessionId)
    .order('session_date', { ascending: false })
    .limit(1)
    .maybeSingle();

  const lastSessionReps = new Set<string>();
  if (lastSparringSession) {
    const { data: lastReps } = await supabase
      .from('session_representatives')
      .select('member_id')
      .eq('session_id', lastSparringSession.id);

    if (lastReps) {
      for (const r of lastReps) {
        lastSessionReps.add(r.member_id);
      }
    }
  }

  // 5. Execute fair pickRepresentative algorithm
  const chosen = pickRepresentative({ candidates, repHistory, lastSessionReps });
  if (!chosen) {
    return { success: false, error: 'Gagal memilih perwakilan.' };
  }

  // 6. Save new representative to session_representatives via adminClient (bypasses RLS after server-side validation)
  const { error: saveError } = await adminClient
    .from('session_representatives')
    .upsert(
      { session_id: sessionId, role, member_id: chosen.id },
      { onConflict: 'session_id,role' }
    );

  if (saveError) return { success: false, error: saveError.message };

  revalidatePath('/ukm/admin/sessions');
  return { success: true, chosen };
}

