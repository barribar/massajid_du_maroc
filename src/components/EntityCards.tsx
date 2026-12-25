'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, ExternalLink, BookOpen, Building2, Compass, Images as ImagesIcon } from 'lucide-react';
import { Region, Province, Prefecture, Masjid, MasjidWithHierarchy } from '@/types/db';
import { useLanguage } from './LanguageProvider';
import { getDisplayName, getSecondaryName } from '@/lib/i18n';
import {
  getEntityImageUrl,
  getMasjidGalleryImageUrl,
  getMasjidMainImageUrl,
  isValidImageEntry,
} from '@/lib/images';
import { extractCoordinates } from '@/lib/geo';
import { SmartImage } from './SmartImage';
import { Breadcrumb, BreadcrumbItem } from './Breadcrumb';
import { LeafletMap } from './LeafletMap';
import { LightboxModal, LightboxSlide } from './LightboxModal';

// ==========================================
// REGIONS GRID
// ==========================================
export function RegionsGrid({
  regions,
  compactImages = false,
}: {
  regions: Region[];
  compactImages?: boolean;
}) {
  const { locale, t } = useLanguage();

  if (regions.length === 0) {
    return (
      <div className="py-12 text-center bg-white rounded-2xl border border-[#e5dfd3] text-[#5a6662]">
        {t.common.noItems}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {regions.map((region) => {
        const primaryName = getDisplayName(region, locale);
        const secondaryName = getSecondaryName(region, locale);

        return (
          <Link
            key={region.id}
            href={`/regions/${region.id}`}
            className="group bg-white arch-frame border border-[#e5dfd3] hover:border-[#b8862d] shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col"
          >
            <div
              className={`relative w-full overflow-hidden bg-[#07382b] ${
                compactImages
                  ? 'mx-auto mt-4 aspect-[4/3] w-[min(100%-2rem,16rem)] rounded-xl'
                  : 'aspect-[16/10]'
              }`}
            >
              <SmartImage
                src={getEntityImageUrl(region.image)}
                alt={primaryName}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {!compactImages && <div className="absolute inset-0 bg-gradient-to-t from-[#072017]/75 via-transparent to-transparent" />}
              <div className={`absolute bottom-3 start-3 end-3 flex items-end justify-between gap-2 ${compactImages ? 'justify-center' : ''}`}>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#0b4f3e]/90 border border-[#b8862d]/60 text-[#f3dfb0] backdrop-blur-xs">
                  {region.provinces_count ?? 0} {t.counts.provinces}
                </span>
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3
                  className={`text-lg font-bold text-[#1c2421] group-hover:text-[#0b4f3e] transition-colors ${
                    locale === 'ar' ? 'font-arabic-serif text-xl' : 'font-display-fr text-2xl'
                  }`}
                >
                  {primaryName}
                </h3>
                {secondaryName && (
                  <p
                    className={`text-sm text-[#5a6662] mt-1 ${
                      locale === 'fr' ? 'font-arabic-serif text-base' : ''
                    }`}
                  >
                    {secondaryName}
                  </p>
                )}
              </div>
              {region.com && (
                <p className="text-xs text-[#5a6662] mt-3 line-clamp-2">{region.com}</p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

// ==========================================
// PROVINCES GRID + REGION HEADER
// ==========================================
export function RegionDetailHeader({ region }: { region: Region }) {
  const { locale, t } = useLanguage();
  const primaryName = getDisplayName(region, locale);
  const secondaryName = getSecondaryName(region, locale);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: t.breadcrumbs.regions, href: '/regions' },
    { label: primaryName },
  ];

  return (
    <>
      <Breadcrumb items={breadcrumbs} />
      <div className="bg-white border border-[#b8862d]/35 rounded-2xl p-6 sm:p-8 mb-8 shadow-xs flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="w-full md:w-52 aspect-[16/10] rounded-xl overflow-hidden bg-[#07382b] border border-[#e5dfd3] shrink-0">
          <SmartImage
            src={getEntityImageUrl(region.image)}
            alt={primaryName}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h1
            className={`text-2xl sm:text-4xl font-bold text-[#0b4f3e] ${
              locale === 'ar' ? 'font-arabic-serif' : 'font-display-fr'
            }`}
          >
            {primaryName}
          </h1>
          {secondaryName && (
            <p className="text-lg text-[#5a6662] mt-1 font-arabic-serif">{secondaryName}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#faf7f2] border border-[#b8862d]/40 text-[#0b4f3e]">
              {region.provinces_count ?? 0} {t.counts.provinces}
            </span>
            {region.wikipedia_url && (
              <a
                href={region.wikipedia_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0b4f3e] hover:text-[#b8862d] underline underline-offset-4"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.details.wikipedia}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export function ProvincesGrid({ provinces }: { provinces: Province[] }) {
  const { locale, t } = useLanguage();

  if (provinces.length === 0) {
    return (
      <div className="py-12 text-center bg-white rounded-2xl border border-[#e5dfd3] text-[#5a6662]">
        {t.common.noItems}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {provinces.map((province) => {
        const primaryName = getDisplayName(province, locale);
        const secondaryName = getSecondaryName(province, locale);

        return (
          <Link
            key={province.id}
            href={`/provinces/${province.id}`}
            className="group bg-white arch-frame border border-[#e5dfd3] hover:border-[#b8862d] shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#07382b]">
              <SmartImage
                src={getEntityImageUrl(province.image)}
                alt={primaryName}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 start-3">
                {province.jihat && (
                  <span
                    dir="rtl"
                    className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#b8862d] text-[#072017] shadow-sm font-arabic-ui"
                  >
                    {province.jihat}
                  </span>
                )}
              </div>
              <div className="absolute bottom-3 start-3">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#0b4f3e]/90 border border-[#b8862d]/60 text-[#f3dfb0]">
                  {province.prefectures_count ?? 0} {t.counts.prefectures}
                </span>
              </div>
            </div>
            <div className="p-5 flex-1">
              <h3 className="text-lg font-bold text-[#1c2421] group-hover:text-[#0b4f3e] transition-colors">
                {primaryName}
              </h3>
              {secondaryName && (
                <p className="text-sm text-[#5a6662] mt-1 font-arabic-serif">{secondaryName}</p>
              )}
              {province.region_nomFr && (
                <p className="text-xs text-[#b8862d] font-medium mt-2.5">
                  {getDisplayName(
                    { nomFr: province.region_nomFr, nomAr: province.region_nomAr },
                    locale
                  )}
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

// ==========================================
// PREFECTURES GRID + PROVINCE HEADER
// ==========================================
export function ProvinceDetailHeader({ province }: { province: Province }) {
  const { locale, t } = useLanguage();
  const primaryName = getDisplayName(province, locale);
  const secondaryName = getSecondaryName(province, locale);
  const regionName = getDisplayName(
    { nomFr: province.region_nomFr, nomAr: province.region_nomAr },
    locale
  );

  const breadcrumbs: BreadcrumbItem[] = [
    { label: regionName || t.breadcrumbs.regions, href: `/regions/${province.region_id}` },
    { label: primaryName },
  ];

  return (
    <>
      <Breadcrumb items={breadcrumbs} />
      <div className="bg-white border border-[#b8862d]/35 rounded-2xl p-6 sm:p-8 mb-8 shadow-xs flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="w-full md:w-52 aspect-[16/10] rounded-xl overflow-hidden bg-[#07382b] border border-[#e5dfd3] shrink-0">
          <SmartImage
            src={getEntityImageUrl(province.image)}
            alt={primaryName}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            {province.jihat && (
              <span
                dir="rtl"
                className="px-3 py-0.5 rounded-full text-xs font-bold bg-[#b8862d]/20 border border-[#b8862d] text-[#0b4f3e] font-arabic-ui"
              >
                {province.jihat}
              </span>
            )}
            <span className="text-xs font-medium text-[#5a6662]">{regionName}</span>
          </div>
          <h1
            className={`text-2xl sm:text-4xl font-bold text-[#0b4f3e] ${
              locale === 'ar' ? 'font-arabic-serif' : 'font-display-fr'
            }`}
          >
            {primaryName}
          </h1>
          {secondaryName && (
            <p className="text-lg text-[#5a6662] mt-1 font-arabic-serif">{secondaryName}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#faf7f2] border border-[#b8862d]/40 text-[#0b4f3e]">
              {province.prefectures_count ?? 0} {t.counts.prefectures}
            </span>
            {province.wikipedia_url && (
              <a
                href={province.wikipedia_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0b4f3e] hover:text-[#b8862d] underline underline-offset-4"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.details.wikipedia}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export function PrefecturesGrid({ prefectures }: { prefectures: Prefecture[] }) {
  const { locale, t } = useLanguage();

  if (prefectures.length === 0) {
    return (
      <div className="py-12 text-center bg-white rounded-2xl border border-[#e5dfd3] text-[#5a6662]">
        {t.common.noItems}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {prefectures.map((pref) => {
        const primaryName = getDisplayName(pref, locale);
        const secondaryName = getSecondaryName(pref, locale);

        return (
          <Link
            key={pref.id}
            href={`/prefectures/${pref.id}`}
            className="group bg-white arch-frame border border-[#e5dfd3] hover:border-[#b8862d] shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#07382b]">
              <SmartImage
                src={getEntityImageUrl(pref.image)}
                alt={primaryName}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-3 start-3">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#0b4f3e]/90 border border-[#b8862d]/60 text-[#f3dfb0]">
                  {pref.masjid_count ?? 0} {t.counts.masjids}
                </span>
              </div>
            </div>
            <div className="p-5 flex-1">
              <h3 className="text-lg font-bold text-[#1c2421] group-hover:text-[#0b4f3e] transition-colors">
                {primaryName}
              </h3>
              {secondaryName && (
                <p className="text-sm text-[#5a6662] mt-1 font-arabic-serif">{secondaryName}</p>
              )}
              {pref.province_nomFr && (
                <p className="text-xs text-[#b8862d] font-medium mt-2.5">
                  {getDisplayName(
                    { nomFr: pref.province_nomFr, nomAr: pref.province_nomAr },
                    locale
                  )}
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

// ==========================================
// MASJIDS GRID + PREFECTURE HEADER
// ==========================================
export function PrefectureDetailHeader({ prefecture }: { prefecture: Prefecture }) {
  const { locale, t } = useLanguage();
  const primaryName = getDisplayName(prefecture, locale);
  const secondaryName = getSecondaryName(prefecture, locale);
  const regionName = getDisplayName(
    { nomFr: prefecture.region_nomFr, nomAr: prefecture.region_nomAr },
    locale
  );
  const provinceName = getDisplayName(
    { nomFr: prefecture.province_nomFr, nomAr: prefecture.province_nomAr },
    locale
  );

  const breadcrumbs: BreadcrumbItem[] = [
    ...(prefecture.region_id
      ? [{ label: regionName || t.breadcrumbs.regions, href: `/regions/${prefecture.region_id}` }]
      : []),
    { label: provinceName || t.breadcrumbs.provinces, href: `/provinces/${prefecture.province_id}` },
    { label: primaryName },
  ];

  return (
    <>
      <Breadcrumb items={breadcrumbs} />
      <div className="bg-white border border-[#b8862d]/35 rounded-2xl p-6 sm:p-8 mb-8 shadow-xs flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="w-full md:w-52 aspect-[16/10] rounded-xl overflow-hidden bg-[#07382b] border border-[#e5dfd3] shrink-0">
          <SmartImage
            src={getEntityImageUrl(prefecture.image)}
            alt={primaryName}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-[#b8862d] mb-1">
            {[regionName, provinceName].filter(Boolean).join(' › ')}
          </p>
          <h1
            className={`text-2xl sm:text-4xl font-bold text-[#0b4f3e] ${
              locale === 'ar' ? 'font-arabic-serif' : 'font-display-fr'
            }`}
          >
            {primaryName}
          </h1>
          {secondaryName && (
            <p className="text-lg text-[#5a6662] mt-1 font-arabic-serif">{secondaryName}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#faf7f2] border border-[#b8862d]/40 text-[#0b4f3e]">
              {prefecture.masjid_count ?? 0} {t.counts.masjids}
            </span>
            {prefecture.wikipedia_url && (
              <a
                href={prefecture.wikipedia_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0b4f3e] hover:text-[#b8862d] underline underline-offset-4"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.details.wikipedia}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export function MasjidsGrid({ masjids }: { masjids: Masjid[] }) {
  const { locale, t } = useLanguage();

  if (masjids.length === 0) {
    return (
      <div className="py-12 text-center bg-white rounded-2xl border border-[#e5dfd3] text-[#5a6662]">
        {t.common.noItems}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {masjids.map((masjid) => {
        const primaryName = getDisplayName(masjid, locale);
        const secondaryName = getSecondaryName(masjid, locale);

        return (
          <Link
            key={masjid.id}
            href={`/masjids/${masjid.id}`}
            className="group bg-white arch-frame border border-[#e5dfd3] hover:border-[#b8862d] shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#07382b]">
              <SmartImage
                src={getMasjidMainImageUrl(masjid.image_dir)}
                alt={primaryName}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-3 end-3">
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#072017]/80 text-[#f3dfb0] border border-[#b8862d]/40"
                  aria-label={`${(masjid.images_count ?? 0) + 1} ${t.counts.images}`}
                  title={`${(masjid.images_count ?? 0) + 1} ${t.counts.images}`}
                >
                  <ImagesIcon className="w-3 h-3" />
                  <span>{(masjid.images_count ?? 0) + 1}</span>
                </span>
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#1c2421] group-hover:text-[#0b4f3e] transition-colors">
                  {primaryName}
                </h3>
                {secondaryName && (
                  <p className="text-sm text-[#5a6662] mt-1 font-arabic-serif">{secondaryName}</p>
                )}
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#b8862d]/45 bg-[#faf7f2] px-3 py-1.5 text-xs font-semibold text-[#0b4f3e]">
                  <ImagesIcon className="h-3.5 w-3.5 text-[#b8862d]" aria-hidden="true" />
                  <span>{(masjid.images_count ?? 0) + 1} {t.counts.images}</span>
                </span>
              </div>
              {masjid.quartier && (
                <div className="flex items-center gap-1.5 text-xs text-[#5a6662] mt-3 pt-3 border-t border-[#e5dfd3]/70">
                  <MapPin className="w-3.5 h-3.5 text-[#b8862d] shrink-0" />
                  <span className="truncate">{masjid.quartier}</span>
                </div>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}

// ==========================================
// MASJID DETAIL VIEW (STRICT READ-ONLY)
// ==========================================
export function MasjidDetailView({ masjid }: { masjid: MasjidWithHierarchy }) {
  const { locale, t } = useLanguage();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const primaryName = getDisplayName(masjid, locale);
  const secondaryName = getSecondaryName(masjid, locale);

  const regionName = getDisplayName(
    { nomFr: masjid.region_nomFr, nomAr: masjid.region_nomAr },
    locale
  );
  const provinceName = getDisplayName(
    { nomFr: masjid.province_nomFr, nomAr: masjid.province_nomAr },
    locale
  );
  const prefectureName = getDisplayName(
    { nomFr: masjid.prefecture_nomFr, nomAr: masjid.prefecture_nomAr },
    locale
  );

  const breadcrumbs: BreadcrumbItem[] = [
    ...(masjid.region_id
      ? [{ label: regionName || t.breadcrumbs.regions, href: `/regions/${masjid.region_id}` }]
      : []),
    ...(masjid.province_id
      ? [{ label: provinceName || t.breadcrumbs.provinces, href: `/provinces/${masjid.province_id}` }]
      : []),
    { label: prefectureName || t.breadcrumbs.prefectures, href: `/prefectures/${masjid.prefecture_id}` },
    { label: primaryName },
  ];

  const coords = extractCoordinates(masjid.iframe) || extractCoordinates(masjid.position);

  const validGalleryImages = masjid.images.filter((img) => isValidImageEntry(img.njpg));

  const slides: LightboxSlide[] = [
    {
      src: getMasjidMainImageUrl(masjid.image_dir),
      caption: `${primaryName} — ${t.lightbox.mainPhoto}`,
    },
    ...validGalleryImages.map((img) => ({
      src: getMasjidGalleryImageUrl(masjid.image_dir, img.njpg),
      caption: `${primaryName} — ${img.njpg}`,
    })),
  ];

  return (
    <div>
      <Breadcrumb items={breadcrumbs} />

      {/* Header Hero */}
      <div className="bg-white border border-[#b8862d]/40 rounded-2xl overflow-hidden shadow-sm mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Primary Photo */}
          <div className="lg:col-span-5 relative aspect-[4/3] lg:aspect-auto lg:min-h-[320px] bg-[#07382b]">
            <button
              type="button"
              onClick={() => {
                setLightboxIndex(0);
                setLightboxOpen(true);
              }}
              className="w-full h-full block group cursor-zoom-in"
            >
              <SmartImage
                src={getMasjidMainImageUrl(masjid.image_dir)}
                alt={primaryName}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </button>
          </div>

          {/* Info Column */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#b8862d] mb-2">
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {[regionName, provinceName, prefectureName].filter(Boolean).join(' › ')}
                </span>
              </div>
              <h1
                className={`text-3xl sm:text-4xl font-bold text-[#0b4f3e] ${
                  locale === 'ar' ? 'font-arabic-serif' : 'font-display-fr'
                }`}
              >
                {primaryName}
              </h1>
              {secondaryName && (
                <p className="text-xl text-[#5a6662] mt-1 font-arabic-serif">{secondaryName}</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#e5dfd3]">
                {masjid.quartier && (
                  <div className="bg-[#faf7f2] p-3.5 rounded-xl border border-[#e5dfd3]">
                    <span className="text-xs font-medium text-[#5a6662] block">
                      {t.details.district}
                    </span>
                    <span className="text-sm font-semibold text-[#1c2421] mt-0.5 block">
                      {masjid.quartier}
                    </span>
                  </div>
                )}

                {masjid.adresse && masjid.adresse.trim() && (
                  <div className="bg-[#faf7f2] p-3.5 rounded-xl border border-[#e5dfd3]">
                    <span className="text-xs font-medium text-[#5a6662] block">
                      {t.details.address}
                    </span>
                    <span className="text-sm font-semibold text-[#1c2421] mt-0.5 block">
                      {masjid.adresse}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {masjid.facebook_url && masjid.facebook_url.trim() && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={masjid.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#faf7f2] border border-[#b8862d]/40 hover:border-[#0b4f3e] text-sm font-medium text-[#0b4f3e] transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-[#b8862d]" />
                  <span>{t.details.facebookNote}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Grid: Commentary + Gallery & Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: History / Comments + Thumbnails */}
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-white border border-[#e5dfd3] rounded-2xl p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#0b4f3e] flex items-center gap-2 mb-4 pb-3 border-b border-[#e5dfd3]">
              <Building2 className="w-5 h-5 text-[#b8862d]" />
              <span>{t.details.comments}</span>
            </h2>
            {masjid.commentaire && masjid.commentaire.trim() ? (
              <div
                dir="auto"
                className="text-base leading-relaxed text-[#1c2421] whitespace-pre-line font-arabic-serif"
              >
                {masjid.commentaire}
              </div>
            ) : (
              <p className="text-sm text-[#5a6662] italic">{t.details.noComments}</p>
            )}
          </section>

          {/* Miniatures / Photo Gallery */}
          <section className="bg-white border border-[#e5dfd3] rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#e5dfd3]">
              <h2 className="text-lg font-bold text-[#0b4f3e] flex items-center gap-2">
                <ImagesIcon className="w-5 h-5 text-[#b8862d]" />
                <span>{t.details.photos}</span>
              </h2>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#faf7f2] border border-[#e5dfd3] text-[#5a6662]">
                {slides.length} {t.counts.images}
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {slides.map((slide, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setLightboxIndex(idx);
                    setLightboxOpen(true);
                  }}
                  className="group relative aspect-square rounded-xl overflow-hidden bg-[#07382b] border border-[#e5dfd3] hover:border-[#b8862d] transition-all cursor-zoom-in"
                >
                  <SmartImage
                    src={slide.src}
                    alt={slide.caption || primaryName}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  {idx === 0 && (
                    <span className="absolute bottom-1.5 start-1.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#0b4f3e]/90 text-[#f3dfb0]">
                      01
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Interactive Leaflet Map */}
        <div className="lg:col-span-5">
          <section className="bg-white border border-[#e5dfd3] rounded-2xl p-6 shadow-xs sticky top-24">
            <h2 className="text-lg font-bold text-[#0b4f3e] flex items-center gap-2 mb-4 pb-3 border-b border-[#e5dfd3]">
              <MapPin className="w-5 h-5 text-[#b8862d]" />
              <span>{t.details.location}</span>
            </h2>
            <LeafletMap
              coords={coords}
              title={primaryName}
              subtitle={masjid.quartier || prefectureName}
              positionUrl={masjid.position}
              iframeHtml={masjid.iframe}
            />
          </section>
        </div>
      </div>

      <LightboxModal
        slides={slides}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
