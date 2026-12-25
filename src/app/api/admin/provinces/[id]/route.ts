import { NextResponse } from 'next/server';
import { checkApiAuth } from '@/lib/auth';
import {
  countPrefecturesByProvince,
  deleteProvince,
  getProvinceById,
  getRegionById,
  updateProvince,
} from '@/lib/db';
import { provinceSchema } from '@/lib/validators';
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
    const provinceId = parseInt(id, 10);
    if (isNaN(provinceId)) {
      return NextResponse.json({ success: false, error: 'ID invalide' }, { status: 400 });
    }
    if (!getProvinceById(provinceId)) {
      return NextResponse.json({ success: false, error: 'Province introuvable' }, { status: 404 });
    }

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

    updateProvince(provinceId, parsed.data);
    revalidateAllPaths();
    return NextResponse.json({ success: true, data: getProvinceById(provinceId) });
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
    const provinceId = parseInt(id, 10);
    if (isNaN(provinceId)) {
      return NextResponse.json({ success: false, error: 'ID invalide' }, { status: 400 });
    }
    if (!getProvinceById(provinceId)) {
      return NextResponse.json({ success: false, error: 'Province introuvable' }, { status: 404 });
    }

    const childCount = countPrefecturesByProvince(provinceId);
    if (childCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Impossible de supprimer cette province : ${childCount} préfecture(s) y sont rattachées.`,
          childCount,
        },
        { status: 409 }
      );
    }

    deleteProvince(provinceId);
    revalidateAllPaths();
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
