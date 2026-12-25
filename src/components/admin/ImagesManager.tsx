'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, Trash2, Search, AlertCircle } from 'lucide-react';
import { Masjid, MasjidImage } from '@/types/db';
import { getMasjidGalleryImageUrl, getMasjidMainImageUrl } from '@/lib/images';
import { SmartImage } from '../SmartImage';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { useLanguage } from '../LanguageProvider';

interface ImagesManagerProps {
  masjids: Masjid[];
  onChanged: () => void;
}

export function ImagesManager({ masjids, onChanged }: ImagesManagerProps) {
  const { t } = useLanguage();
  const [masjidFilter, setMasjidFilter] = useState('');
  const [selectedMasjidId, setSelectedMasjidId] = useState<number>(masjids[0]?.id || 0);
  const [images, setImages] = useState<MasjidImage[]>([]);
  const [loadingImages, setLoadingImages] = useState(false);

  const [newNjpg, setNewNjpg] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<MasjidImage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const filteredMasjids = useMemo(() => {
    const q = masjidFilter.trim().toLowerCase();
    if (!q) return masjids;
    return masjids.filter((m) =>
      [m.nomFr, m.nomAr, m.quartier, m.prefecture_nomFr]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [masjids, masjidFilter]);

  const selectedMasjid = useMemo(
    () => masjids.find((m) => m.id === selectedMasjidId) || null,
    [masjids, selectedMasjidId]
  );

  const loadMasjidImages = useCallback(async (masjidId: number) => {
    if (!masjidId) {
      setImages([]);
      return;
    }
    setLoadingImages(true);
    try {
      const res = await fetch(`/api/masjids/${masjidId}`, { cache: 'no-store' });
      const json = await res.json();
      if (json.success && json.data) {
        setImages(json.data.images || []);
      }
    } catch {
      setImages([]);
    } finally {
      setLoadingImages(false);
    }
  }, []);

  useEffect(() => {
    loadMasjidImages(selectedMasjidId);
  }, [selectedMasjidId, loadMasjidImages]);

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMasjidId || !newNjpg.trim()) return;
    setAdding(true);
    setError('');
    try {
      const res = await fetch('/api/admin/images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          masjid_id: selectedMasjidId,
          njpg: newNjpg.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || t.common.error);
        return;
      }
      setNewNjpg('');
      await loadMasjidImages(selectedMasjidId);
      onChanged();
    } catch {
      setError(t.common.error);
    } finally {
      setAdding(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const res = await fetch(`/api/admin/images/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setDeleteError(json.error || t.common.error);
        return;
      }
      setDeleteTarget(null);
      await loadMasjidImages(selectedMasjidId);
      onChanged();
    } catch {
      setDeleteError(t.common.error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Masjid selector */}
      <div className="bg-white border border-[#e5dfd3] rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#1c2421] mb-1">
            Rechercher une mosquée
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#5a6662] absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={masjidFilter}
              onChange={(e) => setMasjidFilter(e.target.value)}
              placeholder="Filtrer la liste..."
              className="w-full ps-9 pe-3 py-2 rounded-xl border border-[#e5dfd3] text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#1c2421] mb-1">
            Mosquée sélectionnée ({filteredMasjids.length})
          </label>
          <select
            value={selectedMasjidId}
            onChange={(e) => setSelectedMasjidId(parseInt(e.target.value, 10))}
            className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm bg-white"
          >
            {filteredMasjids.map((m) => (
              <option key={m.id} value={m.id}>
                #{m.id} — {m.nomFr} {m.nomAr ? `(${m.nomAr})` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedMasjid && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add Image Form + Live Preview */}
          <form
            onSubmit={handleAddImage}
            className="lg:col-span-4 bg-white border border-[#e5dfd3] rounded-2xl p-5 space-y-4"
          >
            <h4 className="font-bold text-[#0b4f3e] text-sm border-b border-[#e5dfd3] pb-2">
              {t.admin.addNew} (`njpg`)
            </h4>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#1c2421] mb-1">
                Nom fichier `njpg` (ex: 22072011074)
              </label>
              <input
                type="text"
                required
                value={newNjpg}
                onChange={(e) => setNewNjpg(e.target.value)}
                placeholder="22072011074"
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm font-mono"
              />
              <p className="text-[11px] text-[#5a6662] mt-1 font-mono break-all">
                Dossier : {selectedMasjid.image_dir || '—'}
              </p>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#5a6662] mb-1">
                {t.admin.imagePreview}
              </span>
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#e5dfd3] bg-[#07382b]">
                <SmartImage
                  src={getMasjidGalleryImageUrl(selectedMasjid.image_dir, newNjpg || '01')}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={adding || !newNjpg.trim()}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#0b4f3e] hover:bg-[#146c55] text-white text-sm font-semibold disabled:opacity-50"
            >
              <Plus className="w-4 h-4 text-[#d7ad5c]" />
              <span>{adding ? t.common.loading : t.admin.addNew}</span>
            </button>
          </form>

          {/* Existing Gallery */}
          <div className="lg:col-span-8 bg-white border border-[#e5dfd3] rounded-2xl p-5">
            <div className="flex items-center justify-between border-b border-[#e5dfd3] pb-3 mb-4">
              <div>
                <h4 className="font-bold text-[#0b4f3e] text-sm">{selectedMasjid.nomFr}</h4>
                <p className="text-xs text-[#5a6662]">
                  Photo principale `01.jpg` + {images.length} photo(s) enregistrée(s)
                </p>
              </div>
            </div>

            {loadingImages ? (
              <div className="py-10 text-center text-sm text-[#5a6662]">{t.common.loading}</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                {/* Main 01.jpg card (read-only) */}
                <div className="border border-[#b8862d]/50 rounded-xl overflow-hidden bg-[#faf7f2]">
                  <div className="aspect-square bg-[#07382b]">
                    <SmartImage
                      src={getMasjidMainImageUrl(selectedMasjid.image_dir)}
                      alt="01.jpg"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2 flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-[#0b4f3e]">01.jpg</span>
                    <span className="text-[#b8862d] font-medium">Principal</span>
                  </div>
                </div>

                {images.map((img) => (
                  <div
                    key={img.id}
                    className="border border-[#e5dfd3] rounded-xl overflow-hidden bg-white flex flex-col"
                  >
                    <div className="aspect-square bg-[#07382b]">
                      <SmartImage
                        src={getMasjidGalleryImageUrl(selectedMasjid.image_dir, img.njpg)}
                        alt={img.njpg}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2 flex items-center justify-between gap-1 text-[11px]">
                      <span className="font-mono truncate text-[#1c2421]" title={img.njpg}>
                        {img.njpg}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError('');
                          setDeleteTarget(img);
                        }}
                        className="p-1 rounded text-red-600 hover:bg-red-50 shrink-0"
                        title={t.admin.delete}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        itemName={deleteTarget ? `Image ${deleteTarget.njpg}` : ''}
        error={deleteError}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
