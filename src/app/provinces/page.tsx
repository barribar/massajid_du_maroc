import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getAllProvinces, getAllRegions } from '@/lib/db';
import { ProvincesDirectory } from '@/components/PublicDirectories';
import { Locale, translations } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies();
  const locale: Locale = cookieStore.get('massajid_locale')?.value === 'ar' ? 'ar' : 'fr';
  return { title: translations[locale].nav.provinces };
}

export default function ProvincesPage() {
  const provinces = getAllProvinces();
  const regions = getAllRegions();
  return <ProvincesDirectory provinces={provinces} regions={regions} />;
}
