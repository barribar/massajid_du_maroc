import { NextResponse } from 'next/server';
import { checkCredentials, createSession, SESSION_COOKIE_NAME } from '@/lib/auth';
import { loginSchema } from '@/lib/validators';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Identifiants invalides' },
        { status: 400 }
      );
    }

    const { username, password } = parsed.data;
    if (!checkCredentials(username, password)) {
      return NextResponse.json(
        { success: false, error: 'Nom d’utilisateur ou mot de passe incorrect' },
        { status: 401 }
      );
    }

    const token = createSession(username);
    const response = NextResponse.json({ success: true, user: username });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, error: 'Connexion indisponible. Vérifiez la configuration du serveur.' },
      { status: 500 }
    );
  }
}
