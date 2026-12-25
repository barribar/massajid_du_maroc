import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getAllMasjids, getAllRegions } from '@/lib/db';
import { MasjidsDirectory } from '@/components/PublicDirectories';
import { Locale, translations } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies();
  const locale: Locale = cookieStore.get('massajid_locale')?.value === 'ar' ? 'ar' : 'fr';
  return { title: translations[locale].nav.masjids };
}

export default function MasjidsPage() {
  const masjids = getAllMasjids(1000, 0);
  const regions = getAllRegions();
  return <MasjidsDirectory masjids={masjids} regions={regions} />;
}
