import Link from 'next/link';
import type { Metadata } from 'next';
import SplashCard from '@/components/SplashCard';

export const metadata: Metadata = {
  title: 'Universitas Ciputra Debate Society | UCDS',
  description:
    'University Ciputra Debate Society (UCDS) — Where Ideas Meet Persuasion. Activities, achievements, events, resources, and how to join.',
};

// ─── Icons (Server Components safe) ──────────────────────────────────────────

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

function FloatingOrb({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`absolute rounded-full pointer-events-none ${className}`}
      style={style}
    />
  );
}

// ─── Leadership Team Data (Current) ─────────────────────────────────────────
// Core leadership listed first, then division members — one flat list
const LEADERS = [
  { name: 'Maria Joyceline Honesty', role: 'President', imgSlot: '/images/leader-1.jpg' },
  { name: 'Daveniel Jesson Djiwandana', role: 'Vice President', imgSlot: '/images/leader-2.jpg' },
  { name: 'Aizzuwaria Septi Ali', role: 'Secretary', imgSlot: '/images/leader-3.jpg' },
  { name: 'Alleece Marvina Angdito', role: 'Treasurer', imgSlot: '/images/leader-4.jpg' },
  { name: 'Matthew Alexsandro Calvin Jhuennaidi', role: 'Head of Competition', imgSlot: '/images/leader-5.jpg' },
  { name: 'Bianca Christy', role: 'Head of PR & Creative Direction', imgSlot: '/images/leader-6.jpg' },
  { name: 'Graciella Jeanifer Kurniawan', role: 'Secretary 2', imgSlot: '/images/leader-7.jpg' },
  { name: 'Vanya Aurelia Ang', role: 'Treasurer 2', imgSlot: '/images/leader-8.jpg' },
  { name: 'Chelsea Natasya', role: 'Competition Division', imgSlot: '/images/leader-9.jpg' },
  { name: 'Laura Agnes', role: 'Design Division', imgSlot: '/images/leader-10.jpg' },
];

// ─── Programs Data ──────────────────────────────────────────────────────────

const PROGRAMS = [
  {
    title: 'Weekly Meetings',
    description: 'Every Wednesday, 18:00 at Room A201. Format rotates between BP drills, case files, and rebuttal labs.',
    icon: '🗓️',
  },
  {
    title: 'Training Programs',
    description: 'Workshops, practice debates, and adjudication training for all levels—led by senior members and alumni coaches.',
    icon: '📚',
  },
  {
    title: 'Special Leagues',
    description: 'Agora (beginners), Socratic (intermediate), and Aristotle (advanced). Progression-focused with feedback.',
    icon: '🏆',
  },
  {
    title: 'UCDC',
    description: 'UCDC is a debate competition that we direct every year, both international and national.',
    icon: '🌐',
  },
  {
    title: 'Partnerships',
    description: 'We collaborate with schools, universities, and debate societies for scrims, clinics, and shared tournaments.',
    icon: '🤝',
  },
];

// ─── Resources Data ──────────────────────────────────────────────────────────

const RESOURCES = [
  { title: "Beginner's Guide", desc: 'A concise primer on speeches, structure, and flowing.', linkText: 'Download PDF' },
  { title: 'Recorded Debates', desc: 'Model rounds and sample speeches from members.', linkText: 'Watch Playlist' },
  { title: 'Debate Formats', desc: 'Rules for BP, WSDC, and more.', linkText: 'Read Rules' },
  { title: 'Reading List', desc: 'Recommended books & articles on rhetoric and argumentation.', linkText: 'See List' },
];

export default function SplashPage() {
  return (
    <main className="relative min-h-screen bg-bg-main flex flex-col">
      {/* ─── Background Orbs ─── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0"> 
        <FloatingOrb
          className="w-[600px] h-[600px] opacity-[0.06] blur-[100px]"
          style={{
            background: 'radial-gradient(circle, #2563eb 0%, transparent 70%)',
            top: '-200px',
            right: '-150px',
            animation: 'orb-drift-a 18s ease-in-out infinite',
          }}
        />
        <FloatingOrb
          className="w-[500px] h-[500px] opacity-[0.05] blur-[90px]"
          style={{
            background: 'radial-gradient(circle, #0f766e 0%, transparent 70%)',
            bottom: '-180px',
            left: '-120px',
            animation: 'orb-drift-b 22s ease-in-out infinite',
          }}
        />
      </div>
      
      {/* ─── Top Nav Bar ─── */}
      <nav className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-border-main">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-primary flex items-center justify-center shadow-sm">
              <span className="font-heading font-extrabold text-white text-xs tracking-tighter">UC</span>
            </div>
            <span className="font-heading font-bold text-fg-primary text-sm tracking-wide">UCDS</span>
          </Link>

          {/* Links */}
          <div className="hidden lg:flex items-center gap-6 text-xs font-heading font-semibold text-fg-muted">
            <a href="#about" className="hover:text-fg-primary transition-colors">About</a>
            <a href="#programs" className="hover:text-fg-primary transition-colors">Programs</a>
            <a href="#leadership" className="hover:text-fg-primary transition-colors">Leadership</a>
            <a href="#achievements" className="hover:text-fg-primary transition-colors">Achievements</a>
            <a href="#resources" className="hover:text-fg-primary transition-colors">Resources</a>
            <a href="#faq" className="hover:text-fg-primary transition-colors">FAQ</a>
            <a href="#contact" className="hover:text-fg-primary transition-colors">Contact</a>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2">
            <Link
              href="/competition"
              className="px-3.5 py-2 rounded-xl border border-brand-primary/30 text-brand-primary font-heading font-semibold text-xs hover:bg-brand-primary-light transition-all"
            >
              Competition
            </Link>
            <Link
              href="/ukm"
              className="px-3.5 py-2 rounded-xl bg-brand-primary text-white font-heading font-semibold text-xs hover:bg-brand-primary-hover transition-all"
            >
              UKM Portal
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── SECTION 1: Hero Section ─── */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 sm:px-8 pt-16 pb-12 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-primary-light border border-brand-primary/15 text-brand-primary text-[11px] font-semibold tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
            Universitas Ciputra · Surabaya
          </div>

          {/* Main Headline */}
          <h1 className="font-heading text-5xl sm:text-6xl md:text-7xl font-extrabold text-fg-primary tracking-tight leading-[1.08]">
            Where Ideas{' '}
            <span
              className="relative inline-block"
              style={{
                background: 'linear-gradient(135deg, #2563eb 0%, #0f766e 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Meet Persuasion
            </span>
          </h1>

          {/* Subheadline verbatim from legacy */}
          <p className="font-body text-lg sm:text-xl text-fg-secondary leading-relaxed max-w-2xl mx-auto">
            Join us to explore the art of debate while enhancing your critical thinking and public speaking skills through workshops, leagues, and exciting competitions.
          </p>

          {/* Hero CTAs */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <a
              href="#about"
              className="px-5 py-2.5 rounded-2xl bg-fg-primary text-white font-heading font-semibold text-xs hover:bg-fg-primary/90 transition-all shadow-sm"
            >
              About UCDS
            </a>
            <Link
              href="/ukm/register"
              className="px-5 py-2.5 rounded-2xl bg-brand-primary text-white font-heading font-semibold text-xs hover:bg-brand-primary-hover transition-all shadow-sm"
            >
              Join Us
            </Link>
          </div>
        </div>

        {/* Hero — UCDS Logo */}
        <div className="w-72 h-40 sm:w-[28rem] sm:h-56 mx-auto mt-10 overflow-hidden flex items-center justify-center rounded-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.png"
            alt="UCDS Debate Society Logo"
            className="w-full h-full object-cover drop-shadow-lg"
          />
        </div>
      </section>

      {/* ─── SECTION 2: Two-Path Portal Cards ─── */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-6 sm:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <SplashCard
            href="/competition"
            label="Competition Calendar"
            sublabel="Publik · Terbuka"
            description="Lihat kalender visual lomba debat, detail event, jadwal pertandingan, dan pendaftaran terbuka — tanpa perlu login."
            accent="blue"
            decorLines={true}
            icon={<TrophyIcon />}
          />

          <SplashCard
            href="/ukm"
            label="UKM UCDS Portal"
            sublabel="Anggota · Login"
            description="Area eksklusif anggota aktif UKM UCDS. Akses sistem Home League, jadwal latihan mingguan, self-checkin, dan materi khusus."
            accent="teal"
            decorLines={true}
            icon={<ShieldIcon />}
          />
        </div>
      </section>

      {/* ─── SECTION 3: About Us & Core Values ─── */}
      <section id="about" className="relative z-10 border-t border-border-main bg-bg-surface py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-10">
          <div>
            <span className="font-heading font-bold text-xs uppercase tracking-widest text-brand-primary block mb-2">
              About Us
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-4">
              History, Mission & Vision
            </h2>
            <p className="font-body text-base sm:text-lg text-fg-secondary leading-relaxed max-w-3xl">
              Founded in <strong>2016</strong>, the University Ciputra Debate Society (UCDS) started as a small group of enthusiasts and grew into a thriving community of debaters, adjudicators, and coaches. Our purpose is to cultivate open-minded dialogue, rigorous analysis, and confident communication.
            </p>
          </div>

          {/* Core Values Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-white border border-border-main shadow-custom-sm space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 font-heading font-bold text-lg flex items-center justify-center">
                🧠
              </div>
              <h3 className="font-heading font-bold text-lg text-fg-primary">Critical Thinking</h3>
              <p className="font-body text-xs text-fg-secondary leading-relaxed">
                We challenge assumptions and evaluate evidence.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-border-main shadow-custom-sm space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 font-heading font-bold text-lg flex items-center justify-center">
                🤝
              </div>
              <h3 className="font-heading font-bold text-lg text-fg-primary">Teamwork</h3>
              <p className="font-body text-xs text-fg-secondary leading-relaxed">
                We grow together through feedback and practice.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-border-main shadow-custom-sm space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 font-heading font-bold text-lg flex items-center justify-center">
                🌟
              </div>
              <h3 className="font-heading font-bold text-lg text-fg-primary">Inclusivity</h3>
              <p className="font-body text-xs text-fg-secondary leading-relaxed">
                Everyone is welcome—no experience required.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: Programs & Activities ─── */}
      <section id="programs" className="relative z-10 border-t border-border-main bg-white py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-10">
          <div>
            <span className="font-heading font-bold text-xs uppercase tracking-widest text-brand-secondary block mb-2">
              Programs
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-2">
              Activities & Training
            </h2>
            <p className="font-body text-sm text-fg-secondary max-w-xl">
              Rangkaian aktivitas rutin, pelatihan, dan liga internal bagi seluruh anggota UCDS.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROGRAMS.map((p, idx) => (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-bg-surface border border-border-main hover:border-brand-secondary/40 transition-all space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="text-2xl block">{p.icon}</span>
                  <h3 className="font-heading font-bold text-base text-fg-primary">{p.title}</h3>
                  <p className="font-body text-xs text-fg-secondary leading-relaxed">{p.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: Leadership Team ─── */}
      <section id="leadership" className="relative z-10 border-t border-border-main bg-bg-surface py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-10">
          <div>
            <span className="font-heading font-bold text-xs uppercase tracking-widest text-brand-primary block mb-2">
              Our Team
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-2">
              Leadership Team
            </h2>
            <p className="font-body text-sm text-fg-secondary max-w-xl">
              Struktur pengurus Universitas Ciputra Debate Society yang berdedikasi membimbing dan mengelola aktivitas UKM.
            </p>
          </div>

          {/* Single flat grid — core leadership first, then division members */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {LEADERS.map((leader, idx) => (
              <div
                key={idx}
                className="p-5 rounded-3xl bg-white border border-border-main text-center space-y-3 shadow-custom-sm hover:-translate-y-1 transition-all"
              >
                {/* Photo Slot — waiting for user photos */}
                <div className="w-14 h-14 rounded-2xl bg-bg-surface border border-dashed border-border-main mx-auto flex items-center justify-center text-fg-muted text-[9px] p-1 font-body leading-tight">
                  {/* TODO: replace with <img src={leader.imgSlot} alt={leader.name} className="w-full h-full object-cover rounded-2xl" /> when photo ready */}
                  <span>{leader.name.split(' ')[0]}</span>
                </div>
                <div>
                  <h4 className="font-heading font-bold text-xs text-fg-primary leading-snug">
                    {leader.name}
                  </h4>
                  <p className="font-body text-[10px] text-brand-primary font-semibold mt-0.5 leading-tight">{leader.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: Achievements & Highlights ─── */}
      <section id="achievements" className="relative z-10 border-t border-border-main bg-white py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-10">
          <div>
            <span className="font-heading font-bold text-xs uppercase tracking-widest text-brand-secondary block mb-2">
              Highlights
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-2">
              Competitions & Achievements
            </h2>
            <p className="font-body text-base text-fg-secondary leading-relaxed max-w-2xl">
              From local scrimmages to international circuits, our members consistently reach elimination rounds and speaker tabs.
            </p>
          </div>

          {/* Achievement Photo Gallery */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="rounded-3xl overflow-hidden border border-border-main shadow-custom-sm space-y-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ach-1.png"
                alt="Pro-AMS Indonesia 2025 — UCDS Debate Achievement: Quarterfinalist"
                className="w-full object-cover"
              />
              <div className="p-3 bg-bg-surface text-center">
                <span className="font-heading font-bold text-xs text-brand-primary">🎤 Debate Achievement</span>
              </div>
            </div>
            <div className="rounded-3xl overflow-hidden border border-border-main shadow-custom-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ach-2.png"
                alt="Pro-AMS Indonesia 2025 — UCDS Adjudicator Achievement: 3rd Place"
                className="w-full object-cover"
              />
              <div className="p-3 bg-bg-surface text-center">
                <span className="font-heading font-bold text-xs text-brand-secondary">⚖️ Adjudicator Achievement</span>
              </div>
            </div>
          </div>

          {/* Achievement Results Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-bg-surface border border-border-main space-y-1">
              <span className="font-heading font-bold text-xs text-brand-primary">🎤 Pro-AMS Indonesia 2025</span>
              <p className="font-body text-xs text-fg-secondary">Quarterfinalist — Aisyah Aurelia &amp; Steven Adi S.</p>
            </div>
            <div className="p-5 rounded-2xl bg-bg-surface border border-border-main space-y-1">
              <span className="font-heading font-bold text-xs text-brand-secondary">⚖️ Pro-AMS Indonesia 2025</span>
              <p className="font-body text-xs text-fg-secondary">3rd Place Adjudicator — Devon Samuel</p>
            </div>
            <div className="p-5 rounded-2xl bg-bg-surface border border-border-main space-y-1">
              <span className="font-heading font-bold text-xs text-purple-600">🌟 International & National Circuits</span>
              <p className="font-body text-xs text-fg-secondary">Members consistently reach elimination rounds and speaker tabs.</p>
            </div>
          </div>

          {/* Spotlight & Stories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="p-6 rounded-3xl bg-blue-50/60 border border-blue-200/80 space-y-2">
              <span className="font-heading font-bold text-xs uppercase tracking-wider text-blue-700">Member Spotlight</span>
              <h4 className="font-heading font-bold text-base text-fg-primary">Aisyah Aurelia &amp; Steven Adi S.</h4>
              <p className="font-body text-xs text-fg-secondary leading-relaxed">
                Quarterfinalist di Pro-AMS Indonesia 2025 — bukti nyata hasil latihan konsisten dan dedikasi anggota UCDS di sirkuit debat nasional.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-teal-50/60 border border-teal-200/80 space-y-2">
              <span className="font-heading font-bold text-xs uppercase tracking-wider text-teal-700">Adjudicator Spotlight</span>
              <h4 className="font-heading font-bold text-base text-fg-primary">Devon Samuel</h4>
              <p className="font-body text-xs text-fg-secondary leading-relaxed">
                3rd Place Adjudicator di Pro-AMS Indonesia 2025 — menunjukkan bahwa UCDS bukan hanya mencetak debater, tapi juga adjudicator berkualitas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 7: Resources ─── */}
      <section id="resources" className="relative z-10 border-t border-border-main bg-bg-surface py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-10">
          <div>
            <span className="font-heading font-bold text-xs uppercase tracking-widest text-brand-primary block mb-2">
              Resources
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-2">
              Learn & Improve
            </h2>
            <p className="font-body text-sm text-fg-secondary max-w-xl">
              Materi pembelajaran, panduan debat, dan pustaka referensi untuk mengasah kemampuan argumentasi.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {RESOURCES.map((r, idx) => (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white border border-border-main shadow-custom-sm flex flex-col justify-between space-y-4 hover:border-brand-primary/40 transition-all"
              >
                <div className="space-y-2">
                  <h3 className="font-heading font-bold text-base text-fg-primary">{r.title}</h3>
                  <p className="font-body text-xs text-fg-secondary leading-relaxed">{r.desc}</p>
                </div>
                <span className="inline-flex items-center text-xs font-heading font-semibold text-brand-primary hover:underline cursor-pointer">
                  {r.linkText} →
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 8: FAQ & Membership Benefits ─── */}
      <section id="faq" className="relative z-10 border-t border-border-main bg-white py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: Membership Benefits & Join */}
          <div className="space-y-6">
            <div>
              <span className="font-heading font-bold text-xs uppercase tracking-widest text-brand-primary block mb-2">
                Join Us
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-3">
                Membership & Registration
              </h2>
              <p className="font-body text-sm text-fg-secondary leading-relaxed">
                Benefits: coaching & feedback, competition support, leadership opportunities, and a community that pushes you to grow.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-bg-surface border border-border-main space-y-4">
              <h3 className="font-heading font-bold text-base text-fg-primary">Bergabung dengan UKM UCDS</h3>
              <p className="font-body text-xs text-fg-secondary leading-relaxed">
                Daftarkan akun anggota baru untuk mengakses portal UKM UCDS, sistem Home League mingguan, dan materi eksklusif.
              </p>
              <Link
                href="/ukm/register"
                className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-brand-primary text-white font-heading font-bold text-xs hover:bg-brand-primary-hover transition-all shadow-sm"
              >
                <span>Daftar Keanggotaan Sekarang</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right: FAQs */}
          <div className="space-y-6">
            <h3 className="font-heading font-bold text-xl text-fg-primary">FAQs for Newcomers</h3>

            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-bg-surface border border-border-main space-y-2">
                <h4 className="font-heading font-bold text-sm text-fg-primary">Do I need experience?</h4>
                <p className="font-body text-xs text-fg-secondary leading-relaxed">
                  No. We welcome complete beginners and provide tiered leagues (Agora, Socratic, Aristotle) to help you progress.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-bg-surface border border-border-main space-y-2">
                <h4 className="font-heading font-bold text-sm text-fg-primary">Is there a membership fee?</h4>
                <p className="font-body text-xs text-fg-secondary leading-relaxed">
                  We keep fees minimal and offer sponsorships when competing externally.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-bg-surface border border-border-main space-y-2">
                <h4 className="font-heading font-bold text-sm text-fg-primary">How often do we meet?</h4>
                <p className="font-body text-xs text-fg-secondary leading-relaxed">
                  Weekly meetings on Wednesdays at 18:00 (Room A201), plus optional weekend workshops or scrims.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 9: Contact & Location ─── */}
      <section id="contact" className="relative z-10 border-t border-border-main bg-bg-surface py-20 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto space-y-10">
          <div>
            <span className="font-heading font-bold text-xs uppercase tracking-widest text-brand-secondary block mb-2">
              Contact Us
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-fg-primary tracking-tight mb-2">
              Get in Touch & Find Us
            </h2>
            <p className="font-body text-sm text-fg-secondary max-w-xl">
              Hubungi pengurus UCDS atau kunjungi lokasi latihan kami di Kampus Universitas Ciputra Surabaya.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Details & Socials */}
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-white border border-border-main space-y-4 shadow-custom-sm">
                <h3 className="font-heading font-bold text-base text-fg-primary">Informasi Kontak</h3>
                <div className="space-y-3 font-body text-xs text-fg-secondary">
                  <div>
                    <span className="font-heading font-semibold text-fg-primary block">Email Resmi:</span>
                    <a href="mailto:ukm.ucds@ciputra.ac.id" className="text-brand-primary hover:underline">
                      ukm.ucds@ciputra.ac.id
                    </a>
                  </div>
                  <div>
                    <span className="font-heading font-semibold text-fg-primary block">Lokasi Sekretariat & Latihan:</span>
                    <span>University Ciputra, Surabaya — Room A201</span>
                  </div>
                </div>
              </div>

              {/* Social Media Links */}
              <div className="p-6 rounded-3xl bg-white border border-border-main space-y-3 shadow-custom-sm">
                <h3 className="font-heading font-bold text-base text-fg-primary">Media Sosial</h3>
                <div className="flex flex-col gap-2 font-heading font-semibold text-xs">
                  <a
                    href="https://www.instagram.com/uc_debatesociety"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-pink-50 text-pink-700 hover:bg-pink-100 transition-colors"
                  >
                    <span>📷 Instagram @uc_debatesociety</span>
                    <span>↗</span>
                  </a>
                  <a
                    href="https://www.facebook.com/share/1B2PffpZJD/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                  >
                    <span>📘 Facebook Page</span>
                    <span>↗</span>
                  </a>
                  <a
                    href="https://www.tiktok.com/@uc_debatecomp"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors"
                  >
                    <span>🎵 TikTok @uc_debatecomp</span>
                    <span>↗</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Google Maps Embed */}
            <div className="lg:col-span-2 rounded-3xl border border-border-main bg-white p-3 shadow-custom-sm overflow-hidden min-h-[300px]">
              <iframe
                title="Universitas Ciputra Surabaya Map"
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

      {/* ─── Footer ─── */}
      <footer className="relative z-10 border-t border-border-main bg-white px-6 sm:px-8 py-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-xs font-body text-fg-secondary">
          <div className="space-y-2">
            <h3 className="font-heading font-bold text-sm text-fg-primary">UCDS Debate Society</h3>
            <p className="text-fg-muted">Where Ideas Meet Persuasion.</p>
            <Link
              href="/ukm/register"
              className="inline-block px-3.5 py-1.5 rounded-xl bg-brand-primary text-white font-heading font-semibold text-[11px] hover:bg-brand-primary-hover transition-all"
            >
              Join Us
            </Link>
          </div>

          <div className="space-y-1.5 font-heading">
            <h4 className="font-bold text-fg-primary text-xs uppercase tracking-wider mb-2">Explore</h4>
            <a href="#about" className="block text-fg-muted hover:text-fg-primary transition-colors">About</a>
            <a href="#programs" className="block text-fg-muted hover:text-fg-primary transition-colors">Activities & Programs</a>
            <a href="#achievements" className="block text-fg-muted hover:text-fg-primary transition-colors">Achievements</a>
          </div>

          <div className="space-y-1.5 font-heading">
            <h4 className="font-bold text-fg-primary text-xs uppercase tracking-wider mb-2">Resources</h4>
            <a href="#resources" className="block text-fg-muted hover:text-fg-primary transition-colors">Beginner&apos;s Guide</a>
            <a href="#resources" className="block text-fg-muted hover:text-fg-primary transition-colors">Debate Formats</a>
            <a href="#faq" className="block text-fg-muted hover:text-fg-primary transition-colors">FAQ</a>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-heading font-bold text-fg-primary text-xs uppercase tracking-wider mb-2">Contact</h4>
            <a href="mailto:ukm.ucds@ciputra.ac.id" className="block text-brand-primary hover:underline">
              ukm.ucds@ciputra.ac.id
            </a>
            <p className="text-fg-muted">Room A201, Universitas Ciputra Surabaya</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-border-main pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-body text-fg-muted">
          <span>© {new Date().getFullYear()} Universitas Ciputra Debate Society. All rights reserved.</span>
          <span>Built with precision · Powered by next-gen debate</span>
        </div>
      </footer>

      {/* ─── Keyframe Animations ─── */}
      <style>{`
        @keyframes orb-drift-a {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(-30px, 20px) scale(1.05); }
          66%       { transform: translate(20px, -15px) scale(0.97); }
        }
        @keyframes orb-drift-b {
          0%, 100% { transform: translate(0, 0) scale(1); }
          40%       { transform: translate(25px, -20px) scale(1.04); }
          70%       { transform: translate(-15px, 10px) scale(0.98); }
        }
      `}</style>
    </main>
  );
}
