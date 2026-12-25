import { NextResponse } from 'next/server';
import { getAllRegions } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const regions = getAllRegions();
    return NextResponse.json({ success: true, data: regions });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
