import Cookies from 'js-cookie';
import { COOKIE_KEYS } from '@/constants/cookies.constants';
import type { AuthUser } from '@/lib/api/types';

export function setAuthCookies(payload: { accessToken: string; refreshToken: string; user: AuthUser }) {
  const secure = process.env.NODE_ENV === 'production';
  Cookies.set(COOKIE_KEYS.AUTH_TOKEN, payload.accessToken, { expires: 7, sameSite: 'lax', secure });
  Cookies.set(COOKIE_KEYS.REFRESH_TOKEN, payload.refreshToken, { expires: 30, sameSite: 'lax', secure });
  Cookies.set(COOKIE_KEYS.USER, JSON.stringify(payload.user), { expires: 30, sameSite: 'lax', secure });
}

export function setUserCookie(user: AuthUser) {
  Cookies.set(COOKIE_KEYS.USER, JSON.stringify(user), { expires: 30, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
}

export function getUserCookie(): AuthUser | null {
  const value = Cookies.get(COOKIE_KEYS.USER);
  if (!value) return null;
  try {
    return JSON.parse(value) as AuthUser;
  } catch {
    Cookies.remove(COOKIE_KEYS.USER);
    return null;
  }
}

export function clearAuthCookies() {
  Cookies.remove(COOKIE_KEYS.AUTH_TOKEN);
  Cookies.remove(COOKIE_KEYS.REFRESH_TOKEN);
  Cookies.remove(COOKIE_KEYS.USER);
}

export function clearUserCookie() {
  Cookies.remove(COOKIE_KEYS.USER);
}
