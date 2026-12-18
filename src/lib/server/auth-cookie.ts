import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { API_URL } from '@/lib/env';
import { unwrapApiResponse } from '@/lib/api/response';
import type { ApiResponse } from '@/lib/api/types';

/** The refresh token lives ONLY in this httpOnly cookie — browser JavaScript can never read it. */
export const REFRESH_COOKIE = 'bh_rt';
const MAX_AGE = 60 * 60 * 24 * 30;

export async function setRefreshCookie(token: string) {
  (await cookies()).set(REFRESH_COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: MAX_AGE,
  });
}

export async function clearRefreshCookie() {
  (await cookies()).set(REFRESH_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
}

export async function getRefreshCookie() {
  return (await cookies()).get(REFRESH_COOKIE)?.value;
}

interface TokenResponse { accessToken: string; refreshToken: string; expiresIn: number; user: unknown }

/** Forwards an auth call to the NestJS API; strips the refresh token out of the body and into the cookie. */
export async function proxyTokenCall(path: string, body: unknown, clientHeaders: Headers) {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': clientHeaders.get('user-agent') ?? 'broomz-web', 'X-Forwarded-For': clientHeaders.get('x-forwarded-for') ?? '' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json({ statusCode: 503, error: 'Service Unavailable', message: 'The booking service is unreachable right now. Please try again shortly.' }, { status: 503 });
  }
  const json: unknown = await res.json().catch(() => ({ message: 'Unexpected response from the server' }));
  if (!res.ok) {
    if (path.endsWith('/refresh')) await clearRefreshCookie();
    return NextResponse.json(json, { status: res.status });
  }
  const { refreshToken, ...safe } = unwrapApiResponse(
    json as ApiResponse<TokenResponse> | TokenResponse,
  );
  await setRefreshCookie(refreshToken);
  return NextResponse.json(safe);
}
