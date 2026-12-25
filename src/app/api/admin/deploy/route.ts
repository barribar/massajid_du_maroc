import { NextResponse } from 'next/server';
import { checkApiAuth } from '@/lib/auth';
import { deployDatabaseToGitHub } from '@/lib/github-deploy';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!checkApiAuth(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }

  const result = await deployDatabaseToGitHub();
  if (!result.success) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json(result);
}
