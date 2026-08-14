-- ============================================================
-- Fase 4d: Tabel session_attendance
-- Jalankan di: Supabase Dashboard → SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS public.session_attendance (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  uuid NOT NULL REFERENCES public.weekly_sessions(id) ON DELETE CASCADE,
  member_id   uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  status      text NOT NULL DEFAULT 'pending', -- 'present' | 'absent' | 'pending'
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now(),
  UNIQUE (session_id, member_id)
);

ALTER TABLE public.session_attendance ENABLE ROW LEVEL SECURITY;

-- Member: bisa baca & upsert attendance diri sendiri
CREATE POLICY "Member can read own attendance" ON public.session_attendance
  FOR SELECT TO authenticated
  USING (auth.uid() = member_id);

CREATE POLICY "Member can upsert own attendance" ON public.session_attendance
  FOR ALL TO authenticated
  USING (auth.uid() = member_id)
  WITH CHECK (auth.uid() = member_id);

-- Admin: bisa baca & ubah semua attendance
CREATE POLICY "Admin can manage all attendance" ON public.session_attendance
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT ALL ON TABLE public.session_attendance TO authenticated;
GRANT ALL ON TABLE public.session_attendance TO service_role;
