# Deployment — redasupplies.co.ke

## 1. Vercel + GitHub

1. Push the repository to GitHub.
2. Import the project into Vercel.
3. Framework preset: **Next.js**. Build command `pnpm build`, output handled automatically.
4. Add the production domain `redasupplies.co.ke` under **Settings → Domains**.
5. Enable **HTTPS** (automatic on Vercel) and force the apex → `https://redasupplies.co.ke` redirect.

## 2. Environment variables (Vercel)

Set these for **Production** and **Preview**:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>   # server only, never NEXT_PUBLIC_
NEXT_PUBLIC_SITE_URL=https://redasupplies.co.ke
```

Optional Web Push:

```
NEXT_PUBLIC_VAPID_PUBLIC_KEY=<public>
VAPID_PUBLIC_KEY=<private>
VAPID_PRIVATE_KEY=<private>
VAPID_SUBJECT=mailto:info@redasupplies.co.ke
```

## 3. Supabase

1. Create the project in the region closest to Kenya (e.g. `eu-west-1` / `eu-central-1`).
2. Run `supabase/migrations/0001_schema.sql`, `0002_rls.sql`, `0003_storage.sql`.
3. Authentication → URL configuration:
   - Site URL: `https://redasupplies.co.ke`
   - Redirect URLs: `https://redasupplies.co.ke/**`, `http://localhost:3000/**`
4. Authentication → disable public sign-ups.
5. Storage → the `media` bucket is created by the migration (public read, staff write, 8 MB limit).

## 4. First administrator

```sql
-- after the user has signed in once
update public.profiles set role = 'admin' where email = 'you@redasupplies.co.ke';
```

## 5. PWA checklist after deploy

- [ ] `https://redasupplies.co.ke/manifest.webmanifest` returns valid JSON.
- [ ] `/sw.js` is served with `Service-Worker-Allowed: /` and `Cache-Control: no-cache`.
- [ ] Icons at `/icons/icon-192.png`, `/icons/icon-512.png`, maskable variants and Apple touch icon return 200.
- [ ] Chrome (Android) shows **Install app**; iOS Safari shows **Share → Add to Home Screen**.
- [ ] Installed app opens in standalone mode with the Reda icon and theme colour.
- [ ] Airplane mode shows the offline banner and the branded `/offline` page.
- [ ] After a new deploy, installed clients see **A new version is ready → Refresh**.

## 6. Cache versioning & updates

The service worker version is the `VERSION` constant at the top of `public/sw.js`
(currently `reda-v1`). Bump it on every release that changes cached shell or content:

```js
const VERSION = "reda-v2";
```

The worker uses `skipWaiting()` on install and the app shows an update banner; the
banner posts `SKIP_WAITING` and reloads once the new worker takes control. Old caches
are deleted on `activate`.

## 7. Rollback

Vercel keeps immutable deployments. Promote the previous deployment from the dashboard;
the service worker will detect the changed `sw.js` and offer an update on next visit.

## 8. Post-deploy verification

```bash
pnpm test          # unit
pnpm test:e2e      # e2e (requires Playwright browsers: pnpm exec playwright install)
```

Then test on a real Android phone and an iPhone before announcing the launch.