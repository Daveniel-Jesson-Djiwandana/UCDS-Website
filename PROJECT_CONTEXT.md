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
- [ ] Fase 2: Supabase Integration & Auth / Role System (Belum Dikerjakan)
- [ ] Fase 3: UKM UCDS Member Dashboard & Home League System (Belum Dikerjakan)
- [ ] Fase 4: Admin Controls & Management (Belum Dikerjakan)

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
