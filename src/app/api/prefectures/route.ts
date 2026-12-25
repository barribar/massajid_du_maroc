import { NextResponse } from 'next/server';
import { getAllPrefectures, getPrefecturesByProvince } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const provinceId = searchParams.get('province_id');

    let prefectures;
    if (provinceId) {
      const parsed = parseInt(provinceId, 10);
      if (isNaN(parsed)) {
        return NextResponse.json({ success: false, error: 'Invalid province_id' }, { status: 400 });
      }
      prefectures = getPrefecturesByProvince(parsed);
    } else {
      prefectures = getAllPrefectures();
    }

    return NextResponse.json({ success: true, data: prefectures });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
