import { NextResponse } from 'next/server';
import { getMasjidsByPrefecture, getMasjidsPaginated } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const prefectureId = searchParams.get('prefecture_id');
    const provinceId = searchParams.get('province_id');
    const regionId = searchParams.get('region_id');
    const query = searchParams.get('q') || undefined;
    const limitParam = searchParams.get('limit');
    const offsetParam = searchParams.get('offset');

    if (prefectureId && !limitParam && !query) {
      const parsed = parseInt(prefectureId, 10);
      if (isNaN(parsed)) {
        return NextResponse.json({ success: false, error: 'Invalid prefecture_id' }, { status: 400 });
      }
      const masjids = getMasjidsByPrefecture(parsed);
      return NextResponse.json({ success: true, data: masjids, total: masjids.length });
    }

    const limit = limitParam ? Math.min(Math.max(parseInt(limitParam, 10) || 24, 1), 500) : 500;
    const offset = offsetParam ? Math.max(parseInt(offsetParam, 10) || 0, 0) : 0;

    const result = getMasjidsPaginated({
      limit,
      offset,
      query,
      regionId: regionId ? parseInt(regionId, 10) || undefined : undefined,
      provinceId: provinceId ? parseInt(provinceId, 10) || undefined : undefined,
      prefectureId: prefectureId ? parseInt(prefectureId, 10) || undefined : undefined,
    });

    return NextResponse.json({ success: true, data: result.items, total: result.total });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
