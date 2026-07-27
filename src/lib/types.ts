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
  reg_deadline: string | null;
  category: string;
  status: CompetitionStatus;
  created_at: string;
  updated_at: string;
}

export type CompetitionInsert = Omit<Competition, 'id' | 'created_at' | 'updated_at'>;
export type CompetitionUpdate = Partial<CompetitionInsert>;

export interface AdminSession {
  email: string;
}
