'use client';

import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useLanguage } from '../LanguageProvider';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  itemName: string;
  childrenCount?: number;
  childrenLabel?: string;
  error?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  isOpen,
  itemName,
  childrenCount = 0,
  childrenLabel,
  error,
  loading = false,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#071f17]/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white border border-red-200 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-red-50 border-b border-red-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-red-700">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="font-bold text-base">{t.admin.confirmDeleteTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded-lg text-red-600 hover:bg-red-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-[#1c2421]">
            {t.admin.confirmDeleteMessage}
          </p>
          <div className="px-3.5 py-2.5 rounded-xl bg-[#faf7f2] border border-[#e5dfd3] text-sm font-semibold text-[#0b4f3e]">
            {itemName}
          </div>

          {childrenCount > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{t.admin.hasChildrenWarning}</span>
              </p>
              <p>
                <strong>{childrenCount}</strong> {childrenLabel || ''}. {t.admin.cannotDeleteWithChildren}
              </p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 bg-[#faf7f2] border-t border-[#e5dfd3] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-xl border border-[#e5dfd3] bg-white text-sm font-medium text-[#1c2421] hover:border-[#0b4f3e]"
          >
            {t.admin.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading || childrenCount > 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-50 disabled:pointer-events-none"
          >
            <Trash2 className="w-4 h-4" />
            <span>{loading ? t.common.loading : t.admin.delete}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
