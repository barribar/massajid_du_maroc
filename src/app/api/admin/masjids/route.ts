import { NextResponse } from 'next/server';
import { checkApiAuth } from '@/lib/auth';
import { getMasjidById, getPrefectureById, insertMasjid } from '@/lib/db';
import { masjidSchema } from '@/lib/validators';
import { revalidateAllPaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!checkApiAuth(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    const parsed = masjidSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Données invalides' },
        { status: 400 }
      );
    }
    if (!getPrefectureById(parsed.data.prefecture_id)) {
      return NextResponse.json({ success: false, error: 'Préfecture parente introuvable' }, { status: 400 });
    }

    const id = insertMasjid(parsed.data);
    revalidateAllPaths();
    return NextResponse.json({ success: true, data: getMasjidById(id) }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
