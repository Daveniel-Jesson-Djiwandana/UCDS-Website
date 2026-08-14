'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { loginMember, getGoogleOAuthUrl } from '../actions';

function UKMLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get('error') === 'oauth_failed';
  const redirectTo = searchParams.get('redirect') ?? '/ukm/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(oauthError ? 'Login Google gagal. Coba lagi.' : null);
  const [isPending, startTransition] = useTransition();
  const [isGooglePending, setIsGooglePending] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await loginMember(email, password);
      if (result.success) {
        router.push(redirectTo);
        router.refresh();
      } else {
        setError(result.error ?? 'Login gagal. Periksa email dan password Anda.');
      }
    });
  }

  async function handleGoogleLogin() {
    setIsGooglePending(true);
    setError(null);
    const result = await getGoogleOAuthUrl();
    if (result.success && result.url) {
      window.location.href = result.url;
    } else {
      setError(result.error ?? 'Gagal menginisiasi login Google.');
      setIsGooglePending(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg-main flex items-center justify-center px-4 py-12">
      {/* Subtle background orb */}
      <div
        className="fixed top-0 left-0 w-[600px] h-[500px] opacity-[0.04] blur-[100px] pointer-events-none"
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

        {/* Card */}
        <div className="bg-white rounded-3xl border border-border-main shadow-[0_20px_60px_-10px_rgba(0,0,0,0.08)] p-8">
          {/* Header */}
          <div className="mb-7">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secondary-light border border-brand-secondary/20 text-brand-secondary text-[11px] font-semibold tracking-widest uppercase mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary" />
              Member Area
            </div>
            <h1 className="font-heading font-extrabold text-2xl text-fg-primary mb-1">Masuk ke UCDS</h1>
            <p className="font-body text-sm text-fg-muted">Selamat datang kembali, debater.</p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-body text-sm">
              {error}
            </div>
          )}

          {/* Google OAuth */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isGooglePending || isPending}
            className="w-full flex items-center justify-center gap-3 py-2.5 rounded-xl border border-border-main bg-white hover:bg-bg-surface text-fg-primary font-heading font-semibold text-sm transition-all duration-200 hover:border-border-hover hover:shadow-sm disabled:opacity-60 disabled:pointer-events-none mb-4"
          >
            {isGooglePending ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            {isGooglePending ? 'Mengarahkan…' : 'Lanjutkan dengan Google'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-border-main" />
            <span className="font-body text-xs text-fg-muted">atau masuk dengan email</span>
            <div className="flex-1 h-px bg-border-main" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="ukm-login-email" className="font-heading font-medium text-sm text-fg-primary block">
                Email
              </label>
              <input
                id="ukm-login-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="email@student.ciputra.ac.id"
                className="w-full px-4 py-2.5 rounded-xl border border-border-main bg-bg-surface text-fg-primary font-body text-sm placeholder:text-fg-muted focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ukm-login-password" className="font-heading font-medium text-sm text-fg-primary block">
                Password
              </label>
              <input
                id="ukm-login-password"
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-border-main bg-bg-surface text-fg-primary font-body text-sm placeholder:text-fg-muted focus:outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isPending || isGooglePending}
              className="w-full py-2.5 rounded-xl bg-brand-secondary hover:bg-brand-secondary-hover text-white font-heading font-semibold text-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-brand-secondary/40 focus:ring-offset-2"
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Masuk…
                </span>
              ) : 'Masuk'}
            </button>
          </form>

          {/* Register link */}
          <p className="mt-5 text-center font-body text-sm text-fg-muted">
            Belum punya akun?{' '}
            <Link href="/ukm/register" className="text-brand-secondary hover:text-brand-secondary-hover font-semibold transition-colors duration-200">
              Daftar di sini
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

// Suspense wrapper required because UKMLoginPage uses useSearchParams()
export default function UKMLoginPageWrapper() {
  return (
    <Suspense fallback={null}>
      <UKMLoginPage />
    </Suspense>
  );
}
