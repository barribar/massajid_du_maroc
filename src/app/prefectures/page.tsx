import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getAllPrefectures, getAllProvinces } from '@/lib/db';
import { PrefecturesDirectory } from '@/components/PublicDirectories';
import { Locale, translations } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies();
  const locale: Locale = cookieStore.get('massajid_locale')?.value === 'ar' ? 'ar' : 'fr';
  return { title: translations[locale].nav.prefectures };
}

export default function PrefecturesPage() {
  const prefectures = getAllPrefectures();
  const provinces = getAllProvinces();
  return <PrefecturesDirectory prefectures={prefectures} provinces={provinces} />;
}
