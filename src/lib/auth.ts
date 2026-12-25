import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

const SESSION_COOKIE_NAME = 'massajid_admin_session';

function getAuthConfig() {
  const sessionSecret = process.env.SESSION_SECRET;
  const adminUser = process.env.ADMIN_USER;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!sessionSecret || sessionSecret.length < 32 || !adminUser || !adminPassword) {
    throw new Error('Configuration admin incomplète : SESSION_SECRET (32 caractères min.), ADMIN_USER et ADMIN_PASSWORD sont requis.');
  }

  return { sessionSecret, adminUser, adminPassword };
}

export interface SessionPayload {
  user: string;
  exp: number;
  iat: number;
}

/**
 * Signs payload using HMAC-SHA256
 */
export function signPayload(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const { sessionSecret } = getAuthConfig();
  const signature = crypto
    .createHmac('sha256', sessionSecret)
    .update(data)
    .digest('base64url');
  return `${data}.${signature}`;
}

/**
 * Verifies signed session token
 */
export function verifySessionToken(token: string | null | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [data, signature] = parts;
  let expectedSignature: Buffer;
  try {
    const { sessionSecret } = getAuthConfig();
    expectedSignature = crypto
      .createHmac('sha256', sessionSecret)
      .update(data)
      .digest();
    const providedSignature = Buffer.from(signature, 'base64url');
    if (
      providedSignature.length !== expectedSignature.length ||
      !crypto.timingSafeEqual(providedSignature, expectedSignature)
    ) {
      return null;
    }
  } catch {
    return null;
  }

  try {
    const payload: SessionPayload = JSON.parse(
      Buffer.from(data, 'base64url').toString('utf-8')
    );
    const now = Math.floor(Date.now() / 1000);
    if (
      !payload ||
      typeof payload.user !== 'string' ||
      !payload.user ||
      !Number.isInteger(payload.iat) ||
      !Number.isInteger(payload.exp) ||
      payload.exp <= now ||
      payload.iat > now
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Checks credentials against environment variables
 */
export function checkCredentials(user: string, pass: string): boolean {
  if (!user || !pass) return false;
  try {
    const { adminUser, adminPassword } = getAuthConfig();
    const userBuffer = Buffer.from(user);
    const expectedUserBuffer = Buffer.from(adminUser);
    const passBuffer = Buffer.from(pass);
    const expectedPassBuffer = Buffer.from(adminPassword);
    const userMatches =
      userBuffer.length === expectedUserBuffer.length &&
      crypto.timingSafeEqual(userBuffer, expectedUserBuffer);
    const passMatches =
      passBuffer.length === expectedPassBuffer.length &&
      crypto.timingSafeEqual(passBuffer, expectedPassBuffer);
    return userMatches && passMatches;
  } catch {
    return false;
  }
}

/**
 * Creates new session token valid for 7 days
 */
export function createSession(username: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    user: username,
    iat: now,
    exp: now + 7 * 24 * 60 * 60, // 7 days
  };
  return signPayload(payload);
}

/**
 * Verifies if current request is authenticated
 */
export async function isServerAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  return !!payload;
}

/**
 * Checks authentication for API Request
 */
export function checkApiAuth(req: NextRequest | Request): boolean {
  let token: string | undefined;

  // 1. Check Cookie
  const cookieHeader = req.headers.get('cookie');
  if (cookieHeader) {
    const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE_NAME}=([^;]*)`));
    if (match) {
      token = match[1];
    }
  }

  // 2. Check Authorization Bearer header
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  const payload = verifySessionToken(token);
  return !!payload;
}

export { SESSION_COOKIE_NAME };
