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
        <p className="font-body text-sm text-[#4B5563] leading-relaxed">
          Masukkan kredensial admin untuk mengakses fitur manajemen kompetisi.
        </p>

        {/* Error */}
        {error && (
          <div className="px-4 py-3 rounded-2xl bg-red-50 border-2 border-red-200 text-red-700 font-body text-sm">
            {error}
          </div>
        )}

        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="admin-email" className="font-display font-bold text-sm text-[#18181B] block">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="admin@ucds.ac.id"
            className="w-full px-4 py-2.5 rounded-xl border-2 border-[#E5E0D8] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10"
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label htmlFor="admin-password" className="font-display font-bold text-sm text-[#18181B] block">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-2.5 rounded-xl border-2 border-[#E5E0D8] bg-[#FAF8F5] text-[#18181B] font-body text-sm placeholder:text-[#9CA3AF] transition-colors focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full mt-2 py-3 rounded-full bg-[#18181B] hover:bg-[#FF5E36] text-white font-display font-bold text-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 disabled:opacity-60 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-[#18181B]/40 focus:ring-offset-2"
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Memproses…
            </span>
          ) : 'Masuk sebagai Admin'}
        </button>
      </form>
    </Modal>
  );
}
