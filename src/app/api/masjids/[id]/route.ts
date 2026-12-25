import { NextResponse } from 'next/server';
import { getMasjidById } from '@/lib/db';
import { extractCoordinates } from '@/lib/geo';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const masjidId = parseInt(id, 10);
    if (isNaN(masjidId)) {
      return NextResponse.json({ success: false, error: 'Invalid masjid ID' }, { status: 400 });
    }
    const masjid = getMasjidById(masjidId);
    if (!masjid) {
      return NextResponse.json({ success: false, error: 'Masjid not found' }, { status: 404 });
    }
    const coords = extractCoordinates(masjid.iframe) || extractCoordinates(masjid.position);
    return NextResponse.json({
      success: true,
      data: {
        ...masjid,
        extracted_lat: coords?.lat ?? null,
        extracted_lng: coords?.lng ?? null,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
