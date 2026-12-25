import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { getProvinceById, getPrefecturesByProvince } from '@/lib/db';
import { ProvinceDetailHeader, PrefecturesGrid } from '@/components/EntityCards';
import { Locale, getDisplayName } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const province = getProvinceById(parseInt(id, 10));
  if (!province) return { title: 'Province' };
  const cookieStore = await cookies();
  const locale: Locale = cookieStore.get('massajid_locale')?.value === 'ar' ? 'ar' : 'fr';
  return { title: getDisplayName(province, locale) };
}

export default async function ProvinceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const provinceId = parseInt(id, 10);
  if (isNaN(provinceId)) notFound();

  const province = getProvinceById(provinceId);
  if (!province) notFound();

  const prefectures = getPrefecturesByProvince(provinceId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ProvinceDetailHeader province={province} />
      <PrefecturesGrid prefectures={prefectures} />
    </div>
  );
}
