'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { Search, X, MapPin } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { getDisplayName, getSecondaryName } from '@/lib/i18n';
import { getMasjidMainImageUrl } from '@/lib/images';
import { SearchResult } from '@/types/db';
import { SmartImage } from './SmartImage';

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setOpen(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          cache: 'no-store',
        });
        const json = await res.json();
        if (json.success) {
          setResults(json.data || []);
        }
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <div ref={containerRef} className={`relative w-full ${compact ? 'max-w-xl' : 'max-w-2xl mx-auto'}`}>
      <div className="relative flex items-center">
        <Search className="w-5 h-5 text-[#b8862d] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
        <input
          type="search"
          value={query}
          onFocus={() => {
            if (query.trim()) setOpen(true);
          }}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search.placeholder}
          aria-label={t.search.placeholder}
          className="w-full ps-12 pe-12 py-3.5 rounded-2xl bg-white text-[#1c2421] placeholder-[#5a6662]/75 border-2 border-[#b8862d]/40 focus:border-[#0b4f3e] shadow-lg text-sm sm:text-base transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
              setOpen(false);
            }}
            aria-label={t.search.clear}
            className="absolute top-1/2 -translate-y-1/2 end-3.5 p-1.5 rounded-lg text-[#5a6662] hover:bg-[#faf7f2] hover:text-[#1c2421]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute z-30 mt-2 w-full bg-white border border-[#b8862d]/40 rounded-2xl shadow-2xl overflow-hidden max-h-[65vh] flex flex-col">
          <div className="px-4 py-2.5 bg-[#faf7f2] border-b border-[#e5dfd3] flex items-center justify-between text-xs font-medium text-[#5a6662]">
            <span>{t.search.resultsTitle}</span>
            {!loading && (
              <span className="text-[#0b4f3e] font-semibold">
                {results.length} {t.search.totalFound}
              </span>
            )}
          </div>

          <div className="overflow-y-auto divide-y divide-[#e5dfd3]/70">
            {loading ? (
              <div className="p-6 text-center text-sm text-[#5a6662]">{t.search.searching}</div>
            ) : results.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#5a6662]">{t.search.noResults}</div>
            ) : (
              results.map((item) => {
                const primaryName = getDisplayName(item, locale);
                const secondaryName = getSecondaryName(item, locale);
                const prefName = getDisplayName(
                  { nomFr: item.prefecture_nomFr, nomAr: item.prefecture_nomAr },
                  locale
                );
                const regName = getDisplayName(
                  { nomFr: item.region_nomFr, nomAr: item.region_nomAr },
                  locale
                );

                return (
                  <Link
                    key={item.id}
                    href={`/masjids/${item.id}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3.5 p-3 hover:bg-[#faf7f2] transition-colors"
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#0b4f3e]/10 shrink-0 border border-[#e5dfd3]">
                      <SmartImage
                        src={getMasjidMainImageUrl(item.image_dir)}
                        alt={primaryName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-[#1c2421] truncate">
                          {primaryName}
                        </p>
                        {secondaryName && (
                          <p className="text-xs text-[#5a6662] truncate shrink-0">
                            {secondaryName}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#5a6662] mt-0.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#b8862d] shrink-0" />
                        <span className="truncate">
                          {[item.quartier, prefName, regName].filter(Boolean).join(' — ')}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
