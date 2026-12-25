import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { getPrefectureById, getMasjidsByPrefecture } from '@/lib/db';
import { PrefectureDetailHeader, MasjidsGrid } from '@/components/EntityCards';
import { Locale, getDisplayName } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const prefecture = getPrefectureById(parseInt(id, 10));
  if (!prefecture) return { title: 'Préfecture' };
  const cookieStore = await cookies();
  const locale: Locale = cookieStore.get('massajid_locale')?.value === 'ar' ? 'ar' : 'fr';
  return { title: getDisplayName(prefecture, locale) };
}

export default async function PrefectureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const prefectureId = parseInt(id, 10);
  if (isNaN(prefectureId)) notFound();

  const prefecture = getPrefectureById(prefectureId);
  if (!prefecture) notFound();

  const masjids = getMasjidsByPrefecture(prefectureId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <PrefectureDetailHeader prefecture={prefecture} />
      <MasjidsGrid masjids={masjids} />
    </div>
  );
}
