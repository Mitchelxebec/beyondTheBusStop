# Handoff: TypeScript backend, PWA, notifications and light redesign

Status as of 30 Nov 2026. This branch holds the **frontend** work. The rewritten
**backend** lives outside this repo (local folder `BTBS-BACKEND-main`, not yet
pushed anywhere). Both are needed for the features below to work.

---

## What changed in the frontend

### MVP features wired to the new backend
- **Anonymous search**: `/search`, `/routes/:id` and nearby essentials no longer need an account (PRD). Confirming a fare, reporting, saving and sharing send guests to log in and back (`?return=`).
- **One login for everyone**: `/auth/login` (`pages/auth/Login.tsx`). The account decides commuter vs business. `/auth/commuter/login` and `/auth/vendor/login` redirect there. `/auth/role-select` is now the *sign-up* chooser.
- **Saved routes sync to the account** (`services/savedRoutes.ts`): localStorage stays as an instant copy; writes sync to `/api/users/me/saved-routes`; local-only saves migrate up on first load.
- **Trusted contacts + "send trip"** (`components/TrustedContactsShare.tsx`, on the Share Trip page): up to 3 contacts, emailed route, fare, ETA and live link.
- **Safety layer** includes markets; **sponsored listings** are labelled and sorted first.
- **Fare reminder flow**: the "How much did you pay?" notification opens `/routes/:id?confirm=1`, which opens the confirm sheet.

### PWA
- New `public/manifest.json` (id, shortcuts, maskable icon), icons in `public/icons/` generated from **logo A** (original mark, transparent; tiles are white because home-screen icons must be opaque).
- `public/sw.js` v4: app shell + static assets cached; **API calls are not intercepted** (cross-origin SW fetches failed in testing). Offline fallback for public route data lives in `lib/axios.ts` instead (last good responses in localStorage).
- Install banner (`components/InstallPrompt.tsx`): native prompt on Android/desktop, Share → Add to Home Screen steps on iPhone.

### Notifications
- `lib/push.ts` (subscribe/unsubscribe, iOS rules), `hooks/useNotifications.ts`, `pages/Notifications.tsx` (inbox + device settings + "send a test"), bell with unread badge in the header.
- iPhone: push only works after Add to Home Screen (iOS 16.4+). The UI explains this.
- Logout unsubscribes the device; login re-links it.

### Mobile fixes
- iOS input zoom: all inputs are 16px on touch/narrow screens (`index.css`). Pinch-zoom is still allowed.
- Sideways overflow: `overflow-x: clip` on html/body, media capped at 100%, safe-area padding. Checked at 375px on the main pages: no horizontal scroll.

### Design
- Tokens in `src/index.css` `@theme`: `ink*`, `surface`, `line`, `brand-*` (teal; `brand-500` = logo teal `#00A996`), `accent` (logo yellow), `danger`. A codemod replaced ~80 hard-coded hex colours with these.
- Primary buttons are black pills; teal is for accents/status. Font: Inter.
- **Landing page** rebuilt from a Dribbble reference (monochrome, centred hero, 3D city map `components/landing/CityMap.tsx`).
- **Auth screens** share `AuthShell`/`AuthHeading` (`pages/auth/_shared.tsx`). Google buttons removed (no backend for it).
- **Navigation**: phones get a floating "liquid glass" tab bar (iOS style) with a sliding highlight; desktop gets top links. Guests see Log in / Sign up instead.
- **Confirm fare** is now a short sheet (big fare input, quick picks, 1–5 scales).
- Commuter home, search results, route cards and confidence badges redesigned; ALL-CAPS labels removed app-wide.
- **Motion** (`index.css` + `components/Reveal.tsx`): page fades, staggered auth content, sheet slide-ups, scroll reveals, moving route line. Disabled under `prefers-reduced-motion`.
- Maps: standard OpenStreetMap tiles softened with a CSS filter. Set `VITE_MAP_TILE_URL` / `VITE_MAP_TILE_ATTRIBUTION` for a hosted tile provider before real traffic (CARTO now needs a key; it was removed).

### Still to do
- Full redesign pass on: **route details** (in progress), saved routes, commuter profile, share trip, public trip, and all **vendor** screens (dashboard, analytics, listings, subscription, upgrade, profile). They already use the new colours/buttons/nav but not the new layouts.
- Not yet tested on a real iPhone/Android device (push + install + safe areas).

---

## Backend (separate folder, not in this repo)

Rewritten in TypeScript (`BTBS-BACKEND-main`): Express 5, Mongoose 9, Socket.IO, optional Redis.

- **Run**: `npm install && npm run build && npm start` (dev: `npm run dev`). Health: `GET /health`.
- **After first deploy**: `npm run db:migrate` (indexes, geo backfill, lowercase emails).
- **Env** (see its `.env.example`): `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGINS`, `FRONTEND_URL`, `MAPS_PROVIDER=osm|google`, `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` (generate with `npx web-push generate-vapid-keys`), Brevo, Paystack, Cloudinary, optional `REDIS_URL`.
- **New endpoints the frontend uses**: `/api/users/me/{saved-routes,recent-searches,trusted-contacts}`, `/api/trips/:id/notify`, `/api/notifications/*`, `/api/admin/*`, `expectedRole` now optional on `/api/auth/login`.
- **Search**: place autocomplete returns BTBS route stops and Lagos hubs first (`btbs:` place ids), then OpenStreetMap. Fixes "CMS" resolving to CMS Grammar School.
- **Pxxl**: build `npm install && npm run build`, start `npm start`, turn on WebSocket Support for the domain.
- 68/68 end-to-end smoke checks passed against a local MongoDB.

---

## Running locally

```bash
# backend (in BTBS-BACKEND-main)
cp .env.example .env   # set MONGO_URI, JWT_SECRET, VAPID keys
npm install && npm run dev

# frontend (this repo)
echo "VITE_API_BASE_URL=http://localhost:5000/api" > .env.local
npm install && npm run dev
```

Checks: `npx tsc -b`, `npx eslint src`, `npm run build` all pass on this branch.
