# Project Context: UCDS Website

This document serves as the project context and roadmap reference across multiple development sessions.

## Brief Project Verbatim
=== BRIEF PROJECT ===
Website ini punya 2 bagian besar yang dipisah dari 1 splash/landing page:
1. COMPETITION — halaman publik (tanpa login untuk user biasa), menampilkan kalender event
   lomba debat yang bisa diklik untuk lihat detail. Ada tombol kecil "Login as Admin" khusus
   untuk admin yang mau edit/tambah/hapus data competition. Desain terinspirasi dari
   argumentum.com.
2. UKM UCDS — area dengan login/register (email+password DAN Google OAuth), session harus
   persist (user tidak perlu login berulang kali). Ada 2 role: member biasa dan admin.
   Member biasa akan mengakses dashboard berisi sistem "Home League" (rotasi role debat
   mingguan ala British Parliamentary: OG/OO/CG/CO) dan link quiz/aktivitas yang di-pop-up
   oleh admin. Admin bisa mengatur konten untuk member (detail sistem Home League akan
   dijelaskan di fase terpisah nanti, jangan diimplementasikan dulu di fase ini).

Filosofi desain: elegant, simplistic, namun tetap futuristic — bukan flat/generic, cari
karakter visual yang kuat (dark-mode-first, aksen warna tegas, tipografi bold di headline,
banyak whitespace, transisi/animasi halus). Referensi: argumentum.com.

=== TECH STACK ===
- Next.js (App Router) + TypeScript
- Tailwind CSS
- Supabase untuk auth & database (setup koneksinya nanti di fase auth, untuk fase ini
  cukup siapkan struktur project yang sudah kompatibel)
- Struktur folder rapi dan scalable karena project ini akan berkembang lintas banyak fase

=== TUGAS UNTUK FASE INI (FASE 0 — Fondasi & Design System) ===
1. Setup project Next.js + TypeScript + Tailwind dari awal.
2. Buat design system yang jadi acuan visual seluruh project:
   - Palet warna (dark mode utama, 1-2 warna aksen kuat)
   - Skala tipografi (font untuk headline besar dan body text)
   - Spacing/radius/shadow tokens
   - Simpan semua ini sebagai `DESIGN_SYSTEM.md` + implementasikan sebagai Tailwind
     config/theme variables, JANGAN hardcode warna di komponen.
3. Buat 1 halaman contoh (misalnya halaman placeholder "/") yang menunjukkan implementasi
   design system ini secara nyata (bukan cuma dokumentasi), supaya saya bisa lihat dan
   approve arah visualnya sebelum lanjut ke fase berikutnya.
4. Update `PROJECT_CONTEXT.md`: tandai Fase 0 sebagai "selesai" dan tuliskan ringkasan
   keputusan desain yang diambil (nama warna, font yang dipakai, dll) supaya sesi
   development berikutnya tinggal baca file ini untuk lanjut konsisten.

---

## Roadmap Checklist
- [x] Fase 0: Fondasi & Design System (Selesai)
- [x] Fase 1: Landing Page / Splash Page (Selesai)
- [x] Fase 2: Competition Page + Supabase Backend (Selesai)
- [x] Fase 3: Auth System UKM UCDS — Register/Login/Dashboard Member (Selesai)
- [x] Fase 4a: Skema Data Home League & Halaman Admin Member (Selesai)
- [x] Fase 4b: Algoritma Rolling Home League & UI Admin Sesi (Selesai)
- [x] Fase 4c: Display Home League Member Dashboard & UI Rotasi Sesi (Selesai)
- [x] Fase 4d: Sistem Attendance Mingguan & Gated Generate Rolling (Selesai)
- [x] Fase 4e: Revisi Sistem Rolling — Berbasis Tim & 2-Lapis (Selesai)
- [x] Fase 4f: Role Team Leader / Mentor + Quick Attendance (Selesai)
- [x] Fase 5: Admin Panel Lengkap (Selesai)
- [x] Fase 6: Kalender Visual Competition + Polish & Responsive (Selesai)
- [x] Migrasi Konten Legacy → Splash Page `/` (Selesai — menunggu foto dari user)


---

## Design Decisions (Fase 0)

Berikut adalah ringkasan keputusan desain yang diambil untuk menjaga konsistensi pada fase pengembangan berikutnya:

### 1. Arah Visual & Estetika
*   **Light-Mode-First:** Mengutamakan latar belakang terang, bersih, minimalis, dan futuristik dengan whitespace yang luas, border tipis, serta efek bayangan halus (soft shadows).
*   **Micro-interactions:** Animasi transisi yang halus (`transition-all duration-300 ease-out`) pada tombol, hover lift effect (`hover:-translate-y-0.5` / `hover:-translate-y-1.5`) pada kartu interaktif untuk memberikan kesan hidup dan dinamis.

### 2. Palet Warna (CSS Variables di `src/app/globals.css`)
*   **Background Base (`--bg-main`):** `#ffffff` (Pure White).
*   **Surface Container (`--bg-surface`):** `#f8fafc` (Slate 50) / `#f1f5f9` (Slate 100 untuk hover state).
*   **Typography Primary (`--fg-primary`):** `#0f172a` (Slate 900) — untuk kontras maksimal dan keterbacaan tinggi.
*   **Typography Secondary (`--fg-secondary`):** `#334155` (Slate 700) — untuk deskripsi dan isi body.
*   **Primary Accent (`--brand-primary`):** `#2563eb` (Cobalt Blue) — warna utama untuk status aktif, highlight, dan tombol utama.
*   **Secondary Accent (`--brand-secondary`):** `#0f766e` (Muted Teal) — warna sekunder untuk badge info, tag kategori, dan penanda tambahan.
*   **Borders (`--border-main`):** `#e2e8f0` (Slate 200) — pemisah bergaris tipis modern.

### 3. Tipografi
*   **Headline Font (`--font-outfit`):** Google Font `Outfit` — geometris, tegas, dan tebal pada ukuran besar untuk kesan futuristik.
*   **Body Font (`--font-inter`):** Google Font `Inter` — netral, bersih, dan sangat mudah dibaca untuk teks paragraf/dokumentasi.

---

## Design Decisions (Fase 1) — Splash / Landing Page

### 1. Struktur Halaman
*   **Route `/` (Splash Page):** Halaman utama yang berfungsi sebagai pintu masuk dengan dua jalur: `/competition` dan `/ukm`.
*   **Route `/competition`:** Placeholder — akan diisi di Fase 2 dengan kalender event dan info lomba debat terbuka.
*   **Route `/ukm`:** Placeholder — akan diisi di Fase 2 dengan sistem login/register anggota UKM.

### 2. Layout & Komposisi Visual
*   **Full-viewport hero:** Section hero mengisi layar dengan headline besar di tengah dan hint scroll ke bawah — menciptakan kesan "pintu masuk" yang kuat.
*   **Dua kartu besar (SplashCard):** Dibuat dengan grid 1-kolom (mobile) dan 2-kolom (md+). Setiap kartu memiliki aksen warna berbeda: **Cobalt Blue** untuk Competition, **Muted Teal** untuk UKM UCDS.
*   **Nav pill minimal:** Navigation bar tipis di atas sebagai konteks navigasi, tidak mendominasi layar.

### 3. Elemen Visual "Hidup"
*   **Floating orbs:** Tiga elemen blur radial gradient (biru + teal) yang bergerak lambat dengan CSS `@keyframes` — membuat background terasa hidup tanpa library eksternal.
*   **Gradient headline:** Text `"Meet Debate"` menggunakan `linear-gradient` dari brand-primary ke brand-secondary dengan `WebkitBackgroundClip: text` — menjadi focal point visual utama.
*   **Entrance animation:** Hero dan kartu muncul dengan `fade-up` keyframe (opacity + translateY) saat halaman dimuat, dengan delay stagger 0.2s untuk kartu.

### 4. Interaktivitas Kartu (SplashCard — Client Component)
*   **`'use client'`** diterapkan pada `SplashCard.tsx` karena membutuhkan state dan event handler.
*   **Hover lift:** `hover:-translate-y-2` + custom box-shadow untuk kesan elevasi.
*   **Top accent bar:** Garis tipis aksen muncul di atas kartu saat hover menggunakan opacity transition.
*   **Click ripple effect:** Animasi ripple berbasis `transform: scale` yang muncul di posisi klik persis — feedback visual tanpa library.
*   **Decorative grid lines:** Grid dot/line sangat transparan di background kartu yang menjadi lebih terlihat saat hover.

### 5. Keputusan Arsitektur
*   **Server Component by default:** `page.tsx` (splash, competition, ukm) adalah Server Components — tidak ada client-side JS yang tidak perlu.
*   **`SplashCard` sebagai satu-satunya Client Component** di Fase 1, karena butuh `useState` untuk ripple effect.
*   **Animasi via `<style>` tag inline** di `page.tsx` — tidak perlu file CSS terpisah untuk keyframe kecil, tetap terlokalisasi.

---

## Design Decisions (Fase 2) — Competition Page + Supabase Backend

### 1. Database Schema (`competitions` table)
```sql
CREATE TABLE competitions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title        text NOT NULL,
  subtitle     text,
  date_start   date NOT NULL,
  date_end     date,
  location     text,
  description  text,
  reg_link     text,
  reg_deadline date,
  category     text DEFAULT 'BP Debate',
  status       text DEFAULT 'upcoming',  -- 'upcoming' | 'ongoing' | 'closed' | 'past'
  created_at   timestamptz DEFAULT now(),
  updated_at   timestamptz DEFAULT now()
);
ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read competitions" ON competitions FOR SELECT USING (true);
CREATE POLICY "Admin can manage competitions" ON competitions FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT ALL ON TABLE competitions TO authenticated;
GRANT SELECT ON TABLE competitions TO anon;
```

### 2. Keputusan Arsitektur
*   **Admin auth**: Supabase Auth (email+password). 1 user admin dibuat manual di Supabase Dashboard → Authentication → Users.
*   **Server Actions untuk CRUD**: Create/Update/Delete competition dilakukan via `'use server'` actions, yang memverifikasi session admin server-side.
*   **`@supabase/ssr`**: Digunakan untuk mengelola cookie session di server (Next.js App Router).
*   **`force-dynamic`**: Digunakan di `/competition` dan `/competition/[id]` agar data selalu fresh dari DB.

---

## Design Decisions (Fase 3) — Auth System UKM UCDS

### 1. Database Schema (`profiles` table + trigger)
Jalankan SQL berikut di Supabase SQL Editor:

```sql
-- Tabel profiles (terhubung ke auth.users)
CREATE TABLE profiles (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name  text NOT NULL DEFAULT '',
  email      text NOT NULL DEFAULT '',
  role       text NOT NULL DEFAULT 'member',  -- 'member' | 'admin'
  created_at timestamptz DEFAULT now()
);

-- RLS: user hanya bisa baca/edit profile sendiri; semua authenticated bisa baca
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
-- Admin (via service_role) bisa baca semua (digunakan saat feature admin Fase 4)
CREATE POLICY "Service role full access" ON profiles FOR ALL TO service_role USING (true) WITH CHECK (true);

GRANT ALL ON TABLE profiles TO authenticated;
GRANT ALL ON TABLE profiles TO service_role;

-- Trigger: otomatis buat row di profiles saat user baru register
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    'member'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### 2. Langkah Setup Google OAuth

**Di Google Cloud Console:**
1. Buka [console.cloud.google.com](https://console.cloud.google.com)
2. Buat project baru atau pilih project yang sudah ada.
3. Aktifkan **Google Identity Platform** / **OAuth 2.0**.
4. Pergi ke **APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID**.
5. Pilih Application Type: **Web application**.
6. Tambahkan **Authorized redirect URIs**:
   - `https://dfogbgflifzxfzgwrufg.supabase.co/auth/v1/callback`
7. Simpan dan catat **Client ID** dan **Client Secret**.

**Di Supabase Dashboard:**
1. Pergi ke **Authentication → Providers → Google**.
2. Toggle **Enable** → On.
3. Masukkan **Client ID** dan **Client Secret** dari Google Cloud Console.
4. Klik **Save**.

**Di `.env.local` (saat production/deploy):**
- Ganti `NEXT_PUBLIC_SITE_URL` ke URL production Anda (misal: `https://ucds.ac.id`).

### 3. Keputusan Arsitektur
*   **`proxy.ts`** (bukan `middleware.ts` — deprecated di Next.js 16): Digunakan untuk refresh Supabase session JWT di setiap request dan protect route `/ukm/dashboard/*`.
*   **`src/lib/supabase/proxy.ts`**: Client Supabase khusus untuk proxy context (membaca/menulis cookie via `request`/`response` object, bukan `next/headers`).
*   **Trigger Postgres `on_auth_user_created`**: Memastikan setiap user baru (email/Google) otomatis punya row di `profiles` dengan role default `'member'`.
*   **OAuth Callback Route**: `/auth/callback/route.ts` — menukar code OAuth dengan session, lalu redirect ke dashboard.
*   **`useSearchParams` + Suspense**: Login page menggunakan Suspense wrapper karena `useSearchParams()` memerlukan Suspense boundary di Next.js 16 static rendering.

---

## Design Decisions (Fase 4a) — Skema Data Home League & Halaman Admin Member

### 1. Database Schema (`members`, `weekly_sessions`, `role_assignments` + RLS)
Jalankan SQL berikut di Supabase SQL Editor:

```sql
-- 1. Helper function untuk pengecekan role admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Tabel members (status partisipasi Home League anggota)
CREATE TABLE members (
  id         uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_active  boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone authenticated can read members" ON members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can manage members" ON members FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
GRANT ALL ON TABLE members TO authenticated;
GRANT ALL ON TABLE members TO service_role;

-- 3. Tabel weekly_sessions (sesi mingguan Home League)
CREATE TABLE weekly_sessions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_date  date NOT NULL,
  session_type  text NOT NULL DEFAULT 'sparring', -- 'sparring' | 'non_sparring'
  motion_materi text,
  status        text NOT NULL DEFAULT 'draft',    -- 'draft' | 'published'
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

ALTER TABLE weekly_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone authenticated can read sessions" ON weekly_sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can manage sessions" ON weekly_sessions FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
GRANT ALL ON TABLE weekly_sessions TO authenticated;
GRANT ALL ON TABLE weekly_sessions TO service_role;

-- 4. Tabel role_assignments (hasil penugasan peran BP per sesi)
CREATE TABLE role_assignments (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id         uuid NOT NULL REFERENCES public.weekly_sessions(id) ON DELETE CASCADE,
  member_id          uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  role               text NOT NULL,                 -- 'OG' | 'OO' | 'CG' | 'CO'
  is_representative  boolean NOT NULL DEFAULT false, -- true jika maju sparring
  created_at         timestamptz DEFAULT now()
);

ALTER TABLE role_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone authenticated can read role assignments" ON role_assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can manage role assignments" ON role_assignments FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
GRANT ALL ON TABLE role_assignments TO authenticated;
GRANT ALL ON TABLE role_assignments TO service_role;
```

### 2. Keputusan Arsitektur
*   **Keamanan Halaman `/ukm/admin/members`**: Server Component memanggil `verifyAdmin()` yang memvalidasi bahwa `auth.uid()` terautentikasi dan memiliki `role === 'admin'` di tabel `profiles`. Pengguna biasa di-redirect ke `/ukm/dashboard`.
*   **Upsert Status `is_active`**: Diimplementasikan via Server Action `toggleMemberActive()`. Jika record `members` belum ada untuk seorang pengguna dari `profiles`, upsert secara otomatis membuat baris baru.
*   **Metrik Ringkasan & UI**: Komponen `MemberList.tsx` menyajikan pencarian real-time (nama/email), filter status (Semua/Aktif/Non-aktif), dan indikator visual status partisipasi Home League.

---

## Design Decisions (Fase 4b) — Algoritma Rolling Role & Kelola Sesi Mingguan

### 1. Algoritma Rolling Role (`src/lib/rolling-algorithm.ts`)
Algoritma menentukan penugasan 4 peran British Parliamentary (`OG`, `OO`, `CG`, `CO`) untuk seluruh anggota aktif (`is_active = true`) berdasarkan dua kriteria:

1. **Pemerataan Jangka Panjang (Fairness)**:
   - Menghitung frekuensi kemunculan tiap role untuk setiap anggota dari histori penugasan di seluruh sesi berstatus `published`.
   - Anggota baru (histori = 0) mendapatkan skor terendah (prioritas tertinggi) untuk semua role.
2. **Diversitas Komposisi (Diversity)**:
   - Mengecek role anggota pada sesi `published` paling terakhir.
   - Anggota yang berpindah ke role *berbeda* dari sesi sebelumnya diberikan bonus prioritas (skor diperkecil), sehingga seluruh mantan anggota satu kelompok tidak berpindah bersama ke role yang sama.
3. **Penyeimbangan Slot (Slot Balancing)**:
   - Total anggota aktif dibagi rata ke 4 role (`Math.floor(total / 4)`).
   - Sisa pembagian (`total % 4`) didistribusikan secara berurutan ke role `OG`, `OO`, dan `CG`.

Formula Skor Kandidat untuk Role $R$:
$$\text{Score}(m, R) = \text{HistoryCount}(m, R) \times 100 - \text{DiversityBonus}(m, R)$$
- $\text{DiversityBonus} = 1$ jika $\text{LastRole}(m) \neq R$, dan $0$ jika sama.
- Kandidat diurutkan berdasarkan skor terkecil.

### 2. Keputusan Arsitektur & Manajemen Sesi (`/ukm/admin/sessions`)
*   **Workflow Sesi (Draft → Preview → Override → Publish)**:
    - Admin membuat sesi baru (tanggal, jenis `sparring` / `non_sparring`, mosi/materi) dengan status `draft`.
    - Tombol **Generate Rolling** mengeksekusi Server Action `generateRolling()`, membersihkan draft assignment terdahulu, lalu menyimpan hasil rolling ke `role_assignments`.
    - Admin dapat melakukan **Manual Override** (memindahkan anggota antar role) atau **Menghapus Anggota** (kasus tidak hadir) langsung di UI preview.
    - Pada sesi `sparring`, admin dapat menandai perwakilan per peran via **Toggle Representative** (`⭐`).
    - Tombol **Publish** mengunci status sesi menjadi `published`, sehingga histori penugasan resmi tercatat untuk algoritma sesi berikutnya.

---

## Design Decisions (Fase 4c) — Display Home League Member Dashboard & UI Rotasi Sesi

### 1. Database Schema (`announcements` table + RLS)
Jalankan SQL berikut di Supabase SQL Editor:

```sql
-- Tabel announcements untuk Quiz & Aktivitas
CREATE TABLE announcements (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL,
  description text,
  link_url    text NOT NULL,
  is_active   boolean NOT NULL DEFAULT true,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone authenticated can read active announcements" ON announcements 
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can manage announcements" ON announcements 
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT ALL ON TABLE announcements TO authenticated;
GRANT ALL ON TABLE announcements TO service_role;
```

### 2. Dashboard Member (`/ukm/dashboard`) & Visualisasi Role
*   **Sesi Mingguan Aktif (`published`)**: Mengambil sesi berstatus `published` paling terbaru. Menampilkan detail tanggal, jenis (`Sparring` vs `Non-Sparring`), serta mosi/materi.
*   **Kartu Role BP Visual**: Member mendapatkan indikator visual berdesain khusus sesuai role yang ditugaskan:
    - **OG (Opening Government)**: Tema Indigo/Royal Blue.
    - **OO (Opening Opposition)**: Tema Amber/Gold.
    - **CG (Closing Government)**: Tema Emerald/Teal.
    - **CO (Closing Opposition)**: Tema Rose/Crimson.
*   **Indikator Representative**: Jika `is_representative === true` pada sesi sparring, menampilkan banner keemasan mencolok (*"⭐ Kamu Maju Sparring Minggu Ini!"*).
*   **Rekan Se-Role & Instruksi Sistem**: Menampilkan daftar anggota lain yang mendapatkan role sama minggu ini beserta instruksi diskusi kelompok.
*   **Riwayat Peran (Role History)**: Menyajikan daftar histori penugasan peran member dari sesi-sesi `published` sebelumnya.
*   **Section Quiz & Aktivitas**: Menampilkan pengumuman/quiz dari tabel `announcements` yang aktif (`is_active = true`) sebagai banner interaktif yang membuka `link_url` di tab baru.

### 3. Keamanan Server-Side & Admin Preview Switcher (`?view_as=...`)
*   **Server-Side Security**: Parameter `?view_as=<member_id>` divalidasi ketat di server-side (`getMemberDashboardData()`). Hanya pengguna dengan `role === 'admin'` yang diizinkan melihat dashboard anggota lain. Pengguna biasa yang memasukkan parameter URL secara manual akan diabaikan dan dipaksa melihat dashboard miliknya sendiri.
*   **Admin Simulator**: Menampilkan dropdown selector khusus bagi akun admin untuk mensimulasikan tampilan dashboard member mana pun secara langsung tanpa perlu login ulang sebagai dummy user.

---

## Design Decisions (Fase 4d) — Sistem Attendance Mingguan & Gated Generate Rolling

### 1. Database Schema (`session_attendance` table + RLS)
Jalankan SQL berikut di Supabase SQL Editor:

```sql
CREATE TABLE session_attendance (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  uuid NOT NULL REFERENCES public.weekly_sessions(id) ON DELETE CASCADE,
  member_id   uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  status      text NOT NULL DEFAULT 'pending', -- 'present' | 'absent' | 'pending'
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now(),
  UNIQUE (session_id, member_id)
);

ALTER TABLE session_attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Member can read own attendance" ON session_attendance
  FOR SELECT TO authenticated USING (auth.uid() = member_id);

CREATE POLICY "Member can upsert own attendance" ON session_attendance
  FOR ALL TO authenticated
  USING (auth.uid() = member_id) WITH CHECK (auth.uid() = member_id);

CREATE POLICY "Admin can manage all attendance" ON session_attendance
  FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT ALL ON TABLE session_attendance TO authenticated;
GRANT ALL ON TABLE session_attendance TO service_role;
```

### 2. Perubahan Logika Generate Rolling & Admin Sesi UI
*   **Pemisahan Konsep Kehadiran**: Status `is_active = true` di tabel `members` menyatakan keanggotaan umum UKM. Kehadiran per sesi dikelola secara independen lewat tabel `session_attendance` (`present`, `absent`, `pending`).
*   **Gated Generate Rolling**: `generateRolling(sessionId)` diubah sehingga **HANYA** memilih member yang terdaftar `status = 'present'` pada sesi tersebut dari `session_attendance`. Jika tidak ada member yang `present` (`presentCount === 0`), fungsi membatalkan eksekusi dan mengembalikan error yang meminta admin menandai kehadiran terlebih dahulu.
*   **Tab Kehadiran di UI Admin Sesi (`/ukm/admin/sessions`)**: Detail sesi draft dilengkapi dengan dua tab (`Rolling` & `Kehadiran`). Tab Kehadiran menyajikan daftar seluruh member aktif dengan tombol toggle status 3-state (`Pending` → `Hadir` → `Absen` → `Pending`). Ringkasan kehadiran (*"X hadir dari Y member aktif"*) ditampilkan secara real-time.

### 3. Member Self-Checkin (`/ukm/dashboard`)
*   **Konfirmasi Kehadiran Sesi Mendatang**: Jika terdapat sesi berstatus `draft` yang akan datang, member melihat card khusus pada dashboard untuk melakukan self-checkin (`✅ Saya Hadir` / `❌ Tidak Bisa Hadir`).
*   **Keamanan & Validasi**: Server Action `selfCheckin(sessionId, status)` memverifikasi identitas pengguna via `auth.getUser()` dan memastikan sesi masih berstatus `draft`.

---

## Design Decisions (Fase 5) — Admin Panel Lengkap

### 1. Dashboard Utama Admin (`/ukm/admin`)
*   **Pusat Kendali Admin**: Menjadi landing index utama untuk akun ber-role `admin`. Menyajikan statistik ringkas secara real-time: jumlah member aktif, total sesi & sesi `published`, serta pengumuman aktif vs total pengumuman.
*   **Navigasi Modul Kartu**: Menggabungkan 4 modul utama admin dalam kartu visual yang konsisten:
    1. **Kelola Anggota** (`/ukm/admin/members`)
    2. **Kelola Sesi Mingguan** (`/ukm/admin/sessions`)
    3. **Kelola Pengumuman & Quiz** (`/ukm/admin/announcements`)
    4. **Kelola Competition** (`/competition`)

### 2. Manajemen Pengumuman & Quiz (`/ukm/admin/announcements`)
*   **CRUD Lengkap**: Server Actions (`getAdminAnnouncements`, `createAnnouncement`, `updateAnnouncement`, `toggleAnnouncementActive`, `deleteAnnouncement`) mengelola isi tabel `announcements`.
*   **Pembaruan Real-Time & Revalidasi**: Menggunakan `revalidatePath` untuk memperbarui secara otomatis tampilan di `/ukm/admin/announcements`, `/ukm/admin`, dan `/ukm/dashboard`.
*   **UI Management**: Komponen Client `AnnouncementManager.tsx` menyediakan pencarian, filter status aktif/non-aktif, form tambah/edit modal, quick toggle status, serta konfirmasi hapus.

### 3. Proteksi Rute & Navigasi Terkonsolidasi
*   **Proxy Protection (`src/proxy.ts`)**: Rute `/ukm/admin` dan seluruh sub-rutenya (`/ukm/admin/*`) diproteksi proxy agar pengguna yang belum login diarahkan ke `/ukm/login`.
*   **Server Component Protection**: Setiap halaman admin memanggil `verifyAdmin()`. Jika diakses oleh akun dengan `role !== 'admin'`, pengguna otomatis di-redirect ke `/ukm/dashboard`.
*   **Navigasi Terkonsolidasi**: Di navbar `/ukm/dashboard`, tombol-tombol admin dikonsolidasikan menjadi satu tombol utama **"Admin Panel"** (`/ukm/admin`). Seluruh halaman admin menggunakan breadcrumbs terpadu yang dapat kembali ke Admin Panel.

---

## Design Decisions (Fase 6) — Kalender Visual Competition + Polish & Responsive

### 1. Database Schema (`competitions.reg_open_date`)
Disediakan migration SQL di [`scripts/migration-fase6-reg-open-date.sql`](file:///Users/davenieljessondjiwandana/Projects/UCDS/scripts/migration-fase6-reg-open-date.sql):

```sql
ALTER TABLE public.competitions 
  ADD COLUMN IF NOT EXISTS reg_open_date text;
```

### 2. Kalender Visual Competition (`/competition`)
*   **Default Display View**: Halaman `/competition` secara default menampilkan **Kalender Visual** (`viewMode = 'calendar'`). Pengguna dapat mengalihkan ke tampilan list (`viewMode = 'list'`) lewat toggle switcher bar.
*   **Smart Default Month Logic**: Kalender otomatis mendeteksi event mendatang terdekat (berdasarkan tanggal paling awal `reg_open_date || date_start >= TODAY`). Kalender langsung terbuka pada bulan/tahun event terdekat tersebut. Jika tidak ada event mendatang, fallback ke bulan saat ini.
*   **Penanda Visual Milestones**:
    - 🟢 **Mulai Registrasi (`reg_open_date`)**: Penanda hijau.
    - 🔴 **Deadline Registrasi (`reg_deadline`)**: Penanda amber/merah.
    - 🔵 **Hari-H Event (`date_start` s/d `date_end`)**: Penanda biru untuk rentang pelaksanaan event.
*   **Preview Drawer & Detail**: Mengklik tanggal yang memiliki event akan membuka drawer/popover preview ringkas di bawah kalender, lengkap dengan tombol direct link ke halaman detail `/competition/[id]`.
*   **Empty Month Handling**: Jika bulan yang dipilih tidak memiliki event/registrasi, kalender menampilkan pesan wajar dan tombol pintas ke event terdekat.

### 3. Polish & Responsivitas Layout
*   **Grid Kalender Mobile**: Tanggal grid kalender dikosongkan secara fleksibel dengan badge angka ringkas di layar kecil, serta indikator titik visual tanpa membuat overflow horizontal.
*   **Form Admin Modal**: `CompetitionModal.tsx` diperbarui untuk mendukung input tanggal mulai registrasi (`Mulai Registrasi`).
*   **Aksesibilitas & Touch Targets**: Tombol dan link di seluruh rute utama (Splash, Competition, Login, Register, Dashboard, Admin) disesuaikan dengan area sentuh minimal 44px dan warna kontras tinggi sesuai Design System.

---

## Migrasi Konten Legacy (`legacy/index.html` → Splash Page `/`)

### Ringkasan Migrasi
Seluruh konten informasi dari website UCDS lama (`legacy/index.html`) telah dipindahkan ke Splash Page (`/`) baru di `src/app/page.tsx`. Desain visual baru dipertahankan — hanya konten/informasinya yang dimigrasi.

### Konten yang Berhasil Dipindahkan

| Section Legacy | Section Baru di Splash Page | Status |
|---|---|---|
| Hero tagline & subtitle | Hero Section (sudah ada, diperkaya teks asli legacy) | ✅ |
| Sejarah UCDS (didirikan 2016) | Section **About Us & History** | ✅ |
| Nilai Utama (Critical Thinking, Teamwork, Inclusivity) | Section **About** — 3 kartu nilai | ✅ |
| Nama & jabatan 8 pengurus | Section **Leadership Team** (8 kartu, slot foto disiapkan) | ✅ — ⏳ Foto |
| Program Kerja (5 program) | Section **Activities & Training** | ✅ |
| Jadwal latihan (Rabu 18:00 Room A201) | Kartu program **Weekly Meetings** | ✅ |
| Special Leagues (Agora/Socratic/Aristotle) | Kartu program **Special Leagues** | ✅ |
| UCDC & Partnerships | Kartu program masing-masing | ✅ |
| Prestasi (3 turnamen) | Section **Achievements & Highlights** — 3 kartu prestasi | ✅ |
| Member Spotlight (Aisyah Aurelia) | Kartu Spotlight di section Achievements | ✅ |
| Blog post (BP Whip Mistakes) | Kartu Blog di section Achievements | ✅ |
| Galeri foto turnamen/award | Slot galeri kosong di section Achievements | ⏳ Menunggu foto |
| Sumber Daya (4 resources) | Section **Resources & Materials** | ✅ |
| FAQ Newcomers (3 pertanyaan) | Section **FAQ & Membership** | ✅ |
| Manfaat keanggotaan & CTA join | Section **FAQ** — CTA daftar ke `/ukm/register` | ✅ |
| Email resmi `ukm.ucds@ciputra.ac.id` | Section Contact + Footer | ✅ |
| Lokasi Ruang A201, Universitas Ciputra | Section Contact + Footer | ✅ |
| Instagram `@uc_debatesociety` | Section Contact — Social Media links | ✅ |
| Facebook Page | Section Contact — Social Media links | ✅ |
| TikTok `@uc_debatecomp` | Section Contact — Social Media links | ✅ |
| Google Maps embed Universitas Ciputra Surabaya | Section Contact — Maps embed | ✅ |
| Hero foto collage (3 foto) | Slot foto kosong di bawah Hero | ⏳ Menunggu foto |

### ⏳ Slot Foto yang Menunggu Kiriman dari User

Berikut file gambar yang perlu dikirimkan dan disimpan ke folder `public/images/`:

| File Target | Deskripsi | Posisi di Halaman |
|---|---|---|
| `public/images/hero-left-1.jpg` | Foto aktivitas meeting UCDS | Hero — Collage foto |
| `public/images/hero-left-2.jpg` | Foto speaker/member presentasi | Hero — Collage foto |
| `public/images/hero-left-3.jpg` | Foto member presenting | Hero — Collage foto |
| `public/images/leader-1.jpg` | Foto Angela Intan (President) | Section Leadership |
| `public/images/leader-2.jpg` | Foto Aisyah Aurelia (Vice President) | Section Leadership |
| `public/images/leader-3.jpg` | Foto Mario Ruby (Secretary) | Section Leadership |
| `public/images/leader-4.jpg` | Foto Hanzelius (Treasurer) | Section Leadership |
| `public/images/leader-5.jpg` | Foto Angeline Budiono (Head of Training) | Section Leadership |
| `public/images/leader-6.jpg` | Foto Joshua Alden (Head of Competition) | Section Leadership |
| `public/images/leader-7.jpg` | Foto Mikayla Christiy (Publication & Editor) | Section Leadership |
| `public/images/leader-8.jpg` | Foto Devon (Public Relation) | Section Leadership |
| `public/images/ach-1.jpg` | Foto turnamen/award 1 | Section Achievements — Galeri |
| `public/images/ach-2.jpg` | Foto finals/turnamen 2 | Section Achievements — Galeri |
| `public/images/ach-3.jpg` | Foto award/penghargaan 3 | Section Achievements — Galeri |

> **Catatan implementasi**: Setelah foto diterima, ganti slot `<img>` (saat ini berupa kotak dashed dengan label TODO) dengan tag `<img src="/images/xxx.jpg" alt="...">` di `src/app/page.tsx`. Tidak perlu perubahan struktur — slot sudah disiapkan di posisi yang tepat.

### Konten yang Sengaja Tidak Dipindahkan

| Item Legacy | Alasan Tidak Dipindahkan |
|---|---|
| Form pendaftaran inline (HTML form dengan `alert()`) | Digantikan dengan tombol CTA ke `/ukm/register` yang lebih proper dengan autentikasi Supabase |
| Navbar anchor-links saja (tanpa link ke halaman lain) | Digantikan sticky navbar baru dengan navigasi lengkap termasuk Competition & UKM Portal |
| Footer minimal satu kolom | Digantikan footer 4-kolom yang lebih informatif dengan link-link yang relevan |
| Google Calendar sync link (generic) | Link ini generik dan tidak ada kalender UCDS yang dikonfigurasi; Events sekarang dikelola di `/competition` |

---

## Design Decisions (Fase 4e) — Revisi Sistem Rolling: Berbasis Tim & 2-Lapis

### 1. Perubahan Pemahaman Arsitektur fundamental
Sebelumnya (Fase 4b-4d), role BP (`OG`, `OO`, `CG`, `CO`) di-assign secara **langsung ke tiap individu anggota**. Mulai Fase 4e, arsitektur dirombak menjadi **2 Lapis**:

1. **LAPIS 1 — Rolling Role per TIM (Berlaku Setiap Minggu)**:
   - Anggota dikelompokkan ke dalam **TIM tetap** (`teams` table). Keanggotaan tim tidak berubah-ubah tiap minggu.
   - Admin mengatur keanggotaan tim secara manual via dropdown di `/ukm/admin/members`.
   - Sebuah tim diikutsertakan dalam rolling jika **≥1 anggotanya berstatus `present`** pada `session_attendance` sesi tersebut.
   - Sistem melakukan pemerataan role BP di level **TIM** (melacak frekuensi histori tim mendapat tiap role, ditambah bonus diversitas dari role tim sesi sebelumnya).

2. **LAPIS 2 — Representative Individu (Khusus Sesi SPARRING)**:
   - Dari seluruh anggota `present` di tim-tim yang mendapat role sama, dipilih **1 representative** per role untuk maju sparring.
   - Pemilihan menggunakan **Weighted-Random Pick** berdasarkan:
     - **Pemerataan Karir**: anggota dengan histori representative tersedikit (lintas seluruh sesi) berpeluang tertinggi.
     - **Penalti Recency**: anggota yang menjadi representative pada sesi sparring **paling terakhir** langsung diberikan penalti skor maksimal (+50.000) sehingga berada di prioritas paling bawah.

### 2. Database Schema (Migration Script `scripts/migration-fase4e-teams-rolling.sql`)

```sql
-- 1. Tabel teams baru
CREATE TABLE public.teams (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 2. FK team_id di members
ALTER TABLE public.members ADD COLUMN team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL;

-- 3. Backup role_assignments lama
CREATE TABLE public.role_assignments_legacy AS SELECT * FROM public.role_assignments;

-- 4. Ubah role_assignments: ganti member_id -> team_id
DELETE FROM public.role_assignments;
ALTER TABLE public.role_assignments DROP COLUMN member_id, DROP COLUMN is_representative;
ALTER TABLE public.role_assignments ADD COLUMN team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE;
ALTER TABLE public.role_assignments ADD CONSTRAINT uq_role_assignments_session_team UNIQUE (session_id, team_id);

-- 5. Tabel session_representatives untuk perwakilan sparring
CREATE TABLE public.session_representatives (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id   uuid NOT NULL REFERENCES public.weekly_sessions(id) ON DELETE CASCADE,
  role         text NOT NULL,
  member_id    uuid NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  created_at   timestamptz DEFAULT now(),
  UNIQUE (session_id, role)
);
```

### 3. Pembaruan UI & Modul Admin
- **Halaman Admin Members (`/ukm/admin/members`)**: Dilengkapi panel **Kelola Tim** (CRUD tim: Tambah, Rename, Hapus) dan dropdown pemilih tim di setiap baris anggota, serta filter berdasarkan tim.
- **Halaman Admin Sesi (`/ukm/admin/sessions`)**: Rolling preview menampilkan kartu role berisi **Tim** dan daftar anggota tim. Untuk sesi sparring, tersedia banner & dropdown pemilih representative per role.
- **Dashboard Member (`/ukm/dashboard`)**: Menampilkan nama tim member, role tim minggu ini, daftar anggota se-tim, serta tim lain yang berada di role sama. Jika member terpilih sebagai representative sparring, banner keemasan kebanggaan (*"⭐ Kamu Maju Sparring Minggu Ini!"*) akan muncul.

---

## Design Decisions (Fase 4f) — Role Team Leader / Mentor + Quick Attendance

### 1. Karakteristik & Alur Kerja Role `team_leader`
- **Tiga Hierarki Role (`profiles.role`)**: `'member'`, `'team_leader'`, dan `'admin'`.
- **Penugasan Tim (`teams.leader_id`)**: Setiap `team_leader` memimpin TEPAT 1 tim.
- **Partisipasi Opsional**: Seorang `team_leader` dapat pula terdaftar sebagai partisipan aktif di tabel `members` (dengan `team_id` tim yang sama yang ia pimpin) jika ikut serta dalam sparring/rolling.
- **Akses Dashboard**: Akun `team_leader` tetap memiliki akses penuh ke `/ukm/dashboard` layaknya member biasa (dengan tambahan tombol pintas `📋 Input Absensi Tim` di navbar).

### 2. Halaman Absensi Khusus `/ukm/leader/attendance`
- **Proteksi Akses**: Hanya dapat diakses pengguna ber-role `team_leader` (dibatasi oleh middleware proxy & route guard server-side).
- **Cakupan Presensi (RLS Isolated)**: Hanya menampilkan anggota aktif dari tim yang dipimpinnya.
- **Tombol Pintas Bulk**: **"Tandai Semua Hadir"** untuk mengubah status seluruh anggota tim menjadi `present` sekaligus.
- **3-State Toggle Pill**: Melakukan toggle status individual per anggota (`Pending` → `Hadir` → `Absen` → `Pending`).

### 4. Perluasan Akses: Randomize Representative untuk Role Timnya
- **Akses Berbasis Validasi Server**: Pada rute `/ukm/leader/attendance` untuk sesi `sparring` `draft`, ditampilkan kartu **Perwakilan Sparring Role** berisi nama role tim milik leader tersebut beserta representative terpilih.
- **Tombol `🎲 Acak Ulang Perwakilan ([ROLE])`**: Memicu Server Action `rerandomizeTeamLeaderRepresentative`.
- **Aturan & Pembatasan Ketat**:
  - Pool kandidat tetap mengikuti aturan Lapis 2 (seluruh anggota `present` dari SEMUA tim yang mendapat role tersebut).
  - Validasi server-side memastikan `team_leader` HANYA dapat memicu acak ulang untuk **role yang memang didapatkan oleh timnya sendiri** pada sesi tersebut. Jika mencoba mengacak role lain, server akan menolak dengan error `Unauthorized`.
  - Hanya dapat diubah apabila sesi masih berstatus `'draft'`.



