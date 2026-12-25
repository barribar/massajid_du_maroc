'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Plus,
  Edit3,
  Trash2,
  UploadCloud,
  LogOut,
  Map,
  Building2,
  Images as ImagesIcon,
  Layers,
  Navigation,
  ExternalLink,
} from 'lucide-react';
import { Region, Province, Prefecture, Masjid, AdminStats } from '@/types/db';
import { getEntityImageUrl, getMasjidMainImageUrl } from '@/lib/images';
import { SmartImage } from '../SmartImage';
import { useLanguage } from '../LanguageProvider';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { DeployGitHubModal } from './DeployGitHubModal';
import { RegionFormModal } from './RegionFormModal';
import { ProvinceFormModal } from './ProvinceFormModal';
import { PrefectureFormModal } from './PrefectureFormModal';
import { MasjidFormModal } from './MasjidFormModal';
import { ImagesManager } from './ImagesManager';

type AdminTab = 'regions' | 'provinces' | 'prefectures' | 'masjids' | 'images';

interface AdminDashboardProps {
  initialRegions: Region[];
  initialProvinces: Province[];
  initialPrefectures: Prefecture[];
  initialMasjids: Masjid[];
  initialStats: AdminStats;
}

export function AdminDashboard({
  initialRegions,
  initialProvinces,
  initialPrefectures,
  initialMasjids,
  initialStats,
}: AdminDashboardProps) {
  const { t } = useLanguage();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTab>('masjids');
  const [regions, setRegions] = useState<Region[]>(initialRegions);
  const [provinces, setProvinces] = useState<Province[]>(initialProvinces);
  const [prefectures, setPrefectures] = useState<Prefecture[]>(initialPrefectures);
  const [masjids, setMasjids] = useState<Masjid[]>(initialMasjids);
  const [stats, setStats] = useState<AdminStats>(initialStats);
  const [filterText, setFilterText] = useState('');

  // Form modals
  const [regionModal, setRegionModal] = useState<{ open: boolean; item: Region | null }>({
    open: false,
    item: null,
  });
  const [provinceModal, setProvinceModal] = useState<{ open: boolean; item: Province | null }>({
    open: false,
    item: null,
  });
  const [prefectureModal, setPrefectureModal] = useState<{
    open: boolean;
    item: Prefecture | null;
  }>({ open: false, item: null });
  const [masjidModal, setMasjidModal] = useState<{ open: boolean; item: Masjid | null }>({
    open: false,
    item: null,
  });

  // Delete modal
  const [deleteState, setDeleteState] = useState<{
    open: boolean;
    type: 'regions' | 'provinces' | 'prefectures' | 'masjids';
    id: number;
    name: string;
    childrenCount: number;
    childrenLabel: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // GitHub Deploy modal
  const [deployOpen, setDeployOpen] = useState(false);

  const reloadAllData = useCallback(async () => {
    try {
      const [regRes, provRes, prefRes, masRes, imgRes] = await Promise.all([
        fetch('/api/regions', { cache: 'no-store' }),
        fetch('/api/provinces', { cache: 'no-store' }),
        fetch('/api/prefectures', { cache: 'no-store' }),
        fetch('/api/masjids?limit=1000', { cache: 'no-store' }),
        fetch('/api/images?limit=1', { cache: 'no-store' }),
      ]);
      const [regJson, provJson, prefJson, masJson, imgJson] = await Promise.all([
        regRes.json(),
        provRes.json(),
        prefRes.json(),
        masRes.json(),
        imgRes.json(),
      ]);

      const nextRegions = regJson.data || [];
      const nextProvs = provJson.data || [];
      const nextPrefs = prefJson.data || [];
      const nextMasjids = masJson.data || [];

      setRegions(nextRegions);
      setProvinces(nextProvs);
      setPrefectures(nextPrefs);
      setMasjids(nextMasjids);
      setStats({
        regions: nextRegions.length,
        provinces: nextProvs.length,
        prefectures: nextPrefs.length,
        masjids: masJson.total ?? nextMasjids.length,
        images: imgJson.total ?? stats.images,
      });
      router.refresh();
    } catch {
      router.refresh();
    }
  }, [router, stats.images]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.refresh();
  };

  const handleConfirmDelete = async () => {
    if (!deleteState) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const res = await fetch(`/api/admin/${deleteState.type}/${deleteState.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setDeleteError(json.error || t.common.error);
        return;
      }
      setDeleteState(null);
      await reloadAllData();
    } catch {
      setDeleteError(t.common.error);
    } finally {
      setDeleting(false);
    }
  };

  const q = filterText.trim().toLowerCase();

  const filteredRegions = useMemo(
    () =>
      q
        ? regions.filter((r) => `${r.nomFr} ${r.nomAr || ''}`.toLowerCase().includes(q))
        : regions,
    [regions, q]
  );

  const filteredProvinces = useMemo(
    () =>
      q
        ? provinces.filter((p) =>
            `${p.nomFr} ${p.nomAr || ''} ${p.region_nomFr || ''}`.toLowerCase().includes(q)
          )
        : provinces,
    [provinces, q]
  );

  const filteredPrefectures = useMemo(
    () =>
      q
        ? prefectures.filter((pr) =>
            `${pr.nomFr} ${pr.nomAr || ''} ${pr.province_nomFr || ''}`.toLowerCase().includes(q)
          )
        : prefectures,
    [prefectures, q]
  );

  const filteredMasjids = useMemo(
    () =>
      q
        ? masjids.filter((m) =>
            `${m.nomFr} ${m.nomAr || ''} ${m.quartier || ''} ${m.prefecture_nomFr || ''}`
              .toLowerCase()
              .includes(q)
          )
        : masjids,
    [masjids, q]
  );

  const tabs: { key: AdminTab; label: string; count: number; icon: React.ReactNode }[] = [
    { key: 'regions', label: t.admin.regions, count: stats.regions, icon: <Map className="w-4 h-4" /> },
    {
      key: 'provinces',
      label: t.admin.provinces,
      count: stats.provinces,
      icon: <Layers className="w-4 h-4" />,
    },
    {
      key: 'prefectures',
      label: t.admin.prefectures,
      count: stats.prefectures,
      icon: <Navigation className="w-4 h-4" />,
    },
    {
      key: 'masjids',
      label: t.admin.masjids,
      count: stats.masjids,
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      key: 'images',
      label: t.admin.images,
      count: stats.images,
      icon: <ImagesIcon className="w-4 h-4" />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Bar */}
      <div className="bg-white border border-[#b8862d]/40 rounded-2xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0b4f3e]">{t.admin.title}</h1>
          <p className="text-sm text-[#5a6662] mt-0.5">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setDeployOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b4f3e] hover:bg-[#146c55] text-white text-sm font-semibold shadow-xs transition-colors"
          >
            <UploadCloud className="w-4 h-4 text-[#d7ad5c]" />
            <span>{t.admin.deployButton}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#e5dfd3] bg-[#faf7f2] hover:border-red-300 hover:text-red-700 text-sm font-medium text-[#1c2421] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.admin.logout}</span>
          </button>
        </div>
      </div>

      {/* Tabs + Quick Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setFilterText('');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors border ${
                activeTab === tab.key
                  ? 'bg-[#0b4f3e] text-white border-[#0b4f3e]'
                  : 'bg-white text-[#1c2421] border-[#e5dfd3] hover:border-[#b8862d]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  activeTab === tab.key
                    ? 'bg-[#b8862d] text-[#072017]'
                    : 'bg-[#faf7f2] text-[#5a6662]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {activeTab !== 'images' && (
          <div className="flex items-center gap-2.5">
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filtrer..."
              className="px-3.5 py-2 rounded-xl border border-[#e5dfd3] bg-white text-sm w-48 sm:w-56"
            />
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'regions') setRegionModal({ open: true, item: null });
                if (activeTab === 'provinces') setProvinceModal({ open: true, item: null });
                if (activeTab === 'prefectures') setPrefectureModal({ open: true, item: null });
                if (activeTab === 'masjids') setMasjidModal({ open: true, item: null });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#b8862d] hover:bg-[#a17424] text-[#072017] text-sm font-bold shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.admin.addNew}</span>
            </button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'images' ? (
        <ImagesManager masjids={masjids} onChanged={reloadAllData} />
      ) : (
        <div className="bg-white border border-[#e5dfd3] rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead className="bg-[#faf7f2] border-b border-[#e5dfd3] text-xs font-semibold text-[#5a6662]">
                <tr>
                  <th className="px-4 py-3 text-start w-16">ID</th>
                  <th className="px-4 py-3 text-start w-20">Photo</th>
                  <th className="px-4 py-3 text-start">Nom FR / AR</th>
                  <th className="px-4 py-3 text-start">Hiérarchie / Détails</th>
                  <th className="px-4 py-3 text-end">{t.admin.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5dfd3]">
                {activeTab === 'regions' &&
                  filteredRegions.map((r) => (
                    <tr key={r.id} className="hover:bg-[#faf7f2]/60">
                      <td className="px-4 py-3 font-mono text-xs text-[#5a6662]">#{r.id}</td>
                      <td className="px-4 py-3">
                        <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#07382b] border border-[#e5dfd3]">
                          <SmartImage
                            src={getEntityImageUrl(r.image)}
                            alt={r.nomFr}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#1c2421]">{r.nomFr}</p>
                        {r.nomAr && <p className="text-xs text-[#5a6662] font-arabic-serif">{r.nomAr}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5a6662]">
                        {r.provinces_count ?? 0} {t.counts.provinces}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setRegionModal({ open: true, item: r })}
                            className="p-2 rounded-lg text-[#0b4f3e] hover:bg-[#0b4f3e]/10"
                            title={t.admin.edit}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setDeleteState({
                                open: true,
                                type: 'regions',
                                id: r.id,
                                name: r.nomFr,
                                childrenCount: r.provinces_count ?? 0,
                                childrenLabel: t.counts.provinces,
                              });
                            }}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                            title={t.admin.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                {activeTab === 'provinces' &&
                  filteredProvinces.map((p) => (
                    <tr key={p.id} className="hover:bg-[#faf7f2]/60">
                      <td className="px-4 py-3 font-mono text-xs text-[#5a6662]">#{p.id}</td>
                      <td className="px-4 py-3">
                        <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#07382b] border border-[#e5dfd3]">
                          <SmartImage
                            src={getEntityImageUrl(p.image)}
                            alt={p.nomFr}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#1c2421]">{p.nomFr}</span>
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#b8862d]/20 text-[#0b4f3e]">
                            {p.jihat}
                          </span>
                        </div>
                        {p.nomAr && <p className="text-xs text-[#5a6662] font-arabic-serif">{p.nomAr}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5a6662]">
                        <p>{p.region_nomFr}</p>
                        <p>
                          {p.prefectures_count ?? 0} {t.counts.prefectures}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setProvinceModal({ open: true, item: p })}
                            className="p-2 rounded-lg text-[#0b4f3e] hover:bg-[#0b4f3e]/10"
                            title={t.admin.edit}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setDeleteState({
                                open: true,
                                type: 'provinces',
                                id: p.id,
                                name: p.nomFr,
                                childrenCount: p.prefectures_count ?? 0,
                                childrenLabel: t.counts.prefectures,
                              });
                            }}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                            title={t.admin.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                {activeTab === 'prefectures' &&
                  filteredPrefectures.map((pr) => (
                    <tr key={pr.id} className="hover:bg-[#faf7f2]/60">
                      <td className="px-4 py-3 font-mono text-xs text-[#5a6662]">#{pr.id}</td>
                      <td className="px-4 py-3">
                        <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#07382b] border border-[#e5dfd3]">
                          <SmartImage
                            src={getEntityImageUrl(pr.image)}
                            alt={pr.nomFr}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#1c2421]">{pr.nomFr}</p>
                        {pr.nomAr && <p className="text-xs text-[#5a6662] font-arabic-serif">{pr.nomAr}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5a6662]">
                        <p>
                          {pr.region_nomFr} › {pr.province_nomFr}
                        </p>
                        <p>
                          {pr.masjid_count ?? 0} {t.counts.masjids}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPrefectureModal({ open: true, item: pr })}
                            className="p-2 rounded-lg text-[#0b4f3e] hover:bg-[#0b4f3e]/10"
                            title={t.admin.edit}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setDeleteState({
                                open: true,
                                type: 'prefectures',
                                id: pr.id,
                                name: pr.nomFr,
                                childrenCount: pr.masjid_count ?? 0,
                                childrenLabel: t.counts.masjids,
                              });
                            }}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                            title={t.admin.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                {activeTab === 'masjids' &&
                  filteredMasjids.map((m) => (
                    <tr key={m.id} className="hover:bg-[#faf7f2]/60">
                      <td className="px-4 py-3 font-mono text-xs text-[#5a6662]">#{m.id}</td>
                      <td className="px-4 py-3">
                        <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#07382b] border border-[#e5dfd3]">
                          <SmartImage
                            src={getMasjidMainImageUrl(m.image_dir)}
                            alt={m.nomFr}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#1c2421]">{m.nomFr}</p>
                        {m.nomAr && <p className="text-xs text-[#5a6662] font-arabic-serif">{m.nomAr}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5a6662]">
                        <p>
                          {[m.region_nomFr, m.province_nomFr, m.prefecture_nomFr]
                            .filter(Boolean)
                            .join(' › ')}
                        </p>
                        <p className="mt-0.5">
                          {m.quartier ? `${m.quartier} — ` : ''}
                          {m.images_count ?? 0} {t.counts.images}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/masjids/${m.id}`}
                            target="_blank"
                            className="p-2 rounded-lg text-[#5a6662] hover:bg-[#faf7f2]"
                            title={t.details.viewDetails}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setMasjidModal({ open: true, item: m })}
                            className="p-2 rounded-lg text-[#0b4f3e] hover:bg-[#0b4f3e]/10"
                            title={t.admin.edit}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setDeleteState({
                                open: true,
                                type: 'masjids',
                                id: m.id,
                                name: m.nomFr,
                                childrenCount: m.images_count ?? 0,
                                childrenLabel: t.counts.images,
                              });
                            }}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                            title={t.admin.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <RegionFormModal
        isOpen={regionModal.open}
        initial={regionModal.item}
        onClose={() => setRegionModal({ open: false, item: null })}
        onSaved={reloadAllData}
      />

      <ProvinceFormModal
        isOpen={provinceModal.open}
        initial={provinceModal.item}
        regions={regions}
        onClose={() => setProvinceModal({ open: false, item: null })}
        onSaved={reloadAllData}
      />

      <PrefectureFormModal
        isOpen={prefectureModal.open}
        initial={prefectureModal.item}
        provinces={provinces}
        onClose={() => setPrefectureModal({ open: false, item: null })}
        onSaved={reloadAllData}
      />

      <MasjidFormModal
        isOpen={masjidModal.open}
        initial={masjidModal.item}
        regions={regions}
        provinces={provinces}
        prefectures={prefectures}
        onClose={() => setMasjidModal({ open: false, item: null })}
        onSaved={reloadAllData}
      />

      <DeleteConfirmModal
        isOpen={!!deleteState?.open}
        itemName={deleteState?.name || ''}
        childrenCount={deleteState?.childrenCount || 0}
        childrenLabel={deleteState?.childrenLabel || ''}
        error={deleteError}
        loading={deleting}
        onCancel={() => setDeleteState(null)}
        onConfirm={handleConfirmDelete}
      />

      <DeployGitHubModal isOpen={deployOpen} onClose={() => setDeployOpen(false)} />
    </div>
  );
}
