'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { registerMember } from '../actions';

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
    <main className="min-h-screen bg-bg-main flex items-center justify-center px-4 py-12">
      {/* Subtle background orb */}
      <div
        className="fixed top-0 right-0 w-[600px] h-[500px] opacity-[0.04] blur-[100px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, #0f766e 0%, transparent 70%)' }}
      />

      <div className="relative w-full max-w-sm">
        {/* Back link */}
        <Link
          href="/ukm"
          className="inline-flex items-center gap-2 text-fg-muted hover:text-fg-primary font-body text-sm transition-colors duration-200 mb-8 group"
        >
          <svg className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Kembali ke UKM UCDS
        </Link>

        <div className="bg-white rounded-3xl border border-border-main shadow-[0_20px_60px_-10px_rgba(0,0,0,0.08)] p-8">
          {/* Header */}
          <div className="mb-7">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secondary-light border border-brand-secondary/20 text-brand-secondary text-[11px] font-semibold tracking-widest uppercase mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary" />
              Bergabung
            </div>
            <h1 className="font-heading font-extrabold text-2xl text-fg-primary mb-1">Daftar Anggota</h1>
            <p className="font-body text-sm text-fg-muted">Buat akun UCDS member baru Anda.</p>
          </div>

          {/* Success state */}
          {success ? (
            <div className="text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-secondary-light flex items-center justify-center mx-auto">
                <svg className="w-7 h-7 text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="font-heading font-bold text-fg-primary mb-1">Pendaftaran Berhasil!</p>
                <p className="font-body text-sm text-fg-muted leading-relaxed">
                  Cek email Anda untuk konfirmasi akun. Setelah dikonfirmasi, Anda bisa login ke dashboard.
                </p>
              </div>
              <Link
                href="/ukm/login"
                className="block w-full py-2.5 rounded-xl bg-brand-secondary text-white font-heading font-semibold text-sm text-center transition-all duration-200 hover:bg-brand-secondary-hover"
              >
                Ke Halaman Login
              </Link>
            </div>
          ) : (
            <>
              {/* Error */}
              {error && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-body text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label htmlFor="reg-fullname" className="font-heading font-medium text-sm text-fg-primary block">
                    Nama Lengkap<span className="text-brand-secondary ml-0.5">*</span>
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full px-4 py-2.5 rounded-xl border border-border-main bg-bg-surface text-fg-primary font-body text-sm placeholder:text-fg-muted focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-colors"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label htmlFor="reg-email" className="font-heading font-medium text-sm text-fg-primary block">
                    Email<span className="text-brand-secondary ml-0.5">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="email@student.ciputra.ac.id"
                    className="w-full px-4 py-2.5 rounded-xl border border-border-main bg-bg-surface text-fg-primary font-body text-sm placeholder:text-fg-muted focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-colors"
                  />
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label htmlFor="reg-password" className="font-heading font-medium text-sm text-fg-primary block">
                    Password<span className="text-brand-secondary ml-0.5">*</span>
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Min. 8 karakter"
                    className="w-full px-4 py-2.5 rounded-xl border border-border-main bg-bg-surface text-fg-primary font-body text-sm placeholder:text-fg-muted focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-colors"
                  />
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label htmlFor="reg-confirm" className="font-heading font-medium text-sm text-fg-primary block">
                    Konfirmasi Password<span className="text-brand-secondary ml-0.5">*</span>
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    required
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    placeholder="Ulangi password Anda"
                    className="w-full px-4 py-2.5 rounded-xl border border-border-main bg-bg-surface text-fg-primary font-body text-sm placeholder:text-fg-muted focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full py-2.5 rounded-xl bg-brand-secondary hover:bg-brand-secondary-hover text-white font-heading font-semibold text-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-brand-secondary/40 focus:ring-offset-2"
                >
                  {isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Mendaftarkan…
                    </span>
                  ) : 'Daftar Sekarang'}
                </button>
              </form>

              <p className="mt-5 text-center font-body text-sm text-fg-muted">
                Sudah punya akun?{' '}
                <Link href="/ukm/login" className="text-brand-secondary hover:text-brand-secondary-hover font-semibold transition-colors duration-200">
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
