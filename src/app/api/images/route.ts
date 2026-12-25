import { NextResponse } from 'next/server';
import { getGalleryImagesFeed } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '36', 10) || 36, 1), 100);
    const offset = Math.max(parseInt(searchParams.get('offset') || '0', 10) || 0, 0);
    const masjidIdParam = searchParams.get('masjid_id');
    const query = searchParams.get('q') || undefined;

    const result = getGalleryImagesFeed({
      limit,
      offset,
      masjidId: masjidIdParam ? parseInt(masjidIdParam, 10) || undefined : undefined,
      query,
    });

    return NextResponse.json({ success: true, data: result.items, total: result.total });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
