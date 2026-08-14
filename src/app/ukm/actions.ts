'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type {
  Profile,
  AttendanceStatus,
  MemberDashboardData,
  ActiveSessionDashboardData,
  ActiveTeamRoleInfo,
  MemberHistoryAssignment,
  MemberWithProfile,
  Announcement,
  WeeklySession,
  TeamMemberInfo,
  BPRole,
  SessionType,
} from '@/lib/types';

// ─── Auth Actions ─────────────────────────────────────────────────────────

export async function registerMember(
  fullName: string,
  email: string,
  password: string
) {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function loginMember(email: string, password: string) {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/ukm/dashboard');
  return { success: true };
}

export async function logoutMember() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect('/ukm/login');
}

/**
 * Returns the current logged-in user's profile from the `profiles` table.
 * Returns null if not authenticated.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !data) {
    // Fallback in case profile table row is not created yet
    return {
      id: user.id,
      full_name: (user.user_metadata?.full_name as string) || user.email?.split('@')[0] || 'Member',
      email: user.email || '',
      role: 'member',
      created_at: user.created_at,
    };
  }

  return data as Profile;
}

/**
 * Generates the Supabase URL for initiating Google OAuth sign-in.
 * Returned URL should be used client-side via window.location.href.
 */
export async function getGoogleOAuthUrl() {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/auth/callback`,
    },
  });

  if (error || !data.url) {
    return { success: false, error: error?.message ?? 'Failed to get OAuth URL' };
  }

  return { success: true, url: data.url };
}

/**
 * Fetches dashboard data for member view.
 * Strictly enforces server-side validation: `viewAsMemberId` is ONLY applied if current user is an admin.
 */
export async function getMemberDashboardData(
  requestedViewAsId?: string
): Promise<MemberDashboardData | null> {
  const supabase = await createSupabaseServerClient();
  const profile = await getCurrentProfile();
  if (!profile) return null;

  // STRICT SERVER-SIDE VALIDATION FOR view_as
  // Only admin can view dashboard as another member
  let targetMemberId = profile.id;
  if (profile.role === 'admin' && requestedViewAsId) {
    targetMemberId = requestedViewAsId;
  }

  // Fetch target member profile (admin client needed to bypass profiles RLS)
  let targetMemberProfile: Profile = profile;
  if (targetMemberId !== profile.id) {
    const adminClient = createSupabaseAdminClient();
    const { data: targetProfile } = await adminClient
      .from('profiles')
      .select('*')
      .eq('id', targetMemberId)
      .maybeSingle();

    if (targetProfile) {
      targetMemberProfile = targetProfile as Profile;
    } else {
      // Fallback if target member ID not found
      targetMemberId = profile.id;
    }
  }

  // ── 1. Fetch the member's team_id ──────────────────────────────────────
  const { data: memberRow } = await supabase
    .from('members')
    .select('team_id, is_active')
    .eq('id', targetMemberId)
    .maybeSingle();

  const memberTeamId: string | null = memberRow?.team_id ?? null;

  // ── 2. Fetch latest published session ──────────────────────────────────
  const { data: activeSession } = await supabase
    .from('weekly_sessions')
    .select('*')
    .eq('status', 'published')
    .order('session_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  let activeSessionData: ActiveSessionDashboardData | null = null;

  if (activeSession && memberTeamId) {
    // 3. Find the role_assignment for this member's team in this session
    const { data: teamAssignment } = await supabase
      .from('role_assignments')
      .select('id, team_id, role')
      .eq('session_id', activeSession.id)
      .eq('team_id', memberTeamId)
      .maybeSingle();

    if (teamAssignment) {
      const assignedRole = teamAssignment.role as BPRole;

      // 4. Fetch team name
      const { data: teamData } = await supabase
        .from('teams')
        .select('id, name')
        .eq('id', memberTeamId)
        .maybeSingle();
      const teamName = teamData?.name ?? 'Tim Tidak Dikenal';

      // 5. Fetch all present members of this team for this session
      const { data: teamMembersRows } = await supabase
        .from('members')
        .select('id')
        .eq('team_id', memberTeamId)
        .eq('is_active', true);

      const teamMemberIds = (teamMembersRows ?? []).map((m) => m.id);

      const adminClient = createSupabaseAdminClient();
      let teamMembersList: TeamMemberInfo[] = [];
      if (teamMemberIds.length > 0) {
        const { data: teamProfiles } = await adminClient
          .from('profiles')
          .select('id, full_name')
          .in('id', teamMemberIds)
          .order('full_name', { ascending: true });

        if (teamProfiles) {
          teamMembersList = teamProfiles.map((p) => ({
            member_id: p.id,
            full_name: p.full_name,
          }));
        }
      }

      // 6. Fetch representative for this role in this session (if sparring)
      let representative: TeamMemberInfo | null = null;
      let isRepresentative = false;

      if (activeSession.session_type === 'sparring') {
        const { data: repRow } = await supabase
          .from('session_representatives')
          .select('member_id')
          .eq('session_id', activeSession.id)
          .eq('role', assignedRole)
          .maybeSingle();

        if (repRow) {
          const { data: repProfile } = await adminClient
            .from('profiles')
            .select('id, full_name')
            .eq('id', repRow.member_id)
            .maybeSingle();

          representative = repProfile
            ? { member_id: repProfile.id, full_name: repProfile.full_name }
            : null;

          isRepresentative = repRow.member_id === targetMemberId;
        }
      }

      // 7. Fetch other teams assigned to the same role (co-role teams)
      const { data: coRoleAssignments } = await supabase
        .from('role_assignments')
        .select('team_id, role')
        .eq('session_id', activeSession.id)
        .eq('role', assignedRole)
        .neq('team_id', memberTeamId);

      const coRoleTeams: ActiveTeamRoleInfo['coRoleTeams'] = [];
      if (coRoleAssignments && coRoleAssignments.length > 0) {
        for (const coAssign of coRoleAssignments) {
          const { data: coTeamData } = await supabase
            .from('teams')
            .select('id, name')
            .eq('id', coAssign.team_id)
            .maybeSingle();

          const { data: coMembersRows } = await supabase
            .from('members')
            .select('id')
            .eq('team_id', coAssign.team_id)
            .eq('is_active', true);

          const coMemberIds = (coMembersRows ?? []).map((m) => m.id);
          let coMembers: TeamMemberInfo[] = [];

          if (coMemberIds.length > 0) {
            const { data: coProfiles } = await adminClient
              .from('profiles')
              .select('id, full_name')
              .in('id', coMemberIds);
            if (coProfiles) {
              coMembers = coProfiles.map((p) => ({
                member_id: p.id,
                full_name: p.full_name,
              }));
            }
          }

          coRoleTeams.push({
            team_id: coAssign.team_id,
            team_name: coTeamData?.name ?? 'Tim Tidak Dikenal',
            members: coMembers,
          });
        }
      }

      const teamRoleInfo: ActiveTeamRoleInfo = {
        team_id: memberTeamId,
        team_name: teamName,
        role: assignedRole,
        team_members: teamMembersList,
        representative,
        is_representative: isRepresentative,
        coRoleTeams,
      };

      activeSessionData = {
        session: activeSession as WeeklySession,
        teamRoleInfo,
      };
    }
  }

  // ── 8. Build role history from session_representatives (for member) ───
  // History = sessions where this member's TEAM had a role (for role display in history)
  // We join via members.team_id + role_assignments for history
  const historyAssignments: MemberHistoryAssignment[] = [];

  if (memberTeamId) {
    // Fetch published sessions where this member's team was assigned a role
    const { data: rawTeamHistory } = await supabase
      .from('role_assignments')
      .select(`
        id,
        role,
        session:session_id (
          id,
          session_date,
          session_type,
          motion_materi,
          status
        )
      `)
      .eq('team_id', memberTeamId)
      .order('created_at', { ascending: false });

    // Fetch sessions where this member was representative
    const { data: repHistory } = await supabase
      .from('session_representatives')
      .select('session_id')
      .eq('member_id', targetMemberId);

    const repSessionIds = new Set((repHistory ?? []).map((r) => r.session_id));

    type HistoryRow = {
      id: string;
      role: BPRole;
      session: {
        id: string;
        session_date: string;
        session_type: SessionType;
        motion_materi: string | null;
        status: string;
      } | {
        id: string;
        session_date: string;
        session_type: SessionType;
        motion_materi: string | null;
        status: string;
      }[];
    };

    if (rawTeamHistory) {
      for (const h of rawTeamHistory as unknown as HistoryRow[]) {
        const sess = Array.isArray(h.session) ? h.session[0] : h.session;
        if (sess && sess.status === 'published') {
          // Exclude currently active session
          if (activeSession && sess.id === activeSession.id) continue;

          historyAssignments.push({
            id: h.id,
            session_date: sess.session_date,
            session_type: sess.session_type,
            motion_materi: sess.motion_materi,
            role: h.role,
            is_representative: repSessionIds.has(sess.id),
          });
        }
      }
    }
  }

  // ── 9. Fetch active announcements ─────────────────────────────────────
  let announcements: Announcement[] = [];
  try {
    const { data: annData, error: annErr } = await supabase
      .from('announcements')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (!annErr && annData) {
      announcements = annData as Announcement[];
    }
  } catch {
    announcements = [];
  }

  // ── 10. If current user is admin, fetch active members list for preview ─
  let allActiveMembers: MemberWithProfile[] | undefined = undefined;
  if (profile.role === 'admin') {
    const adminClient = createSupabaseAdminClient();

    const [membersRes, teamsRes] = await Promise.all([
      adminClient.from('members').select('id, is_active, team_id').eq('is_active', true),
      adminClient.from('teams').select('id, name'),
    ]);

    const activeMembers = membersRes.data ?? [];
    if (activeMembers.length > 0) {
      const activeMemberIds = activeMembers.map((m: { id: string }) => m.id);
      const teamNameMap = new Map<string, string>();
      if (teamsRes.data) {
        teamsRes.data.forEach((t: { id: string; name: string }) => {
          teamNameMap.set(t.id, t.name);
        });
      }

      const { data: profilesList } = await adminClient
        .from('profiles')
        .select('id, full_name, email, role, created_at')
        .in('id', activeMemberIds)
        .order('full_name', { ascending: true });

      if (profilesList) {
        const memberMap = new Map(
          activeMembers.map((m: { id: string; is_active: boolean; team_id: string | null }) => [
            m.id,
            { is_active: m.is_active, team_id: m.team_id },
          ])
        );

        allActiveMembers = profilesList.map(
          (p: { id: string; full_name: string; email: string; role: import('@/lib/types').UserRole; created_at: string }) => {
            const memberData = memberMap.get(p.id);
            const teamId = memberData?.team_id ?? null;
            return {
              id: p.id,
              full_name: p.full_name,
              email: p.email,
              role: p.role,
              is_active: memberData?.is_active ?? true,
              team_id: teamId,
              team_name: teamId ? (teamNameMap.get(teamId) ?? null) : null,
              created_at: p.created_at,
            };
          }
        );
      }
    }
  }

  // ── 11. Fetch upcoming draft session + member self-checkin status ──────
  let upcomingDraftSession: WeeklySession | null = null;
  let myAttendanceStatus: AttendanceStatus | null = null;

  const todayStr = new Date().toISOString().split('T')[0];
  const { data: draftSession } = await supabase
    .from('weekly_sessions')
    .select('*')
    .eq('status', 'draft')
    .gte('session_date', todayStr)
    .order('session_date', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (draftSession) {
    upcomingDraftSession = draftSession as WeeklySession;

    const { data: attendanceRow } = await supabase
      .from('session_attendance')
      .select('status')
      .eq('session_id', draftSession.id)
      .eq('member_id', targetMemberId)
      .maybeSingle();

    myAttendanceStatus = (attendanceRow?.status as AttendanceStatus) ?? null;
  }

  return {
    profile,
    targetMemberProfile,
    activeSessionData,
    historyAssignments,
    announcements,
    allActiveMembers,
    upcomingDraftSession,
    myAttendanceStatus,
  };
}

// ─── Self-Checkin (Fase 4d) ─────────────────────────────────────────────────

/**
 * Member marks themselves present or absent for a draft session.
 * Strictly server-side validated: only the logged-in member can update their own attendance.
 */
export async function selfCheckin(
  sessionId: string,
  status: AttendanceStatus
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  // Validate session is still draft
  const { data: session } = await supabase
    .from('weekly_sessions')
    .select('status')
    .eq('id', sessionId)
    .maybeSingle();

  if (!session) return { success: false, error: 'Sesi tidak ditemukan.' };
  if (session.status !== 'draft') {
    return { success: false, error: 'Sesi sudah dipublish, konfirmasi kehadiran tidak bisa diubah lagi.' };
  }

  const { error } = await supabase
    .from('session_attendance')
    .upsert(
      {
        session_id: sessionId,
        member_id: user.id,
        status,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'session_id,member_id' }
    );

  if (error) return { success: false, error: error.message };

  revalidatePath('/ukm/dashboard');
  return { success: true };
}
