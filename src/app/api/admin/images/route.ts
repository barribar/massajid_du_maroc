import { NextResponse } from 'next/server';
import { checkApiAuth } from '@/lib/auth';
import { getMasjidById, getMasjidImageById, insertMasjidImage } from '@/lib/db';
import { masjidImageSchema } from '@/lib/validators';
import { revalidateAllPaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!checkApiAuth(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    const parsed = masjidImageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Données invalides' },
        { status: 400 }
      );
    }
    if (!getMasjidById(parsed.data.masjid_id)) {
      return NextResponse.json({ success: false, error: 'Mosquée introuvable' }, { status: 400 });
    }

    const id = insertMasjidImage(parsed.data);
    revalidateAllPaths();
    return NextResponse.json({ success: true, data: getMasjidImageById(id) }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('UNIQUE constraint failed')) {
      return NextResponse.json(
        { success: false, error: 'Cette image (njpg) existe déjà pour cette mosquée.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
