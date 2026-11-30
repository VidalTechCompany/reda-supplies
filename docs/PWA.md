# PWA architecture

## 1. Why a hand-written service worker

The mandatory stack is Next.js 16, whose build pipeline defaults to Turbopack. The
maintained Next.js PWA integrations (Serwist, next-pwa) are webpack-plugin based; their
peer ranges allow Next 14+ but the plugin does not participate in a Turbopack build.
Rather than pin the project to a legacy bundler, this project ships a standards-based
service worker (`public/sw.js`) with no third-party dependency. Behaviour is fully
controlled and auditable, and the install criteria are met by the manifest + worker.

## 2. Manifest

`src/app/manifest.ts` (served at `/manifest.webmanifest`):

- name `Reda Supplies`, short name `REDA`
- `start_url` `/`, `scope` `/`, `display` `standalone`
- `theme_color` `#193B18`, `background_color` `#F5F8F2`
- 192/512 `any` icons + 192/512 `maskable` icons
- shortcuts: Home, Products, Latest Updates, Contact

Icons are generated from the official logo by `scripts/generate-icons.mjs`
(maskable variants keep the artwork inside the 80% safe zone).

## 3. Caching strategy

| Request type | Strategy | Cache |
| --- | --- | --- |
| `/_next/static/*` | Cache first | `reda-assets-v1` |
| Images (`/_next/image`, `/icons`, `/images`) | Cache first, LRU-trimmed to 60 | `reda-images-v1` |
| Public pages (`/`, `/products`, `/news`, `/about`, `/services`, `/gallery`, `/contact`, `/quote`) | Stale while revalidate, trimmed to 40 | `reda-content-v1` |
| Navigations | Network first → cache → `/` → `/offline` | `reda-content-v1` |
| Everything else | Network only | — |

### Never cached

- `/admin`, `/api`, `/auth`, `/login`, `/logout`
- Any request with an `Authorization` header
- RSC/prefetch payloads (`RSC: 1` header or `_rsc` query)
- Supabase endpoints (cross-origin, skipped)

This guarantees private dashboard data and customer enquiry data can never be served
from a shared device cache.

## 4. Offline behaviour

- The app shell and the branded `/offline` page are precached on install.
- Navigations fall back to the last cached public page, then `/offline`.
- A fixed banner reports **offline** and offers **Retry**; a second banner confirms
  reconnection.
- Enquiry and quote forms detect `navigator.onLine`:
  - offline → the form explains the enquiry has **not** been sent and keeps the values;
  - with explicit consent the values are stored in IndexedDB (`src/lib/pwa/drafts.ts`);
  - a **Retry** action re-submits the same values once online;
  - a successful send deletes the local draft.
- The app never reports success for an offline submission.

## 5. Install experience

`src/components/pwa/` contains:

- `pwa-provider.tsx` — captures `beforeinstallprompt`, tracks `appinstalled`,
  standalone detection, online/offline state, service-worker update state.
- `install-button.tsx` — real install button; falls back to an illustrated guide
  (iOS: Share → Add to Home Screen; other browsers: menu → Install app).
- `install-banner.tsx` — dismissible banner (dismissal remembered for 7 days).
- `update-banner.tsx` — “A new version is ready → Refresh”.
- `connection-banner.tsx` — offline / back-online indicators.
- `bottom-nav.tsx` — Home · Products · Updates · Contact (mobile only, safe-area aware).

The install CTA hides itself once the app is installed, and never renders a dead button.

## 6. Web Push (optional)

- Permission is requested **only** after an explicit tap in `/admin/settings`.
- Subscriptions are stored in `push_subscriptions`, readable only by their owner.
- `POST /api/push/send` requires an authenticated staff user.
- Without VAPID keys `sendPushToAll` returns `{ skipped: true }` and the UI says so —
  delivery is never implied when it is not configured.

## 7. Updating the app

Bump `VERSION` in `public/sw.js`, deploy, and installed clients are prompted to refresh.
`SKIP_WAITING` is only sent when the user taps **Refresh**.