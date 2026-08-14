-- ============================================================
-- Fase 4f: Role Team Leader / Mentor + Quick Attendance
-- Jalankan di: Supabase Dashboard → SQL Editor
-- ============================================================

-- ─── LANGKAH 1: Tambah leader_id ke tabel teams ──────────────
ALTER TABLE public.teams
  ADD COLUMN IF NOT EXISTS leader_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Enforce 1 team_leader TEPAT memimpin 1 tim (unique constraint)
ALTER TABLE public.teams
  DROP CONSTRAINT IF EXISTS uq_teams_leader_id;

ALTER TABLE public.teams
  ADD CONSTRAINT uq_teams_leader_id UNIQUE (leader_id);


-- ─── LANGKAH 2: Helper function RLS is_team_leader_of ────────
-- Mengecek apakah auth.uid() adalah team_leader dari tim tempat target_member_id bernaung
CREATE OR REPLACE FUNCTION public.is_team_leader_of(target_member_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.members m
    JOIN public.teams t ON m.team_id = t.id
    WHERE m.id = target_member_id
      AND t.leader_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ─── LANGKAH 3: RLS Policies session_attendance untuk Team Leader ──
-- Hapus policy lama jika sudah ada
DROP POLICY IF EXISTS "Team leader can view team attendance" ON public.session_attendance;
DROP POLICY IF EXISTS "Team leader can manage team attendance" ON public.session_attendance;

-- Policy SELECT: Team Leader bisa baca attendance anggota timnya
CREATE POLICY "Team leader can view team attendance" ON public.session_attendance
  FOR SELECT TO authenticated
  USING (public.is_team_leader_of(member_id));

-- Policy ALL (INSERT/UPDATE/DELETE): Team Leader bisa ubah attendance anggota timnya
CREATE POLICY "Team leader can manage team attendance" ON public.session_attendance
  FOR ALL TO authenticated
  USING (public.is_team_leader_of(member_id))
  WITH CHECK (public.is_team_leader_of(member_id));


-- ─── LANGKAH 4: Pastikan RLS profiles mengizinkan authenticated user membaca profil ───
-- (Jika profiles RLS hanya mengizinkan self-read, hilangkan hambatan RLS read untuk verified team leaders)
-- Team leaders & members bisa membaca profiles anggota lain di UI
DROP POLICY IF EXISTS "Authenticated can read all profiles" ON public.profiles;

CREATE POLICY "Authenticated can read all profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (true);

-- ============================================================
-- SELESAI. Ringkasan skema Fase 4f:
-- ✓ leader_id ditambahkan ke tabel teams (FK ke profiles.id, UNIQUE)
-- ✓ Function is_team_leader_of() dibuat
-- ✓ Policy RLS session_attendance ditambahkan untuk Team Leader
-- ✓ Policy RLS profiles diizinkan read untuk authenticated
-- ============================================================
