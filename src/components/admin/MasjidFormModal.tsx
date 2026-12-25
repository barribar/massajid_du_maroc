'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { X, Save, MapPin } from 'lucide-react';
import { Masjid, Prefecture, Province, Region } from '@/types/db';
import { getMasjidMainImageUrl } from '@/lib/images';
import { extractCoordinates } from '@/lib/geo';
import { SmartImage } from '../SmartImage';
import { LeafletMap } from '../LeafletMap';
import { useLanguage } from '../LanguageProvider';

interface MasjidFormModalProps {
  isOpen: boolean;
  initial?: Masjid | null;
  regions: Region[];
  provinces: Province[];
  prefectures: Prefecture[];
  onClose: () => void;
  onSaved: () => void;
}

export function MasjidFormModal({
  isOpen,
  initial,
  regions,
  provinces,
  prefectures,
  onClose,
  onSaved,
}: MasjidFormModalProps) {
  const { t } = useLanguage();

  const [selectedRegionId, setSelectedRegionId] = useState<number>(0);
  const [selectedProvinceId, setSelectedProvinceId] = useState<number>(0);
  const [prefectureId, setPrefectureId] = useState<number>(0);

  const [nomFr, setNomFr] = useState('');
  const [nomAr, setNomAr] = useState('');
  const [quartier, setQuartier] = useState('');
  const [adresse, setAdresse] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [position, setPosition] = useState('');
  const [iframe, setIframe] = useState('');
  const [imageDir, setImageDir] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Initialize cascade state on open
  useEffect(() => {
    if (!isOpen) return;

    const initPref = prefectures.find((p) => p.id === initial?.prefecture_id) || prefectures[0];
    const initProv =
      provinces.find((p) => p.id === (initial?.province_id || initPref?.province_id)) ||
      provinces[0];
    const initReg =
      regions.find((r) => r.id === (initial?.region_id || initProv?.region_id)) || regions[0];

    setSelectedRegionId(initReg?.id || 0);
    setSelectedProvinceId(initProv?.id || 0);
    setPrefectureId(initPref?.id || 0);

    setNomFr(initial?.nomFr || '');
    setNomAr(initial?.nomAr || '');
    setQuartier(initial?.quartier || '');
    setAdresse(initial?.adresse || '');
    setCommentaire(initial?.commentaire || '');
    setFacebookUrl(initial?.facebook_url || '');
    setPosition(initial?.position || '');
    setIframe(initial?.iframe || '');
    setImageDir(initial?.image_dir || '');
    setError('');
  }, [isOpen, initial, regions, provinces, prefectures]);

  const filteredProvinces = useMemo(
    () => provinces.filter((p) => p.region_id === selectedRegionId),
    [provinces, selectedRegionId]
  );

  const filteredPrefectures = useMemo(
    () => prefectures.filter((pr) => pr.province_id === selectedProvinceId),
    [prefectures, selectedProvinceId]
  );

  const handleRegionChange = (newRegionId: number) => {
    setSelectedRegionId(newRegionId);
    const nextProvs = provinces.filter((p) => p.region_id === newRegionId);
    const firstProvId = nextProvs[0]?.id || 0;
    setSelectedProvinceId(firstProvId);
    const nextPrefs = prefectures.filter((pr) => pr.province_id === firstProvId);
    setPrefectureId(nextPrefs[0]?.id || 0);
  };

  const handleProvinceChange = (newProvinceId: number) => {
    setSelectedProvinceId(newProvinceId);
    const nextPrefs = prefectures.filter((pr) => pr.province_id === newProvinceId);
    setPrefectureId(nextPrefs[0]?.id || 0);
  };

  const liveCoords = useMemo(
    () => extractCoordinates(iframe) || extractCoordinates(position),
    [iframe, position]
  );

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prefectureId) {
      setError('Veuillez sélectionner une préfecture valide.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const url = initial ? `/api/admin/masjids/${initial.id}` : '/api/admin/masjids';
      const method = initial ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prefecture_id: prefectureId,
          nomFr,
          nomAr,
          quartier,
          adresse,
          commentaire,
          facebook_url: facebookUrl,
          position,
          iframe,
          image_dir: imageDir,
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
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#071f17]/75 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-white border border-[#b8862d]/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="zellige-pattern-bg px-6 py-4 text-white flex items-center justify-between border-b border-[#b8862d]/40">
          <h3 className="font-bold text-base">
            {initial ? `${t.admin.edit} — ${initial.nomFr}` : `${t.admin.addNew} (${t.admin.masjids})`}
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Cascading Hierarchy Select: Région -> Province -> Préfecture */}
          <div className="p-4 rounded-xl bg-[#faf7f2] border border-[#e5dfd3] grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0b4f3e] mb-1">1. Région</label>
              <select
                value={selectedRegionId}
                onChange={(e) => handleRegionChange(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] bg-white text-sm"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nomFr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0b4f3e] mb-1">2. Province</label>
              <select
                value={selectedProvinceId}
                onChange={(e) => handleProvinceChange(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] bg-white text-sm"
              >
                {filteredProvinces.length === 0 ? (
                  <option value={0}>— Aucune province —</option>
                ) : (
                  filteredProvinces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nomFr}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0b4f3e] mb-1">
                3. Préfecture *
              </label>
              <select
                required
                value={prefectureId}
                onChange={(e) => setPrefectureId(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] bg-white text-sm"
              >
                {filteredPrefectures.length === 0 ? (
                  <option value={0}>— Aucune préfecture —</option>
                ) : (
                  filteredPrefectures.map((pr) => (
                    <option key={pr.id} value={pr.id}>
                      {pr.nomFr}
                    </option>
                  ))
                )}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1c2421] mb-1">Quartier</label>
              <input
                type="text"
                value={quartier}
                onChange={(e) => setQuartier(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1c2421] mb-1">Adresse</label>
              <input
                type="text"
                value={adresse}
                onChange={(e) => setAdresse(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm"
              />
            </div>
          </div>

          {/* Image dir + live 01.jpg preview */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
            <div className="sm:col-span-7 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#1c2421] mb-1">
                  Dossier images (`image_dir`, ex: Massajid\Casablanca_Settat_\Casablanca_\Ain_Sebaa_\Badr_\)
                </label>
                <input
                  type="text"
                  value={imageDir}
                  onChange={(e) => setImageDir(e.target.value)}
                  placeholder="Massajid\Region_\Province_\Prefecture_\Masjid_\"
                  className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1c2421] mb-1">
                  Lien Google Maps (`position`)
                </label>
                <input
                  type="url"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="https://maps.app.goo.gl/..."
                  className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1c2421] mb-1">
                  Lien Facebook (`facebook_url`)
                </label>
                <input
                  type="url"
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm"
                />
              </div>
            </div>

            <div className="sm:col-span-5">
              <span className="block text-xs font-semibold text-[#5a6662] mb-1">
                {t.admin.imagePreview} (01.jpg)
              </span>
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#e5dfd3] bg-[#07382b]">
                <SmartImage
                  src={getMasjidMainImageUrl(imageDir)}
                  alt={nomFr || 'Preview 01.jpg'}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1c2421] mb-1">
              Historique / Commentaire (multiligne)
            </label>
            <textarea
              rows={4}
              dir="auto"
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-sm font-arabic-serif"
            />
          </div>

          {/* Iframe + Live Coordinate & Map Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-6">
              <label className="block text-xs font-semibold text-[#1c2421] mb-1">
                Code Embed Google Maps (`iframe`)
              </label>
              <textarea
                rows={4}
                value={iframe}
                onChange={(e) => setIframe(e.target.value)}
                placeholder='<iframe src="https://www.google.com/maps/embed?pb=...!2d-7.53!3d33.59..."></iframe>'
                className="w-full px-3 py-2 rounded-xl border border-[#e5dfd3] text-xs font-mono"
              />
              <div className="mt-2 flex items-center gap-2 text-xs">
                <MapPin className="w-4 h-4 text-[#b8862d]" />
                {liveCoords ? (
                  <span className="text-emerald-700 font-semibold">
                    Coordonnées extraites : {liveCoords.lat.toFixed(6)}, {liveCoords.lng.toFixed(6)}
                  </span>
                ) : (
                  <span className="text-[#5a6662]">
                    Aucune coordonnée (!2d / !3d) détectée pour le moment.
                  </span>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="block text-xs font-semibold text-[#5a6662] mb-1">
                {t.admin.mapPreview}
              </span>
              <LeafletMap
                coords={liveCoords}
                title={nomFr || 'Masjid'}
                positionUrl={position}
                iframeHtml={iframe}
                heightClass="h-48"
              />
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
