import React from 'react';
import { getAllRegions, getAdminStats } from '@/lib/db';
import { HomeHeroAndRegions } from '@/components/PublicDirectories';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const regions = getAllRegions();
  const stats = getAdminStats();

  return <HomeHeroAndRegions regions={regions} stats={stats} />;
}
