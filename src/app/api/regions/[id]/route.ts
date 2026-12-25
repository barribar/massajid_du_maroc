import { NextResponse } from 'next/server';
import { getRegionById, getProvincesByRegion } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const regionId = parseInt(id, 10);
    if (isNaN(regionId)) {
      return NextResponse.json({ success: false, error: 'Invalid region ID' }, { status: 400 });
    }
    const region = getRegionById(regionId);
    if (!region) {
      return NextResponse.json({ success: false, error: 'Region not found' }, { status: 404 });
    }
    const provinces = getProvincesByRegion(regionId);
    return NextResponse.json({ success: true, data: { region, provinces } });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
