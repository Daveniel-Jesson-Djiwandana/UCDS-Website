'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { registerMember } from '../actions';
import { SmallSparkle, SparkleDoodle, DebateMotifEmblem, WashiTape } from '@/components/handdrawn/Doodles';

export default function UKMRegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Password dan konfirmasi password tidak cocok.');
      return;
    }

    startTransition(async () => {
      const result = await registerMember(fullName, email, password);
      if (result.success) {
        setSuccess(true);
      } else {
        setError(result.error ?? 'Pendaftaran gagal. Silakan coba lagi.');
      }
    });
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Dot-pattern background texture */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'radial-gradient(circle, #18181B 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Floating decorative doodles */}
      <span className="fixed top-12 right-8 animate-float opacity-30 pointer-events-none" style={{ animationDelay: '0.5s' }}>
        <DebateMotifEmblem size={44} color="#18181B" accentColor="#FF5E36" />
      </span>
      <span className="fixed top-24 left-10 animate-float opacity-60 pointer-events-none" style={{ animationDelay: '1.5s' }}>
        <SparkleDoodle size={28} color="#FF5E36" />
      </span>
      <span className="fixed bottom-16 left-10 animate-float opacity-30 pointer-events-none" style={{ animationDelay: '1.8s' }}>
        <SmallSparkle size={22} color="#FACC15" />
      </span>
      <span className="fixed bottom-20 right-12 animate-float opacity-40 pointer-events-none" style={{ animationDelay: '2.5s' }}>
        <SmallSparkle size={18} color="#FF5E36" />
      </span>

      <div className="relative w-full max-w-md z-10">
        {/* Back link */}
        <Link
          href="/ukm"
          className="inline-flex items-center gap-2 text-[#4B5563] hover:text-[#18181B] font-display font-semibold text-sm transition-colors duration-200 mb-6 group"
        >
          <svg
            className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Kembali ke UKM UCDS
        </Link>

        <div className="relative bg-white border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] p-8 rounded-3xl">
          {/* Washi tape accent at top */}
          <WashiTape width={56} className="absolute -top-3 left-1/2 -translate-x-1/2" rotate="-1deg" />

          {/* Header */}
          <div className="mb-6 pt-1">
            <div className="flex items-center gap-2 mb-3">
              <SmallSparkle size={13} color="#FF5E36" />
              <span className="font-display font-bold text-[10px] uppercase tracking-[0.2em] text-[#FF5E36]">
                Bergabung dengan UCDS
              </span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#18181B] tracking-tight mb-1">
              Daftar Anggota
              <span className="text-[#FF5E36]">.</span>
            </h1>
            <p className="font-body text-xs sm:text-sm text-[#4B5563]">
              Buat akun anggota baru dan mulai perjalanan debatmu.
            </p>
          </div>

          {/* Success state */}
          {success ? (
            <div className="text-center space-y-5 py-4">
              <div className="w-16 h-16 rounded-2xl bg-[#FFF2EE] border-2 border-[#18181B] flex items-center justify-center mx-auto text-[#FF5E36] shadow-[2px_2px_0px_#18181B]">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="space-y-1.5">
                <p className="font-display font-extrabold text-lg text-[#18181B]">Pendaftaran Berhasil!</p>
                <p className="font-body text-xs text-[#4B5563] leading-relaxed">
                  Cek email Anda untuk konfirmasi akun. Setelah diverifikasi, Anda dapat langsung masuk ke dashboard anggota.
                </p>
              </div>
              <Link
                href="/ukm/login"
                className="inline-block w-full py-3 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] font-display font-bold text-sm text-center transition-all duration-200 hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]"
              >
                Menuju Halaman Login →
              </Link>
            </div>
          ) : (
            <>
              {/* Error */}
              {error && (
                <div className="mb-5 px-4 py-3 rounded-2xl bg-[#FFF1F2] border-2 border-[#18181B] text-[#E11D48] font-body text-xs font-bold shadow-[2px_2px_0px_#18181B]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label htmlFor="reg-fullname" className="font-display font-bold text-xs uppercase tracking-wider text-[#18181B] block">
                    Nama Lengkap <span className="text-[#FF5E36]">*</span>
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama Lengkap Anda"
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#18181B] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] focus:ring-2 focus:ring-[#FF5E36]/20 transition-colors shadow-[1px_1px_0px_#18181B]"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label htmlFor="reg-email" className="font-display font-bold text-xs uppercase tracking-wider text-[#18181B] block">
                    Email Mahasiswa <span className="text-[#FF5E36]">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@student.ciputra.ac.id"
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#18181B] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] focus:ring-2 focus:ring-[#FF5E36]/20 transition-colors shadow-[1px_1px_0px_#18181B]"
                  />
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label htmlFor="reg-password" className="font-display font-bold text-xs uppercase tracking-wider text-[#18181B] block">
                    Password <span className="text-[#FF5E36]">*</span>
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#18181B] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] focus:ring-2 focus:ring-[#FF5E36]/20 transition-colors shadow-[1px_1px_0px_#18181B]"
                  />
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label htmlFor="reg-confirm" className="font-display font-bold text-xs uppercase tracking-wider text-[#18181B] block">
                    Konfirmasi Password <span className="text-[#FF5E36]">*</span>
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    required
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Ulangi password Anda"
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#18181B] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] focus:ring-2 focus:ring-[#FF5E36]/20 transition-colors shadow-[1px_1px_0px_#18181B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full py-3.5 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white font-display font-bold text-sm transition-all duration-200 border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none focus:outline-none"
                >
                  {isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Mendaftarkan…
                    </span>
                  ) : (
                    'Daftar Sekarang →'
                  )}
                </button>
              </form>

              <p className="mt-5 text-center font-body text-xs text-[#4B5563]">
                Sudah punya akun?{' '}
                <Link
                  href="/ukm/login"
                  className="text-[#FF5E36] hover:text-[#E84B25] font-display font-bold underline transition-colors duration-200"
                >
                  Login di sini
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
