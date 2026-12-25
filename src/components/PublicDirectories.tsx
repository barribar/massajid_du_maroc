'use client';

import React, { useState, useMemo } from 'react';
import { Region, Province, Prefecture, Masjid, AdminStats } from '@/types/db';
import { useLanguage } from './LanguageProvider';
import { getDisplayName } from '@/lib/i18n';
import { SearchBar } from './SearchBar';
import { RegionsGrid, ProvincesGrid, PrefecturesGrid, MasjidsGrid } from './EntityCards';
import { Breadcrumb } from './Breadcrumb';

export function HomeHeroAndRegions({
  regions,
  stats,
}: {
  regions: Region[];
  stats: AdminStats;
}) {
  const { locale, t } = useLanguage();

  return (
    <div>
      {/* Moroccan-Andalusian Architectural Hero */}
      <section className="zellige-pattern-bg text-[#faf7f2] border-b-2 border-[#b8862d]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-3xl mx-auto text-center">
            <h1
              className={`text-3xl sm:text-5xl font-bold text-white tracking-tight ${
                locale === 'ar' ? 'font-arabic-serif leading-snug' : 'font-display-fr'
              }`}
            >
              {t.siteTitle}
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#faf7f2]/85 max-w-2xl mx-auto">
              {t.siteSubtitle}
            </p>

            {/* Live Search Box */}
            <div className="mt-8">
              <SearchBar />
            </div>

            {/* Subtle real SQLite summary counts */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-[#f3dfb0]">
              <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-[#b8862d]/40">
                <strong className="text-white">{stats.regions}</strong> {t.nav.regions}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-[#b8862d]/40">
                <strong className="text-white">{stats.provinces}</strong> {t.counts.provinces}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-[#b8862d]/40">
                <strong className="text-white">{stats.prefectures}</strong> {t.counts.prefectures}
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-[#b8862d]/40">
                <strong className="text-white">{stats.masjids}</strong> {t.counts.masjids}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Regions Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex items-end justify-between gap-4 mb-6 pb-3 border-b border-[#b8862d]/30">
          <div>
            <h2
              className={`text-2xl sm:text-3xl font-bold text-[#0b4f3e] ${
                locale === 'ar' ? 'font-arabic-serif' : 'font-display-fr'
              }`}
            >
              {t.nav.regions}
            </h2>
          </div>
          <span className="text-sm font-medium text-[#5a6662]">
            {regions.length} {t.nav.regions}
          </span>
        </div>

        <RegionsGrid regions={regions} compactImages />
      </section>
    </div>
  );
}

export function RegionsDirectory({ regions }: { regions: Region[] }) {
  const { locale, t } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={[{ label: t.nav.regions }]} />
      <div className="flex items-end justify-between mb-6 pb-3 border-b border-[#b8862d]/30">
        <h1
          className={`text-3xl sm:text-4xl font-bold text-[#0b4f3e] ${
            locale === 'ar' ? 'font-arabic-serif' : 'font-display-fr'
          }`}
        >
          {t.nav.regions}
        </h1>
        <span className="text-sm font-medium text-[#5a6662]">
          {regions.length} {t.nav.regions}
        </span>
      </div>
      <RegionsGrid regions={regions} />
    </div>
  );
}

export function ProvincesDirectory({
  provinces,
  regions,
}: {
  provinces: Province[];
  regions: Region[];
}) {
  const { locale, t } = useLanguage();
  const [regionFilter, setRegionFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    if (regionFilter === 'all') return provinces;
    const rid = parseInt(regionFilter, 10);
    return provinces.filter((p) => p.region_id === rid);
  }, [provinces, regionFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={[{ label: t.nav.provinces }]} />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#b8862d]/30">
        <div>
          <h1
            className={`text-3xl sm:text-4xl font-bold text-[#0b4f3e] ${
              locale === 'ar' ? 'font-arabic-serif' : 'font-display-fr'
            }`}
          >
            {t.nav.provinces}
          </h1>
          <p className="text-sm text-[#5a6662] mt-1">
            {filtered.length} {t.counts.provinces}
          </p>
        </div>

        <div className="w-full sm:w-72">
          <label className="sr-only" htmlFor="region-filter">
            {t.common.filterByRegion}
          </label>
          <select
            id="region-filter"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#e5dfd3] focus:border-[#0b4f3e] text-sm text-[#1c2421]"
          >
            <option value="all">
              {t.common.all} — {t.nav.regions}
            </option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {getDisplayName(r, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ProvincesGrid provinces={filtered} />
    </div>
  );
}

export function PrefecturesDirectory({
  prefectures,
  provinces,
}: {
  prefectures: Prefecture[];
  provinces: Province[];
}) {
  const { locale, t } = useLanguage();
  const [provinceFilter, setProvinceFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    if (provinceFilter === 'all') return prefectures;
    const pid = parseInt(provinceFilter, 10);
    return prefectures.filter((pr) => pr.province_id === pid);
  }, [prefectures, provinceFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={[{ label: t.nav.prefectures }]} />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#b8862d]/30">
        <div>
          <h1
            className={`text-3xl sm:text-4xl font-bold text-[#0b4f3e] ${
              locale === 'ar' ? 'font-arabic-serif' : 'font-display-fr'
            }`}
          >
            {t.nav.prefectures}
          </h1>
          <p className="text-sm text-[#5a6662] mt-1">
            {filtered.length} {t.counts.prefectures}
          </p>
        </div>

        <div className="w-full sm:w-72">
          <label className="sr-only" htmlFor="province-filter">
            {t.common.filterByProvince}
          </label>
          <select
            id="province-filter"
            value={provinceFilter}
            onChange={(e) => setProvinceFilter(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#e5dfd3] focus:border-[#0b4f3e] text-sm text-[#1c2421]"
          >
            <option value="all">
              {t.common.all} — {t.nav.provinces}
            </option>
            {provinces.map((p) => (
              <option key={p.id} value={p.id}>
                {getDisplayName(p, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <PrefecturesGrid prefectures={filtered} />
    </div>
  );
}

export function MasjidsDirectory({
  masjids,
  regions,
}: {
  masjids: Masjid[];
  regions: Region[];
}) {
  const { locale, t } = useLanguage();
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [textFilter, setTextFilter] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 24;

  const filtered = useMemo(() => {
    const q = textFilter.trim().toLowerCase();
    return masjids.filter((m) => {
      if (regionFilter !== 'all' && m.region_id !== parseInt(regionFilter, 10)) {
        return false;
      }
      if (q) {
        const hay = [m.nomFr, m.nomAr, m.quartier, m.adresse, m.prefecture_nomFr, m.prefecture_nomAr]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [masjids, regionFilter, textFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={[{ label: t.nav.masjids }]} />
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#b8862d]/30">
        <div>
          <h1
            className={`text-3xl sm:text-4xl font-bold text-[#0b4f3e] ${
              locale === 'ar' ? 'font-arabic-serif' : 'font-display-fr'
            }`}
          >
            {t.nav.masjids}
          </h1>
          <p className="text-sm text-[#5a6662] mt-1">
            {filtered.length} {t.counts.masjids}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <input
            type="search"
            value={textFilter}
            onChange={(e) => {
              setTextFilter(e.target.value);
              setPage(1);
            }}
            placeholder={t.search.placeholder}
            className="w-full sm:w-64 px-3.5 py-2.5 rounded-xl bg-white border border-[#e5dfd3] focus:border-[#0b4f3e] text-sm text-[#1c2421]"
          />
          <select
            value={regionFilter}
            onChange={(e) => {
              setRegionFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-60 px-3.5 py-2.5 rounded-xl bg-white border border-[#e5dfd3] focus:border-[#0b4f3e] text-sm text-[#1c2421]"
          >
            <option value="all">
              {t.common.all} — {t.nav.regions}
            </option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {getDisplayName(r, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <MasjidsGrid masjids={paginated} />

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between bg-white border border-[#e5dfd3] rounded-xl px-4 py-3 text-sm text-[#5a6662]">
          <span>
            {t.common.page} {safePage} {t.common.of} {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3.5 py-1.5 rounded-lg border border-[#e5dfd3] bg-[#faf7f2] hover:border-[#0b4f3e] disabled:opacity-40"
            >
              {t.common.previousPage}
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3.5 py-1.5 rounded-lg border border-[#e5dfd3] bg-[#faf7f2] hover:border-[#0b4f3e] disabled:opacity-40"
            >
              {t.common.nextPage}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
