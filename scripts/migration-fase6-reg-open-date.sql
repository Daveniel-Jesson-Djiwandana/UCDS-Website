-- ============================================================
-- MIGRATION FASE 6: Add reg_open_date to competitions table
-- ============================================================

ALTER TABLE public.competitions 
  ADD COLUMN IF NOT EXISTS reg_open_date text;
