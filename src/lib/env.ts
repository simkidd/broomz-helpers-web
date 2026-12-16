export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1').replace(/\/$/, '');
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3001').replace(/\/$/, '');
export const WHATSAPP_ENV = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || null;

export const BRAND = {
  business: 'Broomz Empire Limited',
  name: 'Broomz Helpers',
  tagline: 'Protecting Spaces. Protecting Lives.',
};

/** Contact facts supplied by the business. The settings API can override them; nothing else is invented. */
export const FALLBACK_CONTACT = {
  phones: ['09073158159', '09032751456'],
  instagram: '@broomsempirelimited',
  tiktok: '@precious_helpers',
};
