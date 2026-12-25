import { NextResponse } from 'next/server';
import { getPrefectureById, getMasjidsByPrefecture } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const prefectureId = parseInt(id, 10);
    if (isNaN(prefectureId)) {
      return NextResponse.json({ success: false, error: 'Invalid prefecture ID' }, { status: 400 });
    }
    const prefecture = getPrefectureById(prefectureId);
    if (!prefecture) {
      return NextResponse.json({ success: false, error: 'Prefecture not found' }, { status: 404 });
    }
    const masjids = getMasjidsByPrefecture(prefectureId);
    return NextResponse.json({ success: true, data: { prefecture, masjids } });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
