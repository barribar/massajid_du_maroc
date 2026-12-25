'use client';

import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle, X, ExternalLink } from 'lucide-react';
import { useLanguage } from '../LanguageProvider';

interface DeployGitHubModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DeployGitHubModal({ isOpen, onClose }: DeployGitHubModalProps) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [commitUrl, setCommitUrl] = useState<string | undefined>();

  if (!isOpen) return null;

  const handleDeploy = async () => {
    setStatus('loading');
    setMessage('');
    setCommitUrl(undefined);
    try {
      const res = await fetch('/api/admin/deploy', { method: 'POST' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setStatus('error');
        setMessage(json.message || json.error || t.admin.deployError);
        return;
      }
      setStatus('success');
      setMessage(json.message || t.admin.deploySuccess);
      setCommitUrl(json.commitUrl);
    } catch (err: unknown) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : t.admin.deployError);
    }
  };

  const resetAndClose = () => {
    if (status === 'loading') return;
    setStatus('idle');
    setMessage('');
    setCommitUrl(undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#071f17]/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#b8862d]/40 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="zellige-pattern-bg px-5 py-4 text-white flex items-center justify-between border-b border-[#b8862d]/40">
          <div className="flex items-center gap-2.5">
            <UploadCloud className="w-5 h-5 text-[#f3dfb0]" />
            <h3 className="font-bold text-base">{t.admin.deployModalTitle}</h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1 rounded-lg text-white/80 hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-[#1c2421]">{t.admin.deployModalMessage}</p>

          {status === 'loading' && (
            <div className="p-3.5 rounded-xl bg-[#faf7f2] border border-[#b8862d]/40 text-sm text-[#0b4f3e] font-medium">
              {t.admin.deploying}
            </div>
          )}

          {status === 'success' && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{message}</span>
              </div>
              {commitUrl && (
                <a
                  href={commitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold underline text-emerald-700"
                >
                  <span>Voir le commit sur GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}

          {status === 'error' && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{message}</span>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-[#faf7f2] border-t border-[#e5dfd3] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={resetAndClose}
            disabled={status === 'loading'}
            className="px-4 py-2 rounded-xl border border-[#e5dfd3] bg-white text-sm font-medium text-[#1c2421]"
          >
            {status === 'success' ? t.common.close : t.admin.cancel}
          </button>
          {status !== 'success' && (
            <button
              type="button"
              onClick={handleDeploy}
              disabled={status === 'loading'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b4f3e] hover:bg-[#146c55] text-white text-sm font-semibold disabled:opacity-60"
            >
              <UploadCloud className="w-4 h-4 text-[#d7ad5c]" />
              <span>{status === 'loading' ? t.admin.deploying : t.admin.deployConfirm}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
