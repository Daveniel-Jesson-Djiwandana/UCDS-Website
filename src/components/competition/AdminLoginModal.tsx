'use client';

import { useState, useTransition } from 'react';
import Modal from '@/components/ui/Modal';
import { adminSignIn } from '@/app/competition/actions';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (email: string) => void;
}

export default function AdminLoginModal({ isOpen, onClose, onLoginSuccess }: AdminLoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await adminSignIn(email, password);
      if (result.success && result.email) {
        onLoginSuccess(result.email);
        onClose();
        setEmail('');
        setPassword('');
      } else {
        setError(result.error ?? 'Login gagal. Periksa email dan password Anda.');
      }
    });
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Login sebagai Admin" size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="font-body text-sm text-fg-muted leading-relaxed">
          Masukkan kredensial admin untuk mengakses fitur manajemen competition.
        </p>

        {/* Error */}
        {error && (
          <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-body text-sm">
            {error}
          </div>
        )}

        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="admin-email" className="font-heading font-medium text-sm text-fg-primary block">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="admin@ucds.ac.id"
            className="w-full px-4 py-2.5 rounded-xl border border-border-main bg-bg-surface text-fg-primary font-body text-sm placeholder:text-fg-muted transition-colors focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/10"
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label htmlFor="admin-password" className="font-heading font-medium text-sm text-fg-primary block">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-2.5 rounded-xl border border-border-main bg-bg-surface text-fg-primary font-body text-sm placeholder:text-fg-muted transition-colors focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/10"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full mt-2 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white font-heading font-semibold text-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:ring-offset-2"
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Logging in…
            </span>
          ) : 'Masuk sebagai Admin'}
        </button>
      </form>
    </Modal>
  );
}
