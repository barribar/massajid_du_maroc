import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { getMasjidById } from '@/lib/db';
import { MasjidDetailView } from '@/components/EntityCards';
import { Locale, getDisplayName } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const masjid = getMasjidById(parseInt(id, 10));
  if (!masjid) return { title: 'Masjid' };
  const cookieStore = await cookies();
  const locale: Locale = cookieStore.get('massajid_locale')?.value === 'ar' ? 'ar' : 'fr';
  const name = getDisplayName(masjid, locale);
  const description = [masjid.quartier, masjid.prefecture_nomFr, masjid.region_nomFr]
    .filter(Boolean)
    .join(' — ');
  return {
    title: name,
    description,
  };
}

export default async function MasjidDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const masjidId = parseInt(id, 10);
  if (isNaN(masjidId)) notFound();

  const masjid = getMasjidById(masjidId);
  if (!masjid) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <MasjidDetailView masjid={masjid} />
    </div>
  );
}
