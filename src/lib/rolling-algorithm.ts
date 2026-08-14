/**
 * Rolling Algorithm for Home League — Team-Based 2-Layer System (Fase 4e)
 * ─────────────────────────────────────────────────────────────────────────
 *
 * LAYER 1 — Team Role Assignment
 *   Assigns one BP role to each active team per session.
 *   Fairness: teams that least-often received a given role get priority.
 *   Diversity: teams from the same role last session are spread out.
 *
 * LAYER 2 — Individual Representative Pick (sparring sessions only)
 *   From the pool of present members belonging to teams assigned a given role,
 *   picks ONE representative via weighted-random selection.
 *   Fairness: members with fewest career representative appearances get priority.
 *   Recency: members who were representative in the IMMEDIATELY PRECEDING session
 *   receive a heavy penalty regardless of their career count — they are placed
 *   at the lowest priority to ensure turn rotation.
 */

import type { BPRole, TeamRollingPreview, TeamAssignmentSlot, TeamMemberInfo } from './types';

export const BP_ROLES: BPRole[] = ['OG', 'OO', 'CG', 'CO'];

// ─── Layer 1 Types ─────────────────────────────────────────────────────────

export interface TeamRollingInput {
  /** Teams to assign roles to this session */
  activeTeams: { id: string; name: string }[];
  /** Historical role counts per team: team_id → { OG: n, OO: n, CG: n, CO: n } */
  teamRoleHistory: Map<string, Record<BPRole, number>>;
  /** Role each team had in the most recent published session */
  lastSessionTeamRoles: Map<string, BPRole>;
}

// ─── Layer 2 Types ─────────────────────────────────────────────────────────

export interface RepresentativeInput {
  /** Candidate members (present members from teams assigned this role) */
  candidates: { id: string; full_name: string; role?: string }[];
  /**
   * Total number of times each member has been representative across all sessions.
   * member_id → count
   */
  repHistory: Map<string, number>;
  /**
   * Set of member_ids who were representative in the IMMEDIATELY PRECEDING
   * sparring session. These members receive the maximum penalty score.
   */
  lastSessionReps: Set<string>;
}

// ─── Layer 1: Team Role Assignment ────────────────────────────────────────

/**
 * Distributes teams evenly across 4 BP roles.
 * If teams.length % 4 !== 0, some roles get one extra team.
 * e.g. 6 teams → OG:2, OO:2, CG:1, CO:1
 */
function computeTeamSlotSizes(total: number): Record<BPRole, number> {
  const base = Math.floor(total / 4);
  const remainder = total % 4;
  return {
    OG: base + (remainder > 0 ? 1 : 0),
    OO: base + (remainder > 1 ? 1 : 0),
    CG: base + (remainder > 2 ? 1 : 0),
    CO: base,
  };
}

/**
 * Scores a team for a given target role (lower = higher priority).
 *
 * score = (history count for targetRole) * 100 − (diversity bonus)
 * diversity bonus = 1 if their last role is DIFFERENT from targetRole
 */
function scoreTeam(
  teamId: string,
  targetRole: BPRole,
  teamRoleHistory: Map<string, Record<BPRole, number>>,
  lastSessionTeamRoles: Map<string, BPRole>
): number {
  const history = teamRoleHistory.get(teamId) ?? { OG: 0, OO: 0, CG: 0, CO: 0 };
  const fairnessScore = history[targetRole];

  const lastRole = lastSessionTeamRoles.get(teamId);
  const diversityBonus = lastRole !== undefined && lastRole !== targetRole ? 1 : 0;

  return fairnessScore * 100 - diversityBonus;
}

/**
 * LAYER 1: Assigns each active team exactly one BP role.
 * Returns a map from role → array of team IDs assigned to that role.
 */
export function computeTeamRolling(input: TeamRollingInput): Map<BPRole, string[]> {
  const { activeTeams, teamRoleHistory, lastSessionTeamRoles } = input;
  const slotSizes = computeTeamSlotSizes(activeTeams.length);

  const assigned = new Set<string>();
  const result = new Map<BPRole, string[]>(
    BP_ROLES.map((r) => [r, []] as [BPRole, string[]])
  );

  for (const role of BP_ROLES) {
    const slots = slotSizes[role];

    const candidates = activeTeams
      .filter((t) => !assigned.has(t.id))
      .map((t) => ({
        ...t,
        score: scoreTeam(t.id, role, teamRoleHistory, lastSessionTeamRoles),
      }))
      .sort((a, b) => {
        if (a.score !== b.score) return a.score - b.score;
        return a.name.localeCompare(b.name); // deterministic tiebreak
      });

    const chosen = candidates.slice(0, slots);
    for (const team of chosen) {
      assigned.add(team.id);
      result.get(role)!.push(team.id);
    }
  }

  return result;
}

// ─── Layer 2: Individual Representative Pick ────────────────────────────

/**
 * Scores a candidate member for representative selection (lower = higher priority).
 *
 * score = (career rep count) * 100 + (wasRepLastSession ? 50_000 : 0)
 *
 * The large "last session" penalty ensures that whoever was rep most recently
 * is placed at the absolute lowest priority — even members with 0 career reps
 * who were rep last session rank behind members with many career reps who
 * haven't been rep recently.
 */
function scoreRepresentativeCandidate(
  memberId: string,
  repHistory: Map<string, number>,
  lastSessionReps: Set<string>
): number {
  const careerCount = repHistory.get(memberId) ?? 0;
  const wasRepLastSession = lastSessionReps.has(memberId) ? 50_000 : 0;
  return careerCount * 100 + wasRepLastSession;
}

/**
 * Performs a weighted-random pick from sorted candidates.
 *
 * Candidates are sorted by score ascending (best first).
 * Weights are assigned by rank: rank-0 gets weight N, rank-1 gets N-1, ..., rank-(N-1) gets 1.
 * Then one candidate is chosen via weighted random selection.
 *
 * This ensures the best candidates have the highest probability while still
 * giving lower-priority candidates a non-zero chance (true fairness over time).
 */
function weightedRandomPick<T>(sortedCandidates: T[]): T | null {
  if (sortedCandidates.length === 0) return null;
  if (sortedCandidates.length === 1) return sortedCandidates[0];

  const n = sortedCandidates.length;
  // weights: [n, n-1, n-2, ..., 1] — index 0 (lowest score) gets weight n
  const totalWeight = (n * (n + 1)) / 2;
  let r = Math.random() * totalWeight;

  for (let i = 0; i < n; i++) {
    r -= (n - i);
    if (r <= 0) return sortedCandidates[i];
  }
  return sortedCandidates[n - 1];
}

/**
 * LAYER 2: Picks one representative for a given BP role from a pool of candidates.
 *
 * @returns The chosen representative's id+full_name, or null if no candidates.
 */
export function pickRepresentative(input: RepresentativeInput): { id: string; full_name: string } | null {
  const { candidates, repHistory, lastSessionReps } = input;
  if (candidates.length === 0) return null;

  // Exclude members with role === 'team_leader' from automatic candidate pool (unless no other candidates exist)
  const nonLeaderCandidates = candidates.filter((c) => c.role !== 'team_leader');
  const pool = nonLeaderCandidates.length > 0 ? nonLeaderCandidates : candidates;

  // Score + sort candidates (ascending = highest priority)
  const scored = pool
    .map((c) => ({
      ...c,
      score: scoreRepresentativeCandidate(c.id, repHistory, lastSessionReps),
    }))
    .sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      return a.full_name.localeCompare(b.full_name); // deterministic tiebreak
    });

  return weightedRandomPick(scored);
}

// ─── Full Rolling Compute (used by generateRolling server action) ───────

export interface FullRollingInput {
  /** All active teams this session (filtered by: has ≥1 present member) */
  activeTeams: { id: string; name: string }[];
  /** Map of team_id → array of PRESENT members in that team */
  teamMembers: Map<string, TeamMemberInfo[]>;
  /** Historical role counts per team */
  teamRoleHistory: Map<string, Record<BPRole, number>>;
  /** Most recent role per team (for diversity bonus) */
  lastSessionTeamRoles: Map<string, BPRole>;
  /** Career rep counts per member */
  memberRepHistory: Map<string, number>;
  /** Member IDs who were rep in the immediately preceding sparring session */
  lastSessionReps: Set<string>;
  /** Whether this session is sparring (if false, skip Layer 2) */
  isSparring: boolean;
}

/**
 * Combines Layer 1 + Layer 2 to produce a full TeamRollingPreview.
 */
export function computeFullRolling(input: FullRollingInput): TeamRollingPreview {
  const {
    activeTeams,
    teamMembers,
    teamRoleHistory,
    lastSessionTeamRoles,
    memberRepHistory,
    lastSessionReps,
    isSparring,
  } = input;

  // ── Layer 1: Assign roles to teams ──────────────────────────────────────
  const roleToTeamIds = computeTeamRolling({
    activeTeams,
    teamRoleHistory,
    lastSessionTeamRoles,
  });

  // ── Build preview ─────────────────────────────────────────────────────
  const preview: TeamRollingPreview = { OG: [], OO: [], CG: [], CO: [] };

  // Build a lookup for quick team name resolution
  const teamNameMap = new Map(activeTeams.map((t) => [t.id, t.name]));

  for (const role of BP_ROLES) {
    const teamIds = roleToTeamIds.get(role) ?? [];

    // ── Layer 2: Pick representative from all present members of these teams ──
    let representative: TeamMemberInfo | null = null;
    if (isSparring && teamIds.length > 0) {
      // Gather all present members across all teams assigned to this role
      const roleCandidates: TeamMemberInfo[] = [];
      for (const tid of teamIds) {
        const members = teamMembers.get(tid) ?? [];
        roleCandidates.push(...members);
      }

      const chosen = pickRepresentative({
        candidates: roleCandidates.map((m) => ({ id: m.member_id, full_name: m.full_name, role: m.role })),
        repHistory: memberRepHistory,
        lastSessionReps,
      });
      if (chosen) {
        representative = { member_id: chosen.id, full_name: chosen.full_name };
      }
    }

    // ── Build slots ─────────────────────────────────────────────────────
    for (const teamId of teamIds) {
      const slot: TeamAssignmentSlot = {
        assignment_id: null,
        team_id: teamId,
        team_name: teamNameMap.get(teamId) ?? teamId,
        role,
        members: teamMembers.get(teamId) ?? [],
        representative:
          isSparring && representative
            ? // Only attach representative to the specific team they belong to
              (teamMembers.get(teamId) ?? []).some((m) => m.member_id === representative!.member_id)
              ? representative
              : null
            : null,
      };
      preview[role].push(slot);
    }
  }

  return preview;
}
