import { NextResponse } from 'next/server';
import { checkApiAuth } from '@/lib/auth';
import {
  countMasjidsByPrefecture,
  deletePrefecture,
  getPrefectureById,
  getProvinceById,
  updatePrefecture,
} from '@/lib/db';
import { prefectureSchema } from '@/lib/validators';
import { revalidateAllPaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!checkApiAuth(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }
  try {
    const { id } = await params;
    const prefectureId = parseInt(id, 10);
    if (isNaN(prefectureId)) {
      return NextResponse.json({ success: false, error: 'ID invalide' }, { status: 400 });
    }
    if (!getPrefectureById(prefectureId)) {
      return NextResponse.json({ success: false, error: 'Préfecture introuvable' }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = prefectureSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Données invalides' },
        { status: 400 }
      );
    }
    if (!getProvinceById(parsed.data.province_id)) {
      return NextResponse.json({ success: false, error: 'Province parente introuvable' }, { status: 400 });
    }

    updatePrefecture(prefectureId, parsed.data);
    revalidateAllPaths();
    return NextResponse.json({ success: true, data: getPrefectureById(prefectureId) });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!checkApiAuth(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }
  try {
    const { id } = await params;
    const prefectureId = parseInt(id, 10);
    if (isNaN(prefectureId)) {
      return NextResponse.json({ success: false, error: 'ID invalide' }, { status: 400 });
    }
    if (!getPrefectureById(prefectureId)) {
      return NextResponse.json({ success: false, error: 'Préfecture introuvable' }, { status: 404 });
    }

    const childCount = countMasjidsByPrefecture(prefectureId);
    if (childCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Impossible de supprimer cette préfecture : ${childCount} mosquée(s) y sont rattachées.`,
          childCount,
        },
        { status: 409 }
      );
    }

    deletePrefecture(prefectureId);
    revalidateAllPaths();
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
