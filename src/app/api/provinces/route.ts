import { NextResponse } from 'next/server';
import { getAllProvinces, getProvincesByRegion } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const regionId = searchParams.get('region_id');

    let provinces;
    if (regionId) {
      const parsed = parseInt(regionId, 10);
      if (isNaN(parsed)) {
        return NextResponse.json({ success: false, error: 'Invalid region_id' }, { status: 400 });
      }
      provinces = getProvincesByRegion(parsed);
    } else {
      provinces = getAllProvinces();
    }

    return NextResponse.json({ success: true, data: provinces });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
