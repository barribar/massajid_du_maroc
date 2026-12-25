'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { X, Search, Images as ImagesIcon, ExternalLink } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { getDisplayName } from '@/lib/i18n';
import { getMasjidGalleryImageUrl } from '@/lib/images';
import { GalleryImageItem } from '@/types/db';
import { SmartImage } from './SmartImage';
import { LightboxModal, LightboxSlide } from './LightboxModal';

interface ImagesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ImagesModal({ isOpen, onClose }: ImagesModalProps) {
  const { locale, t } = useLanguage();
  const [items, setItems] = useState<GalleryImageItem[]>([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState('');
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const limit = 24;

  const fetchImages = useCallback(async (q: string, off: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(limit),
        offset: String(off),
      });
      if (q.trim()) {
        params.set('q', q.trim());
      }
      const res = await fetch(`/api/images?${params.toString()}`, { cache: 'no-store' });
      const json = await res.json();
      if (json.success) {
        setItems(json.data || []);
        setTotal(json.total || 0);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      fetchImages(query, offset);
    }, 200);
    return () => clearTimeout(timer);
  }, [isOpen, query, offset, fetchImages]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !lightboxOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, lightboxOpen, onClose]);

  if (!isOpen) return null;

  const slides: LightboxSlide[] = items.map((item) => {
    const masjidName = getDisplayName(
      { nomFr: item.masjid_nomFr, nomAr: item.masjid_nomAr },
      locale
    );
    return {
      src: getMasjidGalleryImageUrl(item.image_dir, item.njpg),
      caption: `${masjidName} — ${item.njpg}`,
      masjidId: item.masjid_id,
      masjidName,
    };
  });

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.floor(offset / limit) + 1;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#071f17]/75 backdrop-blur-sm p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={t.common.imagesModalTitle}
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-5xl max-h-[88vh] bg-[#faf7f2] border border-[#b8862d]/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="zellige-pattern-bg text-[#faf7f2] px-6 py-4 border-b border-[#b8862d]/40 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-lg bg-[#b8862d]/20 border border-[#b8862d]/40 text-[#f3dfb0]">
                <ImagesIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold truncate">{t.common.imagesModalTitle}</h2>
                <p className="text-xs text-[#faf7f2]/75 truncate">
                  {t.common.imagesModalSubtitle} ({total} {t.counts.images})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm transition-colors"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">{t.common.close}</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="px-6 py-3.5 bg-white border-b border-[#e5dfd3]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#5a6662] absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOffset(0);
                }}
                placeholder={t.common.imagesSearchPlaceholder}
                className="w-full ps-10 pe-4 py-2 rounded-xl border border-[#e5dfd3] bg-[#faf7f2] text-sm text-[#1c2421] focus:border-[#0b4f3e] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Gallery grid */}
          <div className="flex-1 overflow-y-auto p-6">
            {loading && items.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#5a6662]">{t.common.loading}</div>
            ) : items.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#5a6662]">{t.common.noItems}</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {items.map((item, idx) => {
                  const masjidName = getDisplayName(
                    { nomFr: item.masjid_nomFr, nomAr: item.masjid_nomAr },
                    locale
                  );
                  const imgUrl = getMasjidGalleryImageUrl(item.image_dir, item.njpg);

                  return (
                    <div
                      key={item.id}
                      className="group bg-white border border-[#e5dfd3] rounded-xl overflow-hidden shadow-xs hover:border-[#b8862d] transition-colors flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxIndex(idx);
                          setLightboxOpen(true);
                        }}
                        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0b4f3e]/5 text-start"
                      >
                        <SmartImage
                          src={imgUrl}
                          alt={masjidName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </button>
                      <div className="p-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1c2421] truncate">{masjidName}</p>
                          {item.quartier && (
                            <p className="text-[11px] text-[#5a6662] truncate">{item.quartier}</p>
                          )}
                        </div>
                        <Link
                          href={`/masjids/${item.masjid_id}`}
                          onClick={onClose}
                          title={t.common.openMasjid}
                          className="p-1.5 rounded-lg text-[#0b4f3e] hover:bg-[#0b4f3e]/10 shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pagination */}
          {total > limit && (
            <div className="px-6 py-3 bg-white border-t border-[#e5dfd3] flex items-center justify-between text-xs text-[#5a6662]">
              <span>
                {t.common.page} {currentPage} {t.common.of} {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={offset === 0}
                  onClick={() => setOffset(Math.max(0, offset - limit))}
                  className="px-3 py-1.5 rounded-lg border border-[#e5dfd3] bg-[#faf7f2] hover:border-[#0b4f3e] disabled:opacity-40"
                >
                  {t.common.previousPage}
                </button>
                <button
                  type="button"
                  disabled={offset + limit >= total}
                  onClick={() => setOffset(offset + limit)}
                  className="px-3 py-1.5 rounded-lg border border-[#e5dfd3] bg-[#faf7f2] hover:border-[#0b4f3e] disabled:opacity-40"
                >
                  {t.common.nextPage}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <LightboxModal
        slides={slides}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={setLightboxIndex}
      />
    </>
  );
}
