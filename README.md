# REDA SUPPLIES — Mobile-first PWA

Reda Seedlings Limited (trading as **Reda Supplies**), Nakuru, Kenya.
Production domain: **https://redasupplies.co.ke**

A mobile-first, installable Progressive Web Application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui + Radix**, and **Supabase** (Postgres, Auth, Storage, Realtime, RLS).

---

## 1. What is included

| Area | Status |
| --- | --- |
| Mobile-first public website (home, products, product details, categories, services, news, gallery, contact, quote, legal) | Implemented |
| Mobile-first admin dashboard at `/admin` (products, news, media, gallery, enquiries, users, reports, settings, logs) | Implemented |
| Installable PWA (manifest, icons, service worker, install CTA, iOS guide, update prompt) | Implemented |
| Offline shell, branded offline page, connection indicators, consent-based enquiry drafts | Implemented |
| Supabase schema, RLS, storage policies, server actions | Implemented (migrations included) |
| Web Push (optional, env-gated) | Implemented, requires VAPID keys |
| Automated tests (Vitest unit, Playwright e2e) | Included |

> **No Supabase project is bundled.** Until you add the environment variables and run the migrations, the public catalogue falls back to the bundled seed data and the admin dashboard shows empty state with a setup notice. Enquiries are **never** reported as sent when Supabase is not configured.

---

## 2. Quick start

```bash
pnpm install
cp .env.example .env.local   # fill in Supabase values
pnpm dev                     # http://localhost:3000
```

PWA behaviour (service worker, install prompt) only registers in a production build:

```bash
pnpm build
pnpm start
```

### Scripts

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright end-to-end tests |
| `node scripts/generate-icons.mjs` | Regenerate PWA icons + OG image from the official logo |

---

## 3. Environment variables

See `.env.example`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Privileged jobs (push, admin client) |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical site URL |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | optional | Web Push public key |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | optional | Web Push server keys |

Generate VAPID keys with `npx web-push generate-vapid-keys`.

---

## 4. Database setup

1. Create a Supabase project.
2. Run the migrations in order in the SQL editor (or `supabase db push`):
   - `supabase/migrations/0001_schema.sql`
   - `supabase/migrations/0002_rls.sql`
   - `supabase/migrations/0003_storage.sql`
3. Create the first staff user in **Authentication → Users**, then set their role:
   ```sql
   update public.profiles set role = 'admin' where id = '<user-uuid>';
   ```
4. Disable public sign-ups in Supabase Auth settings — staff accounts are created by an administrator.

See [docs/SECURITY.md](docs/SECURITY.md) for the full security model.

---

## 5. Project structure

```
src/
  app/
    (public routes)/page.tsx        Home, products, news, gallery, services, contact, quote, legal
    admin/(dashboard)/…             Protected staff dashboard
    admin/login/                    Staff sign-in
    actions/                        Server Actions (enquiries, quote)
    api/push/                       Web Push route handlers
    manifest.ts                     Web App Manifest
  components/
    pwa/                            Provider, install CTA, banners, bottom navigation
    admin/                          Dashboard shell, managers, editors, charts
    ui/                             shadcn/ui + Radix primitives
  lib/
    catalog.ts / news.ts            Supabase reads with safe fallback
    admin/                          Auth + dashboard queries
    pwa/                            Constants, IndexedDB drafts
    validation.ts                   Zod schemas shared by client and server
    storage.ts                      Client-side image compression + upload
public/
  sw.js                             Service worker (security-first caching)
  icons/                            Generated PWA icons
supabase/migrations/                Schema, RLS, storage policies
tests/unit, tests/e2e               Vitest + Playwright
docs/                               Deployment, PWA, testing, security notes
```

---

## 6. Documentation

- [Deployment](docs/DEPLOYMENT.md)
- [PWA architecture & caching](docs/PWA.md)
- [Testing](docs/TESTING.md)
- [Security model](docs/SECURITY.md)

---

## 7. Brand

Deep Reda Green `#193B18` · Reda Leaf Green `#83C629` · Growth Green `#477A35` ·
Natural White `#F5F8F2` · Soft Green `#E9F0E5` · Charcoal Green `#263326`.

The official logo in `public/red logo.png` is the single source of truth for the icon set.