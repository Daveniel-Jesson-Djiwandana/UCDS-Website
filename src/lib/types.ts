// Shared TypeScript types for the UCDS project

export type CompetitionStatus = 'upcoming' | 'ongoing' | 'closed' | 'past';

export interface Competition {
  id: string;
  title: string;
  subtitle: string | null;
  date_start: string;       // ISO date string (YYYY-MM-DD)
  date_end: string | null;
  location: string | null;
  description: string | null;
  reg_link: string | null;
  reg_open_date: string | null; // ISO date string (YYYY-MM-DD) for registration open date
  reg_deadline: string | null;
  category: string;
  status: CompetitionStatus;
  /** Poster image: full URL or a path in /public (e.g. /posters/nama-event.jpg). Optional. */
  poster_url?: string | null;
  created_at: string;
  updated_at: string;
}

export type CompetitionInsert = Omit<Competition, 'id' | 'created_at' | 'updated_at'>;
export type CompetitionUpdate = Partial<CompetitionInsert>;

export interface AdminSession {
  email: string;
}

// ─── UKM / Member types ────────────────────────────────────────────────────

export type UserRole = 'member' | 'admin' | 'team_leader';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export type ProfileUpdate = Pick<Profile, 'full_name'>;

// ─── Teams (Fase 4e & 4f) ──────────────────────────────────────────────────

export interface Team {
  id: string;
  name: string;
  leader_id: string | null; // FK → profiles.id (Fase 4f)
  created_at: string;
}

export type TeamInsert = { name: string; leader_id?: string | null };
export type TeamUpdate = { name: string; leader_id?: string | null };

// ─── Home League types (Fase 4a) ──────────────────────────────────────────

export interface Member {
  id: string; // Foreign key referencing profiles.id
  is_active: boolean;
  team_id: string | null; // FK → teams (Fase 4e)
  created_at: string;
  updated_at: string;
}

export type BPRole = 'OG' | 'OO' | 'CG' | 'CO';
export type SessionType = 'sparring' | 'non_sparring';
export type SessionStatus = 'draft' | 'published';

export interface WeeklySession {
  id: string;
  session_date: string;
  session_type: SessionType;
  motion_materi: string | null;
  status: SessionStatus;
  created_at: string;
  updated_at: string;
}

/**
 * Role assignment — now at TEAM level (Fase 4e).
 * One row = one team assigned to one role in one session.
 */
export interface RoleAssignment {
  id: string;
  session_id: string;
  team_id: string;   // was member_id before Fase 4e
  role: BPRole;
  created_at: string;
}

/**
 * Individual representative for a sparring session (Fase 4e).
 * One row per role per sparring session.
 */
export interface SessionRepresentative {
  id: string;
  session_id: string;
  role: BPRole;
  member_id: string;
  created_at: string;
}

export interface MemberWithProfile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  team_id: string | null;   // Fase 4e
  team_name: string | null; // Fase 4e — denormalized for display
  created_at: string;
}

// ─── Home League rolling types (Fase 4e) ──────────────────────────────────

/** Info minimal tentang satu anggota dalam konteks rolling */
export interface TeamMemberInfo {
  member_id: string;
  full_name: string;
  role?: UserRole;
}

/**
 * One slot in the team rolling preview.
 * Represents one TEAM assigned to one BP role.
 */
export interface TeamAssignmentSlot {
  assignment_id: string | null; // null if not yet persisted
  team_id: string;
  team_name: string;
  role: BPRole;
  members: TeamMemberInfo[];       // all present members of this team
  representative: TeamMemberInfo | null; // null if non-sparring or not yet picked
}

/** Team rolling preview: one list of TeamAssignmentSlot per BP role */
export type TeamRollingPreview = Record<BPRole, TeamAssignmentSlot[]>;

/** Weekly session joined with its team assignments and representatives */
export interface SessionWithAssignments extends WeeklySession {
  teamAssignments: (RoleAssignment & { team_name: string })[];
  representatives: SessionRepresentative[];
  /** Attendance summary for this session (present count vs total active) */
  attendanceSummary?: { presentCount: number; totalActive: number };
}

// ─── Quiz & Announcements types (Fase 4c) ────────────────────────────────

export interface Announcement {
  id: string;
  title: string;
  description: string | null;
  link_url: string;
  is_active: boolean;
  created_at: string;
}

export type AnnouncementInsert = Omit<Announcement, 'id' | 'created_at'>;
export type AnnouncementUpdate = Partial<AnnouncementInsert>;

export interface AdminStatsSummary {
  activeMembers: number;
  totalMembers: number;
  totalSessions: number;
  publishedSessions: number;
  activeAnnouncements: number;
  totalAnnouncements: number;
}

export interface TeammateInfo {
  member_id: string;
  full_name: string;
  email: string;
  is_representative: boolean;
}

/** Informasi tim di sesi aktif untuk dashboard member */
export interface ActiveTeamRoleInfo {
  team_id: string;
  team_name: string;
  role: BPRole;
  /** All members of this team (for display) */
  team_members: TeamMemberInfo[];
  /** For sparring: the chosen representative (member_id + full_name) */
  representative: TeamMemberInfo | null;
  /** Is the current viewer the representative? */
  is_representative: boolean;
  /** Other teams assigned to the same role this session */
  coRoleTeams: { team_id: string; team_name: string; members: TeamMemberInfo[] }[];
}

export interface ActiveSessionDashboardData {
  session: WeeklySession;
  /** Team-role info for the member's team (Fase 4e) */
  teamRoleInfo: ActiveTeamRoleInfo | null;
}

export interface MemberHistoryAssignment {
  id: string;
  session_date: string;
  session_type: SessionType;
  motion_materi: string | null;
  role: BPRole;
  is_representative: boolean;
}

// ─── Attendance types (Fase 4d) ────────────────────────────────────────────

export type AttendanceStatus = 'present' | 'absent' | 'pending';

export interface SessionAttendance {
  id: string;
  session_id: string;
  member_id: string;
  status: AttendanceStatus;
  created_at: string;
  updated_at: string;
}

/** One row in the admin attendance list — member info + their status */
export interface AttendanceMemberRow {
  member_id: string;
  full_name: string;
  email: string;
  status: AttendanceStatus;
}

/** Full attendance data for a session, used in admin UI */
export interface AttendanceSummary {
  totalActive: number;
  presentCount: number;
  members: AttendanceMemberRow[];
}

export interface MemberDashboardData {
  profile: Profile;
  targetMemberProfile: Profile; // could be different if admin used view_as
  activeSessionData: ActiveSessionDashboardData | null;
  historyAssignments: MemberHistoryAssignment[];
  announcements: Announcement[];
  allActiveMembers?: MemberWithProfile[]; // for admin preview dropdown if admin
  /** Upcoming draft session for member self-checkin (Fase 4d) */
  upcomingDraftSession?: WeeklySession | null;
  /** Current member's attendance status for the upcoming draft session */
  myAttendanceStatus?: AttendanceStatus | null;
}

/** Attendance data for Team Leader view (Fase 4f) */
export interface TeamLeaderAttendanceData {
  profile: Profile;
  team: Team;
  session: WeeklySession | null;
  members: AttendanceMemberRow[];
  presentCount: number;
  totalMembers: number;
  /** Role assignment & current representative for this leader's team in upcoming draft session */
  teamRoleInfo?: {
    role: BPRole;
    representative: { member_id: string; full_name: string } | null;
  } | null;
}
