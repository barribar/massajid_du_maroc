'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { useLanguage } from '../LanguageProvider';

export function AdminLoginForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || t.common.error);
        return;
      }
      router.refresh();
    } catch {
      setError(t.common.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-[#b8862d]/40 rounded-2xl shadow-lg overflow-hidden">
        <div className="zellige-pattern-bg px-6 py-6 text-white text-center border-b border-[#b8862d]/40">
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#b8862d]/20 border border-[#b8862d]/60 flex items-center justify-center mb-3">
            <ShieldCheck className="w-6 h-6 text-[#f3dfb0]" />
          </div>
          <h1 className="text-xl font-bold">{t.admin.login}</h1>
          <p className="text-xs text-[#faf7f2]/75 mt-1">{t.admin.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#1c2421] mb-1.5" htmlFor="admin-user">
              {t.admin.username}
            </label>
            <input
              id="admin-user"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5dfd3] bg-[#faf7f2] focus:bg-white focus:border-[#0b4f3e] text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1c2421] mb-1.5" htmlFor="admin-pass">
              {t.admin.password}
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5dfd3] bg-[#faf7f2] focus:bg-white focus:border-[#0b4f3e] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0b4f3e] hover:bg-[#146c55] text-white font-semibold text-sm transition-colors disabled:opacity-60"
          >
            <Lock className="w-4 h-4 text-[#d7ad5c]" />
            <span>{loading ? t.common.loading : t.admin.loginButton}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
