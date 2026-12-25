import { NextResponse } from 'next/server';
import { getProvinceById, getPrefecturesByProvince } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const provinceId = parseInt(id, 10);
    if (isNaN(provinceId)) {
      return NextResponse.json({ success: false, error: 'Invalid province ID' }, { status: 400 });
    }
    const province = getProvinceById(provinceId);
    if (!province) {
      return NextResponse.json({ success: false, error: 'Province not found' }, { status: 404 });
    }
    const prefectures = getPrefecturesByProvince(provinceId);
    return NextResponse.json({ success: true, data: { province, prefectures } });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
