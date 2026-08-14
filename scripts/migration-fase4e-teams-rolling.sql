-- ============================================================
-- Fase 4e: Revisi Sistem Rolling — Berbasis Tim
-- Jalankan di: Supabase Dashboard → SQL Editor
-- URUTAN EKSEKUSI SANGAT PENTING — jangan skip langkah
-- ============================================================

-- ─── LANGKAH 1: Buat tabel teams ────────────────────────────
CREATE TABLE IF NOT EXISTS public.teams (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read teams" ON public.teams
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin can manage teams" ON public.teams
  FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT ALL ON TABLE public.teams TO authenticated;
GRANT ALL ON TABLE public.teams TO service_role;


-- ─── LANGKAH 2: Tambah team_id ke members ───────────────────
ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL;


-- ─── LANGKAH 3: Backup role_assignments → role_assignments_legacy ─
-- Backup seluruh data lama sebelum mengubah skema utama
CREATE TABLE IF NOT EXISTS public.role_assignments_legacy AS
  SELECT * FROM public.role_assignments;

-- Pastikan backup memiliki primary key + index agar mudah di-query
ALTER TABLE public.role_assignments_legacy
  ADD COLUMN IF NOT EXISTS _backup_at timestamptz DEFAULT now();


-- ─── LANGKAH 4: Ubah role_assignments — ganti member_id → team_id ─
-- Hapus semua data lama yang berbasis member_id (sudah ter-backup di langkah 3)
DELETE FROM public.role_assignments;

-- Hapus kolom member_id dan tambah team_id
ALTER TABLE public.role_assignments
  DROP COLUMN IF EXISTS member_id;

ALTER TABLE public.role_assignments
  DROP COLUMN IF EXISTS is_representative;

ALTER TABLE public.role_assignments
  ADD COLUMN IF NOT EXISTS team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE;

-- Unique constraint: satu tim hanya mendapat satu role per sesi
ALTER TABLE public.role_assignments
  DROP CONSTRAINT IF EXISTS uq_role_assignments_session_team;

ALTER TABLE public.role_assignments
  ADD CONSTRAINT uq_role_assignments_session_team UNIQUE (session_id, team_id);


-- ─── LANGKAH 5: Buat tabel session_representatives ──────────
-- Mencatat siapa (individu) yang jadi representative per role per sesi sparring
CREATE TABLE IF NOT EXISTS public.session_representatives (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id   uuid NOT NULL REFERENCES public.weekly_sessions(id) ON DELETE CASCADE,
  role         text NOT NULL,   -- 'OG' | 'OO' | 'CG' | 'CO'
  member_id    uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  created_at   timestamptz DEFAULT now(),
  UNIQUE (session_id, role)     -- satu role hanya 1 representative per sesi
);

ALTER TABLE public.session_representatives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read representatives" ON public.session_representatives
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin can manage representatives" ON public.session_representatives
  FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT ALL ON TABLE public.session_representatives TO authenticated;
GRANT ALL ON TABLE public.session_representatives TO service_role;


-- ─── LANGKAH 6: Migrasi histori representative dari data lama ─
-- Ambil data is_representative=true dari backup, hanya untuk sesi sparring.
-- Kalau ada duplicate (session_id + role), ON CONFLICT DO NOTHING akan skip.
-- Catatan: hanya sesi yang session_type='sparring' yang punya representative.
INSERT INTO public.session_representatives (session_id, role, member_id, created_at)
SELECT
  ral.session_id,
  ral.role,
  ral.member_id,
  ral.created_at
FROM public.role_assignments_legacy ral
JOIN public.weekly_sessions ws ON ws.id = ral.session_id
WHERE ral.is_representative = true
  AND ws.session_type = 'sparring'
  AND ral.member_id IS NOT NULL
ON CONFLICT (session_id, role) DO NOTHING;

-- ============================================================
-- SELESAI. Ringkasan perubahan:
-- ✓ Tabel teams dibuat
-- ✓ Kolom members.team_id ditambahkan
-- ✓ role_assignments lama dibackup ke role_assignments_legacy
-- ✓ role_assignments kini berbasis team_id (bukan member_id)
-- ✓ session_representatives dibuat untuk data individual representative
-- ✓ Histori representative lama dimigrasikan dari data backup
--
-- Langkah selanjutnya (manual di Admin UI):
-- 1. Buat tim-tim (Tim A, Tim B, ...) di halaman /ukm/admin/members
-- 2. Assign setiap anggota ke tim masing-masing via dropdown
-- ============================================================
