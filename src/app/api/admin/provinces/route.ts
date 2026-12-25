import { NextResponse } from 'next/server';
import { checkApiAuth } from '@/lib/auth';
import { getProvinceById, getRegionById, insertProvince } from '@/lib/db';
import { provinceSchema } from '@/lib/validators';
import { revalidateAllPaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!checkApiAuth(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    const parsed = provinceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Données invalides' },
        { status: 400 }
      );
    }
    if (!getRegionById(parsed.data.region_id)) {
      return NextResponse.json({ success: false, error: 'Région parente introuvable' }, { status: 400 });
    }

    const id = insertProvince(parsed.data);
    revalidateAllPaths();
    return NextResponse.json({ success: true, data: getProvinceById(id) }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
