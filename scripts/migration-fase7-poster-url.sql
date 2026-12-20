-- Fase 7: Poster event kompetisi
-- Jalankan sekali di Supabase → SQL Editor.
-- Menambahkan kolom poster_url (opsional) ke tabel competitions.

ALTER TABLE public.competitions
  ADD COLUMN IF NOT EXISTS poster_url text;

-- Isi poster untuk Universitas Ciputra National Debate 2027
-- (file gambar ada di public/posters/ucdc-national-2027.jpg)
UPDATE public.competitions
SET poster_url = '/posters/ucdc-national-2027.jpg'
WHERE title ILIKE '%National Debate 2027%';
