import React from 'react';
import type { Metadata } from 'next';
import { isServerAdmin } from '@/lib/auth';
import {
  getAllRegions,
  getAllProvinces,
  getAllPrefectures,
  getAllMasjids,
  getAdminStats,
} from '@/lib/db';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Administration',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isServerAdmin();

  if (!authenticated) {
    return <AdminLoginForm />;
  }

  const regions = getAllRegions();
  const provinces = getAllProvinces();
  const prefectures = getAllPrefectures();
  const masjids = getAllMasjids(1000, 0);
  const stats = getAdminStats();

  return (
    <AdminDashboard
      initialRegions={regions}
      initialProvinces={provinces}
      initialPrefectures={prefectures}
      initialMasjids={masjids}
      initialStats={stats}
    />
  );
}
