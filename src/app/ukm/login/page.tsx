'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { loginMember, getGoogleOAuthUrl } from '../actions';
import { SmallSparkle, SparkleDoodle, DebateMotifEmblem, WashiTape } from '@/components/handdrawn/Doodles';

function UKMLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get('error') === 'oauth_failed';
  const redirectTo = searchParams.get('redirect') ?? '/ukm/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(
    oauthError ? 'Login Google gagal. Coba lagi.' : null
  );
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
      <span className="fixed top-12 left-8 animate-float opacity-30 pointer-events-none" style={{ animationDelay: '0s' }}>
        <DebateMotifEmblem size={44} color="#18181B" accentColor="#FF5E36" />
      </span>
      <span className="fixed top-20 right-12 animate-float opacity-60 pointer-events-none" style={{ animationDelay: '1.2s' }}>
        <SparkleDoodle size={28} color="#FF5E36" />
      </span>
      <span className="fixed bottom-16 right-10 animate-float opacity-30 pointer-events-none" style={{ animationDelay: '2s' }}>
        <SmallSparkle size={22} color="#FACC15" />
      </span>
      <span className="fixed bottom-20 left-12 animate-float opacity-40 pointer-events-none" style={{ animationDelay: '2.8s' }}>
        <SmallSparkle size={18} color="#FF5E36" />
      </span>

      <div className="relative w-full max-w-sm z-10">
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

        {/* Card with Polaroid style + ink border & offset shadow */}
        <div className="relative bg-white border-2 border-[#18181B] shadow-[4px_4px_0px_#18181B] p-8 rounded-3xl">
          {/* Washi tape accent at top */}
          <WashiTape width={56} className="absolute -top-3 left-1/2 -translate-x-1/2" rotate="1deg" />

          {/* Header */}
          <div className="mb-6 pt-1">
            <div className="flex items-center gap-2 mb-3">
              <SmallSparkle size={13} color="#FF5E36" />
              <span className="font-display font-bold text-[10px] uppercase tracking-[0.2em] text-[#FF5E36]">
                Area Member · UCDS
              </span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#18181B] tracking-tight mb-1">
              Masuk ke UCDS
              <span className="text-[#FF5E36]">.</span>
            </h1>
            <p className="font-body text-xs sm:text-sm text-[#4B5563]">
              Selamat datang kembali, debater. Siapkan argumenmu!
            </p>
          </div>

          {/* Error alert */}
          {error && (
            <div className="mb-5 px-4 py-3 rounded-2xl bg-[#FFF1F2] border-2 border-[#18181B] text-[#E11D48] font-body text-xs font-bold shadow-[2px_2px_0px_#18181B]">
              {error}
            </div>
          )}

          {/* Google OAuth */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isGooglePending || isPending}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-full border-2 border-[#18181B] bg-white hover:bg-[#FAF8F5] text-[#18181B] font-display font-bold text-sm transition-all duration-200 shadow-[2px_2px_0px_#18181B] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] disabled:opacity-60 disabled:pointer-events-none mb-4"
          >
            {isGooglePending ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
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
            <div className="flex-1 h-px bg-[#18181B]/15" />
            <span className="font-body text-xs text-[#9CA3AF]">atau dengan email</span>
            <div className="flex-1 h-px bg-[#18181B]/15" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="ukm-login-email" className="font-display font-bold text-xs uppercase tracking-wider text-[#18181B] block">
                Email
              </label>
              <input
                id="ukm-login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@student.ciputra.ac.id"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#18181B] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] focus:ring-2 focus:ring-[#FF5E36]/20 transition-colors shadow-[1px_1px_0px_#18181B]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ukm-login-password" className="font-display font-bold text-xs uppercase tracking-wider text-[#18181B] block">
                Password
              </label>
              <input
                id="ukm-login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#18181B] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF5E36] focus:ring-2 focus:ring-[#FF5E36]/20 transition-colors shadow-[1px_1px_0px_#18181B]"
              />
            </div>

            <button
              type="submit"
              disabled={isPending || isGooglePending}
              className="w-full py-3.5 rounded-full bg-[#FF5E36] hover:bg-[#E84B25] text-white font-display font-bold text-sm transition-all duration-200 border-2 border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none focus:outline-none"
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Masuk…
                </span>
              ) : (
                'Masuk →'
              )}
            </button>
          </form>

          {/* Register link */}
          <p className="mt-5 text-center font-body text-xs text-[#4B5563]">
            Belum punya akun?{' '}
            <Link
              href="/ukm/register"
              className="text-[#FF5E36] hover:text-[#E84B25] font-display font-bold underline transition-colors duration-200"
            >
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
