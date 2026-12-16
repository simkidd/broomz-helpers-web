# Broomz Helpers — Website & Booking Platform

Public website, online booking, customer accounts and admin console for **Broomz Empire Limited** (*Broomz Helpers — Protecting Spaces. Protecting Lives.*).

This is the **frontend only**. It talks to the separately deployed NestJS API (`broomz-helpers-api`) over REST and contains no business data of its own.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · TanStack Query · React Hook Form + Zod · Sonner · FullCalendar · Framer Motion · Lucide.

## Quick start

```bash
npm install
cp .env.example .env.local     # set NEXT_PUBLIC_API_URL to your running API
npm run dev                    # http://localhost:3001
```

The API must be running (see its README) with `FRONTEND_URL=http://localhost:3001` so CORS allows this origin. Seed the API once to get the eight services and a first Super Admin.

| Script | |
|---|---|
| `npm run dev` / `build` / `start` | Develop / production build / serve (port 3001) |
| `npm test` | Unit tests (money, phone, form and booking-requirement validation) |
| `npm run typecheck` / `npm run lint` | TypeScript / ESLint |

## Environment

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | API base **including** `/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | This site's public URL (sitemap, robots, Open Graph, canonical) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional — only when the number is **confirmed WhatsApp-enabled** |

## Routes

Public: `/`, `/about`, `/services`, `/services/[slug]`, `/booking`, `/booking/confirmation`, `/contact`, `/products`, `/products/[slug]`
Customer: `/account/login`, `/account/register`, `/account/bookings`, `/account/bookings/[reference]` (+ `/account/forgot-password`, `/account/reset-password`)
Admin: `/admin/login`, `/admin`, `/admin/bookings`, `/admin/calendar`, `/admin/services`, `/admin/products`, `/admin/staff`, `/admin/customers`, `/admin/payments`, `/admin/enquiries`, `/admin/settings` (+ `/admin/forgot-password`, `/admin/reset-password`)

The two `reset-password` pages are where the API's password-reset emails link to.

## How it works

**No fake data.** Every list, price, slot and payment status comes from the API. If the API is unreachable you see an honest error state with a retry — never invented services, availability or payment confirmations. There are no development fixtures.

**Booking (6 steps).** Service → service-specific requirements (rendered from the service's `bookingFields`, validated by a Zod schema generated from them and again by the API) → date & time (only slots the server returns; days/slots re-fetched on conflict) → contact & location → review → submit. Guests and signed-in customers both work. The server's field errors are mapped back to the right step. Cleaning-product services show a product picker with quantities instead of a time slot.

**Payments (Paystack).** After an admin approves a quotation, the booking shows what can be paid (deposit / full / balance). The site asks the API to initialise a checkout, redirects to Paystack, and on return calls the API's verify endpoint and shows **its** result. The amount is computed by the API; the browser cannot influence it, and a redirect alone never marks anything paid.

**Auth.** Access tokens (15 min) live only in memory. The rotating refresh token lives in an **httpOnly cookie** set by Next route handlers (`/api/auth/*`), so browser JavaScript can never read it. `src/proxy.ts` sends visitors without a session cookie to the right login page; the API enforces every permission, and `RequireAuth` additionally hides screens a role can't use. Admin navigation is role-aware: Super Admin/Admin see everything; Operations Managers don't get user/refund/settings-write actions; **Staff see only Bookings and Calendar, limited to their assigned jobs**.

**Admin.** Dashboard (counts, verified revenue, recent bookings) · bookings (search, filter, sort, approve with quote/deposit, reject, reschedule, assign staff with conflict feedback, notes, progress) · FullCalendar day/week/month with closed-day shading and staff on events · services (pricing model, deposit rule, duration/buffer/capacity, image upload, booking-requirement builder, activate/deactivate) · products with images · staff with working hours · customers · payments with refunds · enquiries · settings (business details, booking rules, opening hours, holidays).

**WhatsApp & contact.** The floating button is WhatsApp click-to-chat **only if** a confirmed WhatsApp number is set (API settings or env). Otherwise it is a "Call us" button using your real phone number. No number is guessed. The business phones (09073158159, 09032751456), Instagram (@broomsempirelimited) and TikTok (@precious_helpers) come from the API settings with those values as the fallback; no email or address is shown until an admin saves them.

## Design & content notes

* Colours: Deep Navy `#071B3B`, Corporate Blue `#102B55`, Gold `#C69A36`, White, Paper `#F7F7F5` (Tailwind v4 `@theme` tokens in `globals.css`).
* Typography uses system serif/sans stacks (no external font requests, so the build is self-contained). To use web fonts, add them with `next/font` in `app/layout.tsx` and point `--font-serif` / `--font-sans` at them.
* **Photography:** none is bundled or invented. See `public/images/README.md` — upload real photos via the admin (or add `hero.jpg`); until then branded panels are shown. Remote images use a plain `<img loading="lazy">` so any bucket/CDN host works without `next/image` host configuration; run your photos through compression before upload.
* Copy that makes factual claims was kept to what you provided; "Why choose Broomz" describes how the platform works (reviewed requests, real availability, agreed quotations, verified payments) rather than invented statistics.
* Accessibility: skip link, labelled forms with `aria-describedby` errors, keyboard-operable calendar and menus, native `<dialog>` for modals, reduced-motion respected, visible focus.
* SEO: per-page metadata, Open Graph image, JSON-LD for services, `sitemap.xml` (includes live services/products), `robots.txt` (blocks `/admin`, `/account`, `/api`).

## Deployment

Any Node host works; Vercel is the simplest.
1. Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` in the project environment.
2. Deploy (`npm run build` / `npm start`, or Vercel's default).
3. On the API set `FRONTEND_URL` to this site's exact origin (`https://…`) and `PAYSTACK_CALLBACK_URL` to `https://<site>/booking/confirmation`.
4. Use a custom domain on HTTPS — the refresh cookie is `Secure` in production.

Cookie note: the site and API can be on different domains; the browser only talks to the API with the bearer token in memory, while the refresh cookie is set on **this site's** domain by its own route handlers.

## Structure

```
src/app/(public)/…       marketing pages, booking, account  (server-rendered, API data cached 60–300 s)
src/app/admin/…          login pages + (console)/ pages behind the role-aware shell
src/app/api/auth/…       login / register / refresh / logout → NestJS, refresh token in httpOnly cookie
src/components/          ui primitives, site chrome, booking wizard, admin components
src/lib/                 api client + types, format helpers (kobo↔naira, Africa/Lagos dates), zod schemas
```
