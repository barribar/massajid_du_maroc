'use client';

import React, { useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, X, ExternalLink } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { SmartImage } from './SmartImage';

export interface LightboxSlide {
  src: string;
  caption?: string;
  masjidId?: number;
  masjidName?: string;
}

interface LightboxModalProps {
  slides: LightboxSlide[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
}

export function LightboxModal({
  slides,
  currentIndex,
  isOpen,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const { t } = useLanguage();

  const handlePrev = useCallback(() => {
    if (slides.length <= 1) return;
    onChangeIndex((currentIndex - 1 + slides.length) % slides.length);
  }, [currentIndex, onChangeIndex, slides.length]);

  const handleNext = useCallback(() => {
    if (slides.length <= 1) return;
    onChangeIndex((currentIndex + 1) % slides.length);
  }, [currentIndex, onChangeIndex, slides.length]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, handlePrev, handleNext]);

  if (!isOpen || slides.length === 0) return null;

  const currentSlide = slides[currentIndex] || slides[0];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#071f17]/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.details.photos}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[#faf7f2] border border-[#b8862d]/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#0b4f3e] text-[#faf7f2] border-b border-[#b8862d]/40">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#b8862d]/20 border border-[#b8862d]/50 text-[#f3dfb0] shrink-0">
              {currentIndex + 1} {t.lightbox.counter} {slides.length}
            </span>
            {currentSlide.caption && (
              <p className="text-sm font-medium truncate text-[#faf7f2]/95">
                {currentSlide.caption}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label={t.lightbox.close}
          >
            <X className="w-4 h-4" />
            <span>{t.lightbox.close}</span>
          </button>
        </div>

        {/* Centered Image Frame */}
        <div className="relative bg-[#101815] flex items-center justify-center min-h-[300px] max-h-[68vh] p-3">
          <SmartImage
            src={currentSlide.src}
            alt={currentSlide.caption || t.details.photos}
            className="max-h-[64vh] w-auto max-w-full object-contain rounded-lg select-none"
          />
        </div>

        {/* Controls Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-white border-t border-[#e5dfd3]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={slides.length <= 1}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#faf7f2] border border-[#e5dfd3] text-[#1c2421] hover:border-[#0b4f3e] hover:text-[#0b4f3e] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{t.lightbox.previous}</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={slides.length <= 1}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#0b4f3e] text-white hover:bg-[#146c55] disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <span>{t.lightbox.next}</span>
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>

          {currentSlide.masjidId && (
            <Link
              href={`/masjids/${currentSlide.masjidId}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0b4f3e] hover:text-[#b8862d] transition-colors"
            >
              <span>{currentSlide.masjidName || t.common.openMasjid}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
