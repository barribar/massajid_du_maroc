'use client';

import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { Province, Region } from '@/types/db';
import { getEntityImageUrl } from '@/lib/images';
import { SmartImage } from '../SmartImage';
import { useLanguage } from '../LanguageProvider';

interface ProvinceFormModalProps {
  isOpen: boolean;
  initial?: Province | null;
  regions: Region[];
  onClose: () => void;
  onSaved: () => void;
}

export function ProvinceFormModal({
  isOpen,
  initial,
  regions,
  onClose,
  onSaved,
}: ProvinceFormModalProps) {
  const { t } = useLanguage();
  const [regionId, setRegionId] = useState<number>(0);
  const [jihat, setJihat] = useState('عمالة');
  const [nomFr, setNomFr] = useState('');
  const [nomAr, setNomAr] = useState('');
  const [image, setImage] = useState('');
  const [wikipediaUrl, setWikipediaUrl] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setRegionId(initial?.region_id || regions[0]?.id || 0);
    setJihat(initial?.jihat || 'عمالة');
    setNomFr(initial?.nomFr || '');
    setNomAr(initial?.nomAr || '');
    setImage(initial?.image || '');
    setWikipediaUrl(initial?.wikipedia_url || '');
    setError('');
  }, [isOpen, initial, regions]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const url = initial ? `/api/admin/provinces/${initial.id}` : '/api/admin/provinces';
      const method = initial ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          region_id: regionId,
          jihat,
          nomFr,
          nomAr,
          image,
          wikipedia_url: wikipediaUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || t.common.error);
        return;
      }
      onSaved();
      onClose();
    } catch {
      setError(t.common.error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#071f17]/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-white border border-[#b8862d]/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="zellige-pattern-bg px-6 py-4 text-white flex items-center justify-between border-b border-[#b8862d]/40">
          <h3 className="font-bold text-base">
            {initial ? `${t.admin.edit} — ${initial.nomFr}` : `${t.admin.addNew} (${t.admin.provinces})`}
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1c2421] mb-1">Région parente *</label>
              <select
                required
                value={regionId}
                onChange={(e) => setRegionId(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm bg-white"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nomFr} {r.nomAr ? `— ${r.nomAr}` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1c2421] mb-1">Type (jihat) *</label>
              <select
                required
                value={jihat}
                onChange={(e) => setJihat(e.target.value)}
                dir="rtl"
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm bg-white font-arabic-ui"
              >
                <option value="عمالة">عمالة (Préfecture)</option>
                <option value="إقليم">إقليم (Province)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1c2421] mb-1">Nom (FR) *</label>
              <input
                type="text"
                required
                value={nomFr}
                onChange={(e) => setNomFr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1c2421] mb-1">الاسم (AR)</label>
              <input
                type="text"
                dir="rtl"
                value={nomAr}
                onChange={(e) => setNomAr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
            <div className="sm:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1c2421] mb-1">
                  Image GitHub (ex: images/Casablanca_province.png)
                </label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="images/Casablanca_province.png"
                  className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1c2421] mb-1">Wikipedia URL</label>
                <input
                  type="url"
                  value={wikipediaUrl}
                  onChange={(e) => setWikipediaUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm"
                />
              </div>
            </div>
            <div className="sm:col-span-5">
              <span className="block text-xs font-semibold text-[#5a6662] mb-1">
                {t.admin.imagePreview}
              </span>
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#e5dfd3] bg-[#07382b]">
                <SmartImage
                  src={getEntityImageUrl(image)}
                  alt={nomFr || 'Preview'}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#e5dfd3] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#e5dfd3] text-sm font-medium"
            >
              {t.admin.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0b4f3e] hover:bg-[#146c55] text-white text-sm font-semibold disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-[#d7ad5c]" />
              <span>{saving ? t.common.loading : t.admin.save}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
