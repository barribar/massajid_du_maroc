import { NextResponse } from 'next/server';
import { isServerAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const authenticated = await isServerAdmin();
  return NextResponse.json({ authenticated });
}
