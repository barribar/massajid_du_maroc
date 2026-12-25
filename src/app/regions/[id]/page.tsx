import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { getRegionById, getProvincesByRegion } from '@/lib/db';
import { RegionDetailHeader, ProvincesGrid } from '@/components/EntityCards';
import { Locale, getDisplayName } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const region = getRegionById(parseInt(id, 10));
  if (!region) return { title: 'Region' };
  const cookieStore = await cookies();
  const locale: Locale = cookieStore.get('massajid_locale')?.value === 'ar' ? 'ar' : 'fr';
  return { title: getDisplayName(region, locale) };
}

export default async function RegionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const regionId = parseInt(id, 10);
  if (isNaN(regionId)) notFound();

  const region = getRegionById(regionId);
  if (!region) notFound();

  const provinces = getProvincesByRegion(regionId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <RegionDetailHeader region={region} />
      <ProvincesGrid provinces={provinces} />
    </div>
  );
}
