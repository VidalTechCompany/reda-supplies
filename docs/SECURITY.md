# Security model

## 1. Authentication & roles

- Supabase Auth (email + password) with `@supabase/ssr` cookie sessions.
- `profiles.role` is `admin` or `staff`.
- `src/lib/admin/auth.ts` resolves the session server-side and rejects accounts without
  a staff profile.
- Every admin page is wrapped in `src/app/admin/(dashboard)/layout.tsx`, which redirects
  to `/admin/login` when unauthenticated.
- Role checks are repeated in **every** mutating Server Action via
  `requireAdminRole([...])` — the UI is not the boundary.
- Public sign-ups must be disabled in Supabase; staff accounts are created by an admin.

## 2. Row Level Security

`supabase/migrations/0002_rls.sql` enables RLS on every table.

| Table | Public | Staff | Admin |
| --- | --- | --- | --- |
| `products` | read published | read/write all | read/write |
| `articles` | read published | read/write all | read/write |
| `enquiries` | insert only | read/update/delete | read/update/delete |
| `enquiry_notes` | — | read/write | read/write |
| `profiles` | — | read all | read/write |
| `settings` | read | read | write |
| `gallery_images` | read | write | write |
| `push_subscriptions` | own rows only | own rows only | own rows only |
| `activity_logs` | — | read/insert | read/insert |

Helper functions `current_role()`, `is_staff()`, `is_admin()` are `SECURITY DEFINER`
to avoid recursive policy evaluation.

Anonymous users can **insert** an enquiry but can never read one. This is what makes the
public enquiry form work without exposing customer data.

## 3. Service worker isolation

`public/sw.js` refuses to cache:

- `/admin`, `/api`, `/auth`, `/login`, `/logout`
- requests carrying an `Authorization` header
- RSC payloads

Only an explicit allowlist of public paths and static/asset patterns is cached, so a
shared device cannot serve one customer's private data to another.

## 4. Input validation

- Zod schemas in `src/lib/validation.ts` are shared by client forms and Server Actions.
- Server Actions re-validate everything; client validation is a convenience only.
- A hidden honeypot field silently drops automated submissions.
- Per-phone/IP rate limiting (in-memory, per serverless instance) blunts casual spam.
  For production-grade abuse prevention add Vercel Firewall or Cloudflare rate limiting
  and/or a CAPTCHA in front of `submitEnquiry`.

## 5. File uploads

- Client-side compression to max 1600 px, JPEG q0.82, before upload (mobile data friendly).
- 8 MB limit enforced in the client and in the storage bucket policy.
- MIME allowlist: jpeg, png, webp, avif, gif.
- Uploads go to the `media` bucket; only authenticated staff can write.
- The public bucket is read-only to anonymous visitors.

## 6. Secrets

- `SUPABASE_SERVICE_ROLE_KEY` is used only in server-only modules and is never prefixed
  with `NEXT_PUBLIC_`.
- VAPID private keys stay server-side.
- No secrets are committed; `.env.local` is git-ignored.

## 7. Transport & headers

`next.config.ts` sets:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(self), microphone=(), geolocation=()`
- `X-Robots-Tag: noindex, nofollow` on `/admin/*`
- `Service-Worker-Allowed: /` and no-store on `/sw.js`

HTTPS is enforced by Vercel.

## 8. Personal data

- Enquiry data is stored in Supabase, never in browser storage.
- Offline drafts are opt-in, device-local, and deleted after successful submission.
- The privacy policy at `/legal#privacy` describes the above.

## 9. Known limitations

- In-memory rate limiting is per instance; use a shared store (Upstash/Redis) or the
  Vercel Firewall for distributed limiting.
- Admin audit logging is best-effort and must never block a primary action.
- The gallery page currently shows bundled imagery; wire it to `gallery_images` when
  the first real photos are uploaded.