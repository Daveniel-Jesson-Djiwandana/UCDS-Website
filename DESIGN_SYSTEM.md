# Design System: UCDS Website v2 — "Organic Argument"

Dokumen ini mendefinisikan sistem desain visual untuk website Universitas Ciputra Debate Society (UCDS). Semua komponen UI harus mengikuti tokens dan CSS variables di bawah ini untuk konsistensi dan skalabilitas.

Filosofi desain ini meninggalkan estetika "AI-generated generic" menuju desain yang **berkarakter organik dan manusiawi**: asimetris, hangat, editorial — dengan sentuhan elemen hand-drawn yang memberi kepribadian visual unik kepada UCDS.

---

## 1. Filosofi Desain

- **Warm Editorial**: Layaknya majalah opini atau zine debat — bukan laporan korporat.
- **Human Touch**: Garis coretan tangan, sparkle dekoratif, dan efek polaroid memberi rasa "dibuat manusia, bukan mesin".
- **Berani & Kontras**: Warna aksen vivid coral & royal blue — bukan pastel lemah.
- **Asimetris by Design**: Layout yang tidak simetri sempurna adalah fitur, bukan bug.
- **Microcopy Berkarakter**: Setiap teks CTA dan heading punya nada suara UCDS yang khas — energik, tegas, dan berbasis Bahasa Indonesia.

---

## 2. Palet Warna

Semua warna didefinisikan sebagai CSS variables di `src/app/globals.css` dan dimapping ke Tailwind CSS `@theme`.

### Background Colors
| Token | Variable | Hex | Deskripsi |
| :--- | :--- | :--- | :--- |
| `bg-main` | `--bg-main` | `#FAF8F5` | Kanvas utama — warm organic linen (bukan putih steril) |
| `bg-surface` | `--bg-surface` | `#FFFDF9` | Background kartu/kontainer yang bersih |
| `bg-surface-warm` | `--bg-surface-warm` | `#F4EFE6` | Alternate section background — krem hangat muted |

### Foreground (Teks) Colors
| Token | Variable | Hex | Deskripsi |
| :--- | :--- | :--- | :--- |
| `fg-primary` | `--fg-primary` | `#18181B` | Teks utama — deep charcoal ink, kontras tinggi |
| `fg-secondary` | `--fg-secondary` | `#4B5563` | Body copy — slate graphite |
| `fg-muted` | `--fg-muted` | `#9CA3AF` | Metadata, label muted, inactive |

### UCDS Brand Blue (Anchor)
| Token | Variable | Hex | Deskripsi |
| :--- | :--- | :--- | :--- |
| `brand-primary` | `--brand-primary` | `#2563EB` | UCDS Royal Blue — logika, struktur, otoritas |
| `brand-primary-deep` | `--brand-primary-deep` | `#1E3A8A` | Deep Navy — emphasis background, header gelap |
| `brand-primary-hover` | `--brand-primary-hover` | `#1D4ED8` | Hover state blue |
| `brand-primary-light` | `--brand-primary-light` | `#EFF6FF` | Latar biru lembut untuk badge/alert |

### Warm Coral Accent (Energi & CTA)
| Token | Variable | Hex | Deskripsi |
| :--- | :--- | :--- | :--- |
| `brand-accent` | `--brand-accent` | `#FF5E36` | Vivid Sunset Coral — CTA utama, highlight bold |
| `brand-accent-hover` | `--brand-accent-hover` | `#E84B25` | Coral hover |
| `brand-accent-light` | `--brand-accent-light` | `#FFF2EE` | Latar coral lembut |

### Yellow Highlight (Energi & Dekoratif)
| Token | Variable | Hex | Deskripsi |
| :--- | :--- | :--- | :--- |
| `brand-yellow` | `--brand-yellow` | `#FACC15` | Sunshine Yellow — washi tape, highlight kata, sparkle |
| `brand-yellow-light` | `--brand-yellow-light` | `#FEFCE8` | Latar kuning ultra-lembut |

### Teal Secondary (Adjudicator / Portal UKM)
| Token | Variable | Hex | Deskripsi |
| :--- | :--- | :--- | :--- |
| `brand-teal` | `--brand-teal` | `#0D9488` | Deep Warm Teal — portal UKM, adjudicator |
| `brand-teal-hover` | `--brand-teal-hover` | `#0F766E` | Teal hover |
| `brand-teal-light` | `--brand-teal-light` | `#F0FDFA` | Latar teal lembut |

### Borders
| Token | Variable | Hex | Deskripsi |
| :--- | :--- | :--- | :--- |
| `border-main` | `--border-main` | `#E5E0D8` | Border netral hangat umum |
| `border-ink` | `--border-ink` | `#18181B` | Border gelap tebal — frame polaroid, aksen tegas |
| `border-warm` | `--border-warm` | `#D6CFC4` | Border warm secondary |

---

## 3. Tipografi

Dimuat via Next.js `next/font/google`:

- **Display Font (`font-display`):** `Plus Jakarta Sans` (weights: 400, 500, 600, 700, 800) — Geometrik modern berkarakter, letterform punchy dan tegas. Digunakan untuk semua headline dan UI label.
- **Handwritten Font (`font-handwritten`):** `Caveat` (weights: 400, 500, 600, 700) — Gaya tulisan tangan natural untuk **penekanan 1-2 kata kunci** dalam headline (bukan untuk blok teks panjang).
- **Body Font (`font-body`):** `Inter` (weights: 300, 400, 500, 600, 700) — Bersih dan sangat nyaman dibaca untuk body copy dan UI detail.

### Skala Tipografi
| Level | Tailwind Class | Keterangan |
| :--- | :--- | :--- |
| Hero Display | `font-display font-extrabold text-5xl sm:text-6xl md:text-7xl tracking-tight` | H1 hero utama |
| Handwritten Accent | `font-handwritten text-5xl sm:text-6xl md:text-7xl` | 1 kata kunci dalam H1 |
| Section Title | `font-display font-bold text-3xl sm:text-4xl tracking-tight` | H2 section |
| Card Title | `font-display font-bold text-xl` | H3 card/item |
| Body | `font-body font-normal text-base leading-relaxed` | Body copy standar |
| Metadata/Label | `font-body font-medium text-sm text-fg-muted` | Metadata, eyebrow kecil |
| Eyebrow Tag | `font-display font-bold text-xs uppercase tracking-widest` | Section label atas |

---

## 4. Sistem Elemen Hand-Drawn (Organic Accents)

Seluruh elemen dekoratif organik ada di `src/components/handdrawn/Doodles.tsx` sebagai inline SVG components. Tidak ada dependency gambar eksternal.

### Komponen Tersedia
| Komponen | Deskripsi | Penggunaan Utama |
| :--- | :--- | :--- |
| `<SparkleDoodle />` | Bintang 4-point bergaya coretan tangan | Floating di sekitar headline hero |
| `<CurvedArrow />` | Panah melengkung bergaya coretan tangan | Pointing ke tombol CTA |
| `<HandwrittenUnderline />` | Garis coretan tangan | Di bawah kata kunci headline |
| `<CircleDoodle />` | Lingkaran coretan tangan | Mengelilingi ikon atau angka |
| `<DebateMotifEmblem />` | Emblem "Bubble-Clash" — dua speech bubble + sparkle | Motif berulang identitas UCDS |
| `<WashiTape />` | Strip selotip transparan kuning | Tempel di sudut foto/polaroid |

### Penggunaan yang Benar
- **Gunakan dengan sparingly**: max 3–4 elemen dekoratif per section — jangan overcrowd.
- **Elemen dekoratif harus `pointer-events-none`** dan tidak menghalangi konten interaktif.
- **Animasikan dengan ringan**: `animate-float`, `animate-spin-slow` untuk kesan organik.
- **Warna doodle**: Gunakan `var(--brand-accent)` atau `var(--brand-yellow)` untuk doodle — bukan warna abu/netral.

---

## 5. Efek Polaroid & Washi Tape

### Class `.polaroid`
```
background: white;
border: 2px solid var(--border-ink);
box-shadow: var(--shadow-polaroid-val);
padding: 10px 10px 28px 10px;  /* lebih besar di bawah untuk label */
```

### Class `.washi-tape-top`
Dipakai sebagai `::before` atau child div di atas kartu polaroid:
```
position: absolute;
top: -10px;
left: 50%;
transform: translateX(-50%) rotate(-2deg);
background: rgba(250, 204, 21, 0.65);  /* yellow transparent */
width: 48px; height: 18px;
```

### Rotasi/Tilt
Foto leadership dan achievement cards menggunakan rotasi ringan:
- `rotate-[-2deg]` / `rotate-[2deg]` / `rotate-[-1.5deg]` etc.
- Hover: `hover:rotate-0 hover:scale-[1.02]` untuk interaksi.

---

## 6. Layout & Komposisi

### Prinsip Asimetri
- **Hero Section**: 60/40 split (teks dominan kiri, visual komposit kanan — bukan center).
- **Cards**: Boleh berbeda ukuran minor, tidak harus identik.
- **Hindari**: Grid simetris sempurna yang monoton.

### Spacing
- Section padding: `py-20 md:py-28`
- Container: `max-w-6xl mx-auto px-6 sm:px-8`
- Gap grid: `gap-6` atau `gap-8`

### Border Radius
- Cards utama: `rounded-3xl` (24px)
- Badge/pill kecil: `rounded-full`
- Tombol: `rounded-2xl` atau `rounded-full` (untuk CTA besar)
- Polaroid: border `2px solid var(--border-ink)` + `rounded-none` (foto asli kaku)

---

## 7. Motion & Interaksi

| Pattern | Class / Spec | Keterangan |
| :--- | :--- | :--- |
| Standard transition | `transition-all duration-300 ease-out` | Default semua elemen interaktif |
| Card hover lift | `hover:-translate-y-2 hover:shadow-[0_20px_60px...]` | Portal cards, feature cards |
| Button hover scale | `hover:scale-[1.03] active:scale-[0.97]` | CTA buttons |
| Polaroid hover | `hover:rotate-0 hover:scale-[1.02]` | Foto tilt items |
| Doodle float | `animate-float` (6s loop) | Sparkle dan elemen dekoratif |
| Doodle spin | `animate-spin-slow` (12s loop) | Star/emblem berputar perlahan |
| Focus ring | `focus:ring-2 focus:ring-brand-primary/50` | Semua interactive elements |

---

## 8. Microcopy & Nada Suara (Tone of Voice)

Semua teks CTA dan heading harus dalam **Bahasa Indonesia** — energik, tegas, dan berkarakter UCDS. Hindari template generic. Terminologi debat teknis (motion, speaker, sparring, BP) boleh tetap Inggris karena sudah lazim.

### Contoh Tone
| ❌ Generic | ✅ UCDS Character |
| :--- | :--- |
| "Get Started" | "Mulai Berargumen →" |
| "Learn More" | "Jelajahi UCDS" |
| "Join Us" | "Bergabung Sekarang" |
| "Our Team" | "Tim yang Mendebat" |
| "Contact Us" | "Hubungi Kami" |
| "About Us" | "Kisah & Jati Diri Kami" |
| "Achievements" | "Terbukti di Arena" |
| "FAQ" | "Tanpa Basa-Basi" |
