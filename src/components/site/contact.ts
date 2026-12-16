import { FALLBACK_CONTACT } from '@/lib/env';
import type { PublicSettings } from '@/lib/api/types';

export function contactFrom(s: PublicSettings | null) {
  return {
    phones: s?.phones?.length ? s.phones.map(localPhone) : FALLBACK_CONTACT.phones,
    instagram: s?.instagramHandle ?? FALLBACK_CONTACT.instagram,
    tiktok: s?.tiktokHandle ?? FALLBACK_CONTACT.tiktok,
    email: s?.contactEmail ?? null,
    address: s?.address ?? null,
    whatsapp: s?.whatsappNumber ?? null,
  };
}

/** "+2349073158159" → "09073158159" (how the business writes its numbers) */
export function localPhone(p: string) {
  return p.startsWith('+234') ? `0${p.slice(4)}` : p;
}

export const igUrl = (h: string) => `https://www.instagram.com/${h.replace(/^@/, '')}/`;
export const ttUrl = (h: string) => `https://www.tiktok.com/@${h.replace(/^@/, '')}`;
