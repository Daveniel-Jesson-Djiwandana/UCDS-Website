import Link from 'next/link';
import type { Metadata } from 'next';
import SplashCard from '@/components/SplashCard';
import {
  SparkleDoodle,
  SmallSparkle,
  CurvedArrow,
  HandwrittenUnderline,
  DebateMotifEmblem,
  WashiTape,
} from '@/components/handdrawn/Doodles';

export const metadata: Metadata = {
  title: 'Universitas Ciputra Debate Society | UCDS',
  description:
    'Portal resmi Universitas Ciputra Debate Society (UCDS) — Tempat Argumen Berbicara. Aktivitas, prestasi, event, sumber belajar, dan cara bergabung.',
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────

function TrophyIcon() {
  return (
    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-1a2 2 0 00-2-2H6a2 2 0 00-2 2v1a2 2 0 002 2zM6 7H4a2 2 0 00-2 2v1a2 2 0 002 2h2M18 7h2a2 2 0 012 2v1a2 2 0 01-2 2h-2M6 7V5a2 2 0 012-2h8a2 2 0 012 2v2M6 7h12" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

// ─── Leadership Team Data ─────────────────────────────────────────────────────
// Rotasi ringan per kartu untuk efek tempel asimetris
const TILT = ['-rotate-[1.5deg]', 'rotate-[1deg]', '-rotate-[0.8deg]', 'rotate-[1.8deg]', '-rotate-[1.2deg]', 'rotate-[0.7deg]', '-rotate-[1.6deg]', 'rotate-[1.3deg]', '-rotate-[0.9deg]', 'rotate-[1.1deg]'];

const LEADERS = [
  { name: 'Maria Joyceline Honesty', role: 'President', imgSlot: '/images/Joy.jpg' },
  { name: 'Daveniel Jesson Djiwandana', role: 'Vice President', imgSlot: '/images/Jesson.jpg' },
  { name: 'Aizzuwaria Septi Ali', role: 'Secretary', imgSlot: '/images/Aizz.jpg' },
  { name: 'Alleece Marvina Angdito', role: 'Treasurer', imgSlot: '/images/Alleece.jpg' },
  { name: 'Matthew Alexsandro Calvin Jhuennaidi', role: 'Head of Competition', imgSlot: '/images/Matthew.jpg' },
  { name: 'Bianca Christy', role: 'Head of PR & Creative Direction', imgSlot: '/images/Bianca.jpg' },
  { name: 'Graciella Jeanifer Kurniawan', role: 'Secretary 2', imgSlot: '/images/Graciella.jpg' },
  { name: 'Vanya Aurelia Ang', role: 'Treasurer 2', imgSlot: '/images/Vanya.jpg' },
  { name: 'Chelsea Natasya', role: 'Competition Division', imgSlot: '/images/Chelsea.jpg' },
  { name: 'Laura Agnes', role: 'Design Division', imgSlot: '/images/Laura.jpg' },
];

// ─── Programs Data ────────────────────────────────────────────────────────────
const PROGRAMS = [
  {
    title: 'Rapat Mingguan',
    description: 'Setiap Rabu, 18:00 di Ruang A201. Format rotasi antara drill BP, case file, dan latihan rebuttal.',
    icon: '🗓️',
    tag: 'Rutin',
    tagColor: '#FF5E36',
  },
  {
    title: 'Program Pelatihan',
    description: 'Workshop, latihan debat, dan pelatihan adjudicator untuk semua level — dipandu oleh anggota senior dan alumni coach.',
    icon: '📚',
    tag: 'Training',
    tagColor: '#2563EB',
  },
  {
    title: 'Liga Internal',
    description: 'Agora (pemula), Socratic (menengah), dan Aristotle (lanjutan). Berbasis perkembangan kemampuan dengan umpan balik terstruktur.',
    icon: '🏆',
    tag: 'Liga',
    tagColor: '#0D9488',
  },
  {
    title: 'UCDC',
    description: 'UCDC adalah kompetisi debat yang kami selenggarakan setiap tahun, baik skala internasional maupun nasional.',
    icon: '🌐',
    tag: 'Kompetisi',
    tagColor: '#FF5E36',
  },
  {
    title: 'Kemitraan',
    description: 'Kami berkolaborasi dengan sekolah, universitas, dan debate society lainnya untuk scrim, klinik debat, dan turnamen bersama.',
    icon: '🤝',
    tag: 'Kolaborasi',
    tagColor: '#FACC15',
  },
];

// ─── Resources Data ───────────────────────────────────────────────────────────
const RESOURCES = [
  { title: "Panduan Pemula", desc: 'Primer ringkas tentang speech, struktur debat, dan cara flowing.', linkText: 'Unduh PDF' },
  { title: 'Rekaman Debat', desc: 'Debat model dan contoh speech dari anggota aktif.', linkText: 'Tonton Playlist' },
  { title: 'Format Debat', desc: 'Aturan BP, WSDC, dan format lainnya.', linkText: 'Baca Aturan' },
  { title: 'Daftar Bacaan', desc: 'Buku & artikel rekomendasi tentang retorika dan argumentasi.', linkText: 'Lihat Daftar' },
];

export default function SplashPage() {
  return (
    <main className="relative min-h-screen bg-[#FAF8F5] flex flex-col">

      {/* ─── TOP NAVBAR ─── */}
      <nav className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b-2 border-[#18181B]/8">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group" aria-label="UCDS Home">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#18181B]/15 bg-white flex items-center justify-center shadow-sm group-hover:border-[#FF5E36] transition-colors duration-300">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/Logo UCDS 2027.jpeg"
                alt="Logo UCDS"
                className="w-full h-full object-contain p-0.5"
              />
            </div>
            <span className="font-display font-extrabold text-[#18181B] text-sm tracking-wide">UCDS</span>
            <SmallSparkle size={12} color="#FF5E36" className="opacity-60" />
          </Link>

          {/* Nav links */}
          <div className="hidden lg:flex items-center gap-6 text-xs font-display font-semibold text-[#4B5563]">
            {[
              { href: '#tentang', label: 'Tentang' },
              { href: '#program', label: 'Program' },
              { href: '#kepengurusan', label: 'Kepengurusan' },
              { href: '#prestasi', label: 'Prestasi' },
              { href: '#sumber-belajar', label: 'Sumber Belajar' },
              { href: '#faq', label: 'FAQ' },
              { href: '#kontak', label: 'Kontak' },
            ].map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="hover:text-[#18181B] transition-colors duration-200 hover:underline underline-offset-4 decoration-[#FF5E36]/60 decoration-2"
              >
                {label}
              </a>
            ))}
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2">
            <Link
              href="/competition"
              className="px-3.5 py-2 rounded-full border-2 border-[#18181B]/20 text-[#18181B] font-display font-bold text-xs hover:border-[#18181B] transition-all duration-200"
            >
              Kompetisi
            </Link>
            <Link
              href="/ukm"
              className="px-3.5 py-2 rounded-full bg-[#18181B] text-white font-display font-bold text-xs hover:bg-[#FF5E36] transition-all duration-300 shadow-sm"
            >
              Portal UKM
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── SECTION 1: HERO — Asimetris 60/40 ─── */}
      <section className="relative z-10 w-full overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-16 pb-12 lg:pb-20">
          <div className="flex flex-col lg:flex-row lg:items-center gap-12 lg:gap-8">

            {/* Left column — 60% / dominant */}
            <div className="flex-[3] space-y-6 relative">

              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2">
                <SmallSparkle size={14} color="#FF5E36" />
                <span className="font-display font-bold text-[10px] uppercase tracking-[0.2em] text-[#4B5563]">
                  Universitas Ciputra · Surabaya — Tempat Argumen Berbicara
                </span>
              </div>

              {/* Main headline */}
              <div className="relative">
                <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-extrabold text-[#18181B] tracking-tight leading-[1.05]">
                  Tempat Ide{' '}
                  <span className="relative inline-block">
                    <span className="font-handwritten font-bold" style={{ color: '#FF5E36' }}>
                      Bertarung
                    </span>
                    <HandwrittenUnderline
                      width={200}
                      color="#FACC15"
                      className="absolute -bottom-2 left-0"
                    />
                  </span>
                  {' '}Argumen.
                </h1>

                {/* Floating sparkle doodles around headline */}
                <SparkleDoodle
                  size={32}
                  color="#FF5E36"
                  className="absolute -top-4 -right-2 lg:right-8 animate-float opacity-70"
                />
                <span className="absolute bottom-0 -left-4" style={{ animationDelay: '2s' }}>
                  <SparkleDoodle size={20} color="#FACC15" className="animate-float opacity-60" />
                </span>
              </div>

              {/* Sub-headline */}
              <p className="font-body text-lg sm:text-xl text-[#4B5563] leading-relaxed max-w-xl">
                Bergabunglah untuk menjelajahi seni debat sembari mengasah kemampuan berpikir kritis dan berbicara di depan umum — melalui workshop, liga internal, dan kompetisi seru.
              </p>

              {/* CTA row + curved arrow pointing to primary CTA */}
              <div className="flex items-start gap-4 pt-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <a
                    href="#tentang"
                    id="cta-jelajahi"
                    className="px-6 py-3 rounded-full border-2 border-[#18181B] text-[#18181B] font-display font-bold text-sm hover:bg-[#18181B] hover:text-white transition-all duration-300 hover:scale-[1.03] active:scale-[0.97]"
                  >
                    Jelajahi UCDS
                  </a>
                  <Link
                    href="/ukm/register"
                    id="cta-gabung"
                    className="px-6 py-3 rounded-full bg-[#FF5E36] text-white font-display font-bold text-sm hover:bg-[#E84B25] transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.03] active:scale-[0.97]"
                  >
                    Bergabung Sekarang →
                  </Link>
                </div>

                {/* Curved arrow annotation pointing to primary CTA */}
                <div className="hidden sm:flex flex-col items-center -mt-1 ml-1 relative">
                  <CurvedArrow size={48} color="#FF5E36" direction="left" className="opacity-60" />
                  <span
                    className="font-handwritten text-sm text-[#FF5E36] -mt-1 whitespace-nowrap"
                    style={{ transform: 'rotate(-8deg)' }}
                  >
                    mulai di sini!
                  </span>
                </div>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-3 pt-2">
                {[
                  { icon: '🏆', text: 'Aktif sejak 2016' },
                  { icon: '🎤', text: 'Quarterfinalist Pro-AMS 2025' },
                  { icon: '⚖️', text: 'Top 3 Adjudicator Pro-AMS 2025' },
                ].map(({ icon, text }) => (
                  <div
                    key={text}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4EFE6] border border-[#E5E0D8] text-[#4B5563] font-body text-xs"
                  >
                    <span>{icon}</span>
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right column — 40% / visual composite */}
            <div className="flex-[2] relative flex items-center justify-center lg:justify-end min-h-[280px]">

              {/* UCDS Logo — main polaroid */}
              <div
                className="relative polaroid w-64 sm:w-72 -rotate-[2deg] hover:rotate-0 hover:scale-[1.02] transition-all duration-500 cursor-default"
                style={{ zIndex: 2 }}
              >
                <WashiTape width={56} className="absolute -top-3 left-1/2 -translate-x-1/2" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/Logo UCDS 2027.jpeg"
                  alt="Logo Universitas Ciputra Debate Society"
                  className="w-full object-contain rounded-sm"
                  style={{ maxHeight: 200 }}
                />
                <div className="mt-2 text-center">
                  <span className="font-handwritten text-sm text-[#4B5563]">UCDS · Since 2016</span>
                </div>
              </div>

              {/* Floating debate emblem badge */}
              <div
                className="absolute top-0 right-0 lg:-right-4 rotate-[8deg] animate-float"
                style={{ zIndex: 3, animationDelay: '1s', pointerEvents: 'none' }}
              >
                <div className="bg-[#18181B] rounded-2xl p-3 shadow-lg">
                  <DebateMotifEmblem size={40} color="#FFFDF9" accentColor="#FF5E36" />
                </div>
              </div>

              {/* Floating speech bubble quote */}
              <div
                className="absolute bottom-0 left-0 lg:-left-8 max-w-[160px] bg-[#FF5E36] text-white rounded-2xl rounded-bl-sm px-4 py-3 shadow-lg rotate-[1.5deg] animate-float"
                style={{ zIndex: 3, animationDelay: '3s', pointerEvents: 'none' }}
              >
                <p className="font-handwritten text-sm leading-snug">
                  &ldquo;Argumen terbaik lahir dari latihan&rdquo;
                </p>
              </div>

              {/* Sparkle decorations */}
              <span className="absolute top-12 left-4" style={{ animationDelay: '1.5s' }}>
                <SparkleDoodle size={24} color="#FACC15" className="animate-float opacity-80" />
              </span>
              <span className="absolute bottom-16 right-4" style={{ animationDelay: '0.5s' }}>
                <SmallSparkle size={16} color="#FF5E36" className="animate-float opacity-70" />
              </span>
            </div>
          </div>
        </div>

        {/* Organic divider wave */}
        <div className="w-full overflow-hidden leading-none" style={{ marginBottom: -2 }}>
          <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full" preserveAspectRatio="none">
            <path d="M0 20 C360 40 720 0 1080 20 C1260 30 1380 15 1440 20 L1440 40 L0 40 Z" fill="#F4EFE6" />
          </svg>
        </div>
      </section>

      {/* ─── SECTION 2: TWO-PATH PORTAL CARDS ─── */}
      <section className="relative z-10 w-full bg-[#F4EFE6] py-12 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto">

          {/* Section eyebrow */}
          <div className="flex items-center gap-3 mb-8">
            <DebateMotifEmblem size={32} color="#2563EB" accentColor="#FF5E36" />
            <span className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#4B5563]">
              Pilih Jalanmu
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <SplashCard
              href="/competition"
              label="Kalender Kompetisi"
              sublabel="Publik · Terbuka"
              description="Lihat kalender visual lomba debat, detail event, jadwal pertandingan, dan pendaftaran terbuka — tanpa perlu login."
              accent="blue"
              decorLines={true}
              icon={<TrophyIcon />}
            />
            <SplashCard
              href="/ukm"
              label="Portal UKM UCDS"
              sublabel="Anggota · Login"
              description="Area eksklusif anggota aktif UKM UCDS. Akses sistem Home League, jadwal latihan mingguan, self-checkin, dan materi khusus."
              accent="teal"
              decorLines={true}
              icon={<ShieldIcon />}
            />
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: TENTANG KAMI & NILAI INTI ─── */}
      <section id="tentang" className="relative z-10 border-t-2 border-[#E5E0D8] bg-[#FFFDF9] py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto">

          {/* Section header */}
          <div className="flex flex-col lg:flex-row lg:items-end gap-6 mb-12">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <SmallSparkle size={14} color="#FF5E36" />
                <span className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#FF5E36]">
                  Kisah &amp; Jati Diri Kami
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight">
                Sejarah, Misi{' '}
                <span className="relative inline-block">
                  &amp; Visi
                  <HandwrittenUnderline width={70} color="#FACC15" className="absolute -bottom-1 left-0" />
                </span>
              </h2>
            </div>
            <p className="font-body text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-lg">
              Didirikan pada tahun <strong>2016</strong>, Universitas Ciputra Debate Society (UCDS) bermula dari sekumpulan kecil penggemar debat dan berkembang menjadi komunitas yang dinamis — terdiri dari debater, adjudicator, dan coach. Tujuan kami adalah menumbuhkan dialog terbuka, analisis kritis, dan komunikasi yang percaya diri.
            </p>
          </div>

          {/* Core Values Grid — dengan variasi visual asimetris */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Value 1 — dengan accent bar tebal atas */}
            <div className="relative p-6 bg-[#FAF8F5] border-2 border-[#E5E0D8] rounded-3xl space-y-3 group hover:-translate-y-1 transition-all duration-300">
              <div className="absolute top-0 left-6 right-6 h-1 bg-[#FF5E36] rounded-b-full" />
              <div className="w-12 h-12 rounded-2xl bg-[#FFF2EE] flex items-center justify-center text-2xl mt-2">
                🧠
              </div>
              <h3 className="font-display font-bold text-lg text-[#18181B]">Berpikir Kritis</h3>
              <p className="font-body text-sm text-[#4B5563] leading-relaxed">
                Kami menantang asumsi dan mengevaluasi bukti — mendorong setiap anggota berpikir lebih tajam dan analitis.
              </p>
            </div>

            {/* Value 2 — slightly elevated card */}
            <div className="relative p-6 bg-[#18181B] border-2 border-[#18181B] rounded-3xl space-y-3 group hover:-translate-y-1 transition-all duration-300 -mt-0 md:-mt-4">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl">
                🤝
              </div>
              <h3 className="font-display font-bold text-lg text-white">Kerja Tim</h3>
              <p className="font-body text-sm text-white/75 leading-relaxed">
                Kami tumbuh bersama melalui umpan balik dan latihan — menang atau kalah, selalu sebagai satu tim.
              </p>
              <SparkleDoodle size={20} color="#FF5E36" className="absolute top-4 right-4 opacity-50" />
            </div>

            {/* Value 3 */}
            <div className="relative p-6 bg-[#FAF8F5] border-2 border-[#E5E0D8] rounded-3xl space-y-3 group hover:-translate-y-1 transition-all duration-300">
              <div className="absolute top-0 left-6 right-6 h-1 bg-[#FACC15] rounded-b-full" />
              <div className="w-12 h-12 rounded-2xl bg-[#FEFCE8] flex items-center justify-center text-2xl mt-2">
                🌟
              </div>
              <h3 className="font-display font-bold text-lg text-[#18181B]">Inklusivitas</h3>
              <p className="font-body text-sm text-[#4B5563] leading-relaxed">
                Semua orang diterima — tidak diperlukan pengalaman sebelumnya. Kami ada untuk dibentuk bersama.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: PROGRAM & AKTIVITAS ─── */}
      <section id="program" className="relative z-10 border-t-2 border-[#E5E0D8] bg-[#FAF8F5] py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto">

          <div className="mb-12">
            <div className="flex items-center gap-2 mb-3">
              <SmallSparkle size={14} color="#0D9488" />
              <span className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#0D9488]">
                Program Kerja
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight">
                Aktivitas &amp;{' '}
                <span className="font-handwritten" style={{ color: '#0D9488' }}>Pelatihan</span>
              </h2>
              <p className="font-body text-sm text-[#4B5563] max-w-sm pb-1">
                Rangkaian aktivitas rutin, pelatihan, dan liga internal bagi seluruh anggota UCDS.
              </p>
            </div>
          </div>

          {/* Programs grid — 3+2 asymmetric */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
            {PROGRAMS.slice(0, 3).map((p) => (
              <div
                key={p.title}
                className="group p-6 rounded-3xl bg-[#FFFDF9] border-2 border-[#E5E0D8] hover:border-[#18181B]/20 transition-all duration-300 space-y-3 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between">
                  <span className="text-3xl block">{p.icon}</span>
                  <span
                    className="font-display font-bold text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full"
                    style={{ background: `${p.tagColor}18`, color: p.tagColor, border: `1px solid ${p.tagColor}30` }}
                  >
                    {p.tag}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-[#18181B]">{p.title}</h3>
                <p className="font-body text-xs text-[#4B5563] leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PROGRAMS.slice(3).map((p) => (
              <div
                key={p.title}
                className="group p-6 rounded-3xl bg-[#FFFDF9] border-2 border-[#E5E0D8] hover:border-[#18181B]/20 transition-all duration-300 space-y-3 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between">
                  <span className="text-3xl block">{p.icon}</span>
                  <span
                    className="font-display font-bold text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full"
                    style={{ background: `${p.tagColor}18`, color: p.tagColor, border: `1px solid ${p.tagColor}30` }}
                  >
                    {p.tag}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-[#18181B]">{p.title}</h3>
                <p className="font-body text-xs text-[#4B5563] leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: KEPENGURUSAN ─── */}
      <section id="kepengurusan" className="relative z-10 border-t-2 border-[#E5E0D8] bg-[#FFFDF9] py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto">

          <div className="mb-12">
            <div className="flex items-center gap-2 mb-3">
              <SmallSparkle size={14} color="#2563EB" />
              <span className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#2563EB]">
                Tim Kami
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight mb-2">
              Kepengurusan{' '}
              <span className="font-handwritten" style={{ color: '#FF5E36' }}>2024/2025</span>
            </h2>
            <p className="font-body text-sm text-[#4B5563] max-w-xl">
              Struktur pengurus Universitas Ciputra Debate Society yang berdedikasi membimbing dan mengelola aktivitas UKM.
            </p>
          </div>

          {/* Leadership grid — polaroid tilt effect */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {LEADERS.map((leader, idx) => (
              <div
                key={idx}
                className={`group relative flex flex-col items-center text-center bg-white border-2 border-[#18181B]/8 rounded-none p-4 pb-6 
                  ${TILT[idx % TILT.length]}
                  hover:rotate-0 hover:scale-[1.04] hover:z-10 hover:shadow-[4px_8px_24px_-4px_rgba(24,24,27,0.2)]
                  transition-all duration-400 ease-out cursor-default
                  shadow-[2px_4px_12px_-2px_rgba(24,24,27,0.12)]`}
                style={{ isolation: 'isolate' }}
              >
                {/* Washi tape top */}
                <WashiTape width={40} className="absolute -top-2 left-1/2 -translate-x-1/2" />

                {/* Photo polaroid */}
                <div className="w-full aspect-square bg-[#F4EFE6] border border-[#E5E0D8] rounded-sm overflow-hidden mb-3 shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={leader.imgSlot}
                    alt={leader.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <h4 className="font-display font-bold text-xs text-[#18181B] leading-snug">
                  {leader.name}
                </h4>
                <p className="font-handwritten text-sm text-[#FF5E36] mt-0.5 leading-tight">
                  {leader.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: PRESTASI & PENCAPAIAN ─── */}
      <section id="prestasi" className="relative z-10 border-t-2 border-[#E5E0D8] bg-[#FAF8F5] py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto">

          <div className="mb-12">
            <div className="flex items-center gap-2 mb-3">
              <SmallSparkle size={14} color="#FF5E36" />
              <span className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#FF5E36]">
                Terbukti di Arena
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight mb-2">
              Kompetisi &amp;{' '}
              <span className="relative inline-block">
                Prestasi
                <HandwrittenUnderline width={110} color="#FF5E36" className="absolute -bottom-1 left-0" />
              </span>
            </h2>
            <p className="font-body text-base text-[#4B5563] leading-relaxed max-w-2xl mt-3">
              Dari scrim lokal hingga sirkuit internasional, anggota kami konsisten mencapai babak eliminasi dan menampilkan performa speaker terbaik.
            </p>
          </div>

          {/* Achievement photos — polaroid style, slightly tilted */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-10">
            <div className="group relative polaroid -rotate-[1.5deg] hover:rotate-0 hover:scale-[1.02] transition-all duration-500 cursor-default">
              <WashiTape width={52} className="absolute -top-3 left-6" rotate="1deg" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ach-1.png"
                alt="Pro-AMS Indonesia 2025 — Pencapaian Debat UCDS: Quarterfinalist"
                className="w-full object-cover"
              />
              <div className="mt-3 text-center">
                <span className="font-handwritten text-base text-[#2563EB]">🎤 Prestasi Debat</span>
              </div>
            </div>

            <div className="group relative polaroid rotate-[1deg] hover:rotate-0 hover:scale-[1.02] transition-all duration-500 cursor-default mt-0 sm:mt-8">
              <WashiTape width={52} className="absolute -top-3 right-6" rotate="-1.5deg" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ach-2.png"
                alt="Pro-AMS Indonesia 2025 — Pencapaian Adjudicator UCDS: Juara 3"
                className="w-full object-cover"
              />
              <div className="mt-3 text-center">
                <span className="font-handwritten text-base text-[#0D9488]">⚖️ Prestasi Adjudicator</span>
              </div>
            </div>
          </div>

          {/* Achievement result cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="p-5 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5E0D8] space-y-1">
              <span className="font-display font-bold text-xs text-[#2563EB]">🎤 Pro-AMS Indonesia 2025</span>
              <p className="font-body text-xs text-[#4B5563]">Quarterfinalist — Aisyah Aurelia &amp; Steven Adi S.</p>
            </div>
            <div className="p-5 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5E0D8] space-y-1">
              <span className="font-display font-bold text-xs text-[#0D9488]">⚖️ Pro-AMS Indonesia 2025</span>
              <p className="font-body text-xs text-[#4B5563]">Juara 3 Adjudicator — Devon Samuel</p>
            </div>
            <div className="p-5 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5E0D8] space-y-1">
              <span className="font-display font-bold text-xs text-[#FF5E36]">🌟 Sirkuit Internasional &amp; Nasional</span>
              <p className="font-body text-xs text-[#4B5563]">Anggota kami konsisten mencapai babak eliminasi dan masuk speaker tab.</p>
            </div>
          </div>

          {/* Spotlight cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-[#EFF6FF] border-2 border-[#BFDBFE] space-y-2 relative overflow-hidden">
              <SparkleDoodle size={24} color="#2563EB" className="absolute top-4 right-4 opacity-20" />
              <span className="font-display font-bold text-xs uppercase tracking-wider text-[#1E3A8A]">Sorotan Debater</span>
              <h4 className="font-display font-bold text-base text-[#18181B]">Aisyah Aurelia &amp; Steven Adi S.</h4>
              <p className="font-body text-xs text-[#4B5563] leading-relaxed">
                Quarterfinalist di Pro-AMS Indonesia 2025 — bukti nyata hasil latihan konsisten dan dedikasi anggota UCDS di sirkuit debat nasional.
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-[#F0FDFA] border-2 border-[#99F6E4] space-y-2 relative overflow-hidden">
              <SparkleDoodle size={24} color="#0D9488" className="absolute top-4 right-4 opacity-20" />
              <span className="font-display font-bold text-xs uppercase tracking-wider text-[#0D9488]">Sorotan Adjudicator</span>
              <h4 className="font-display font-bold text-base text-[#18181B]">Devon Samuel</h4>
              <p className="font-body text-xs text-[#4B5563] leading-relaxed">
                Juara 3 Adjudicator di Pro-AMS Indonesia 2025 — menunjukkan bahwa UCDS bukan hanya mencetak debater, tapi juga adjudicator berkualitas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 7: SUMBER BELAJAR ─── */}
      <section id="sumber-belajar" className="relative z-10 border-t-2 border-[#E5E0D8] bg-[#FFFDF9] py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto">

          <div className="mb-12">
            <div className="flex items-center gap-2 mb-3">
              <SmallSparkle size={14} color="#2563EB" />
              <span className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#2563EB]">
                Sumber Belajar
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight mb-2">
              Belajar &amp;{' '}
              <span className="font-handwritten" style={{ color: '#2563EB' }}>Berkembang</span>
            </h2>
            <p className="font-body text-sm text-[#4B5563] max-w-xl">
              Materi pembelajaran, panduan debat, dan pustaka referensi untuk mengasah kemampuan argumentasi.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {RESOURCES.map((r, idx) => (
              <div
                key={idx}
                className="group p-6 rounded-3xl bg-[#FAF8F5] border-2 border-[#E5E0D8] flex flex-col justify-between space-y-4 hover:border-[#2563EB]/30 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="space-y-2">
                  <h3 className="font-display font-bold text-base text-[#18181B]">{r.title}</h3>
                  <p className="font-body text-xs text-[#4B5563] leading-relaxed">{r.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-display font-bold text-[#2563EB] group-hover:gap-2 transition-all">
                  {r.linkText} <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 8: FAQ & KEANGGOTAAN ─── */}
      <section id="faq" className="relative z-10 border-t-2 border-[#E5E0D8] bg-[#FAF8F5] py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Left: Keanggotaan & Pendaftaran */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <SmallSparkle size={14} color="#FF5E36" />
                <span className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#FF5E36]">
                  Bergabung
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight mb-3">
                Keanggotaan &amp;{' '}
                <span className="font-handwritten" style={{ color: '#FF5E36' }}>Pendaftaran</span>
              </h2>
              <p className="font-body text-sm text-[#4B5563] leading-relaxed">
                Manfaat: coaching &amp; umpan balik, dukungan kompetisi, kesempatan kepemimpinan, dan komunitas yang mendorongmu untuk terus berkembang.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-[#18181B] text-white space-y-4 relative overflow-hidden">
              <SparkleDoodle size={28} color="#FF5E36" className="absolute top-4 right-4 opacity-30" />
              <h3 className="font-display font-bold text-base text-white">Bergabung dengan UKM UCDS</h3>
              <p className="font-body text-xs text-white/70 leading-relaxed">
                Daftarkan akun anggota baru untuk mengakses portal UKM UCDS, sistem Home League mingguan, dan materi eksklusif.
              </p>
              <Link
                href="/ukm/register"
                id="cta-daftar-keanggotaan"
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-[#FF5E36] text-white font-display font-bold text-sm hover:bg-[#E84B25] transition-all duration-300 shadow-sm hover:shadow-md hover:scale-[1.02]"
              >
                <span>Daftar Keanggotaan Sekarang</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right: FAQ */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <SmallSparkle size={14} color="#0D9488" />
              <h3 className="font-display font-bold text-xl text-[#18181B]">
                Tanpa Basa-Basi,{' '}
                <span className="font-handwritten" style={{ color: '#0D9488' }}>Langsung Jawabannya</span>
              </h3>
            </div>

            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5E0D8] space-y-2 hover:border-[#18181B]/20 transition-colors">
                <h4 className="font-display font-bold text-sm text-[#18181B]">Apakah perlu pengalaman sebelumnya?</h4>
                <p className="font-body text-xs text-[#4B5563] leading-relaxed">
                  Tidak. Kami menyambut pemula sepenuhnya dan menyediakan liga bertingkat (Agora, Socratic, Aristotle) untuk membantu perkembanganmu.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5E0D8] space-y-2 hover:border-[#18181B]/20 transition-colors">
                <h4 className="font-display font-bold text-sm text-[#18181B]">Apakah ada iuran keanggotaan?</h4>
                <p className="font-body text-xs text-[#4B5563] leading-relaxed">
                  Kami menjaga iuran seminimal mungkin dan menyediakan sponsorship untuk kompetisi eksternal.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#FFFDF9] border-2 border-[#E5E0D8] space-y-2 hover:border-[#18181B]/20 transition-colors">
                <h4 className="font-display font-bold text-sm text-[#18181B]">Seberapa sering kita bertemu?</h4>
                <p className="font-body text-xs text-[#4B5563] leading-relaxed">
                  Rapat mingguan setiap Rabu pukul 18:00 (Ruang A201), ditambah workshop atau scrim akhir pekan yang bersifat opsional.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 9: KONTAK & LOKASI ─── */}
      <section id="kontak" className="relative z-10 border-t-2 border-[#E5E0D8] bg-[#FFFDF9] py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-10">

          <div>
            <div className="flex items-center gap-2 mb-3">
              <SmallSparkle size={14} color="#0D9488" />
              <span className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#0D9488]">
                Kontak Kami
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#18181B] tracking-tight mb-2">
              Temui &amp;{' '}
              <span className="font-handwritten" style={{ color: '#0D9488' }}>Hubungi Kami</span>
            </h2>
            <p className="font-body text-sm text-[#4B5563] max-w-xl">
              Hubungi pengurus UCDS atau kunjungi lokasi latihan kami di Kampus Universitas Ciputra Surabaya.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Contact info & socials */}
            <div className="space-y-5">
              <div className="p-6 rounded-3xl bg-[#FAF8F5] border-2 border-[#E5E0D8] space-y-4">
                <h3 className="font-display font-bold text-base text-[#18181B]">Informasi Kontak</h3>
                <div className="space-y-3 font-body text-xs text-[#4B5563]">
                  <div>
                    <span className="font-display font-semibold text-[#18181B] block">Email Resmi:</span>
                    <a href="mailto:ukm.ucds@ciputra.ac.id" className="text-[#2563EB] hover:underline">
                      ukm.ucds@ciputra.ac.id
                    </a>
                  </div>
                  <div>
                    <span className="font-display font-semibold text-[#18181B] block">Lokasi Sekretariat &amp; Latihan:</span>
                    <span>Universitas Ciputra, Surabaya — Ruang A201</span>
                  </div>
                </div>
              </div>

              {/* Social media */}
              <div className="p-6 rounded-3xl bg-[#FAF8F5] border-2 border-[#E5E0D8] space-y-3">
                <h3 className="font-display font-bold text-base text-[#18181B]">Media Sosial</h3>
                <div className="flex flex-col gap-2 font-display font-semibold text-xs">
                  <a
                    href="https://www.instagram.com/uc_debatesociety"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-2xl bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100 transition-colors"
                  >
                    <span>📷 Instagram @uc_debatesociety</span>
                    <span>↗</span>
                  </a>
                  <a
                    href="https://www.facebook.com/share/1B2PffpZJD/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-2xl bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
                  >
                    <span>📘 Facebook Page</span>
                    <span>↗</span>
                  </a>
                  <a
                    href="https://www.tiktok.com/@uc_debatecomp"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-100 text-slate-800 border border-slate-200 hover:bg-slate-200 transition-colors"
                  >
                    <span>🎵 TikTok @uc_debatecomp</span>
                    <span>↗</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Google Maps */}
            <div className="lg:col-span-2 rounded-3xl border-2 border-[#E5E0D8] bg-[#FAF8F5] p-3 overflow-hidden min-h-[300px]">
              <iframe
                title="Peta Universitas Ciputra Surabaya"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3957.67227201368!2d112.63068417485182!3d-7.283746671309823!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7fbd6b73f6ff3%3A0x501576d1d7e7460!2sUniversitas%20Ciputra%20Surabaya!5e0!3m2!1sen!2sid!4v1692193200000!5m2!1sen!2sid"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: '320px', borderRadius: '1.25rem' }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="relative z-10 border-t-2 border-[#18181B]/10 bg-[#18181B] px-6 sm:px-8 py-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">

          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/20 bg-white flex items-center justify-center shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/Logo UCDS 2027.jpeg"
                  alt="Logo UCDS"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <span className="font-display font-extrabold text-white text-sm">UCDS</span>
            </div>
            <p className="font-handwritten text-lg text-white/60">
              Tempat Argumen Berbicara.
            </p>
            <Link
              href="/ukm/register"
              className="inline-block px-4 py-2 rounded-full bg-[#FF5E36] text-white font-display font-bold text-xs hover:bg-[#E84B25] transition-all duration-300"
            >
              Bergabung →
            </Link>
          </div>

          {/* Explore */}
          <div className="space-y-2 font-display">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Jelajahi</h4>
            <a href="#tentang" className="block text-white/50 hover:text-white transition-colors text-sm">Tentang</a>
            <a href="#program" className="block text-white/50 hover:text-white transition-colors text-sm">Aktivitas &amp; Program</a>
            <a href="#prestasi" className="block text-white/50 hover:text-white transition-colors text-sm">Prestasi</a>
          </div>

          {/* Resources */}
          <div className="space-y-2 font-display">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Sumber Belajar</h4>
            <a href="#sumber-belajar" className="block text-white/50 hover:text-white transition-colors text-sm">Panduan Pemula</a>
            <a href="#sumber-belajar" className="block text-white/50 hover:text-white transition-colors text-sm">Format Debat</a>
            <a href="#faq" className="block text-white/50 hover:text-white transition-colors text-sm">FAQ</a>
          </div>

          {/* Contact */}
          <div className="space-y-2">
            <h4 className="font-display font-bold text-white text-xs uppercase tracking-wider mb-3">Kontak</h4>
            <a href="mailto:ukm.ucds@ciputra.ac.id" className="block text-[#FF5E36] hover:underline font-body text-sm">
              ukm.ucds@ciputra.ac.id
            </a>
            <p className="font-body text-white/50 text-sm">Ruang A201, Universitas Ciputra Surabaya</p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="max-w-7xl mx-auto border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-body text-xs text-white/40">
            © {new Date().getFullYear()} Universitas Ciputra Debate Society. Hak cipta dilindungi.
          </span>
          <div className="flex items-center gap-2 font-body text-xs text-white/40">
            <DebateMotifEmblem size={16} color="#FFFDF9" accentColor="#FF5E36" />
            <span>Dibangun dengan semangat debat</span>
          </div>
        </div>
      </footer>

    </main>
  );
}
