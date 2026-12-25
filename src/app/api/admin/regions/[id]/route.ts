import { NextResponse } from 'next/server';
import { checkApiAuth } from '@/lib/auth';
import { countProvincesByRegion, deleteRegion, getRegionById, updateRegion } from '@/lib/db';
import { regionSchema } from '@/lib/validators';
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
    const regionId = parseInt(id, 10);
    if (isNaN(regionId)) {
      return NextResponse.json({ success: false, error: 'ID invalide' }, { status: 400 });
    }
    if (!getRegionById(regionId)) {
      return NextResponse.json({ success: false, error: 'Région introuvable' }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = regionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Données invalides' },
        { status: 400 }
      );
    }

    updateRegion(regionId, parsed.data);
    revalidateAllPaths();
    return NextResponse.json({ success: true, data: getRegionById(regionId) });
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
    const regionId = parseInt(id, 10);
    if (isNaN(regionId)) {
      return NextResponse.json({ success: false, error: 'ID invalide' }, { status: 400 });
    }
    if (!getRegionById(regionId)) {
      return NextResponse.json({ success: false, error: 'Région introuvable' }, { status: 404 });
    }

    const childCount = countProvincesByRegion(regionId);
    if (childCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Impossible de supprimer cette région : ${childCount} province(s) y sont rattachées.`,
          childCount,
        },
        { status: 409 }
      );
    }

    deleteRegion(regionId);
    revalidateAllPaths();
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
