import { NextResponse } from 'next/server';
import { checkApiAuth } from '@/lib/auth';
import { deleteMasjidImage, getMasjidImageById } from '@/lib/db';
import { revalidateAllPaths } from '@/lib/revalidate';

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!checkApiAuth(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }
  try {
    const { id } = await params;
    const imageId = parseInt(id, 10);
    if (isNaN(imageId)) {
      return NextResponse.json({ success: false, error: 'ID invalide' }, { status: 400 });
    }
    if (!getMasjidImageById(imageId)) {
      return NextResponse.json({ success: false, error: 'Image introuvable' }, { status: 404 });
    }

    deleteMasjidImage(imageId);
    revalidateAllPaths();
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
