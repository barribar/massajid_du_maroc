import { NextResponse } from 'next/server';
import { checkApiAuth } from '@/lib/auth';
import {
  countImagesByMasjid,
  deleteMasjid,
  getMasjidById,
  getPrefectureById,
  updateMasjid,
} from '@/lib/db';
import { masjidSchema } from '@/lib/validators';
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
    const masjidId = parseInt(id, 10);
    if (isNaN(masjidId)) {
      return NextResponse.json({ success: false, error: 'ID invalide' }, { status: 400 });
    }
    if (!getMasjidById(masjidId)) {
      return NextResponse.json({ success: false, error: 'Mosquée introuvable' }, { status: 404 });
    }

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

    updateMasjid(masjidId, parsed.data);
    revalidateAllPaths();
    return NextResponse.json({ success: true, data: getMasjidById(masjidId) });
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
    const masjidId = parseInt(id, 10);
    if (isNaN(masjidId)) {
      return NextResponse.json({ success: false, error: 'ID invalide' }, { status: 400 });
    }
    if (!getMasjidById(masjidId)) {
      return NextResponse.json({ success: false, error: 'Mosquée introuvable' }, { status: 404 });
    }

    const childCount = countImagesByMasjid(masjidId);
    if (childCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Impossible de supprimer cette mosquée : ${childCount} image(s) y sont encore rattachées.`,
          childCount,
        },
        { status: 409 }
      );
    }

    deleteMasjid(masjidId);
    revalidateAllPaths();
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
