# Testing

## 1. Unit tests (Vitest)

```bash
pnpm test          # one-shot
pnpm test:watch    # watch mode
```

Coverage:

- `tests/unit/validation.test.ts` — enquiry, quote and product schemas (including the
  honeypot and numeric coercion).
- `tests/unit/manifest.test.ts` — manifest identity, icons and shortcuts.

## 2. End-to-end tests (Playwright)

```bash
pnpm exec playwright install      # once, downloads browsers
pnpm test:e2e
```

Projects: Pixel 5 (Android Chrome), iPhone 12 (Safari), iPad, Desktop Chrome.

Covered:

- Homepage headline and primary CTAs.
- Navigation and catalogue search.
- Product detail + enquiry form presence.
- Enquiry validation errors.
- No horizontal overflow at any tested viewport for the main routes.
- Manifest, service worker headers, icon sizes, theme colour, Apple touch icon.
- Branded offline fallback.

To run against a deployed preview:

```bash
PLAYWRIGHT_BASE_URL=https://redasupplies.co.ke pnpm test:e2e
```

## 3. Manual device checklist

### Viewports

| Device | Size |
| --- | --- |
| Small phone | 320 × 568 |
| Android | 360 × 800 |
| iPhone X | 375 × 812 |
| iPhone 14 | 390 × 844 |
| Large phone | 430 × 932 |
| Tablet | 768 × 1024, 820 × 1180 |
| Laptop | 1366 × 768 |
| Desktop | 1440 × 900, 1920 × 1080 |

### Flows

1. Public navigation and bottom navigation.
2. Product discovery, filtering, sorting and product details.
3. Enquiry submission (online) — success + reference.
4. Enquiry while offline — **not** marked sent, draft with consent, retry online.
5. WhatsApp and telephone links resolve to the correct numbers.
6. Admin login, mobile product creation with camera photo, news publishing.
7. Enquiry management: status, assignment, notes, call/WhatsApp.
8. PWA install on Android Chrome and iOS Safari.
9. Standalone launch (no browser chrome, correct icon and theme).
10. Offline fallback, reconnection banner, retry.
11. Service-worker update prompt after a redeploy.
12. Role enforcement: staff cannot change roles or settings.
13. Accessibility: keyboard reachability, visible focus, 44 px touch targets.

> Do not claim the PWA works until steps 8–11 have been executed on real devices.

## 4. Build gates

```bash
pnpm typecheck
pnpm lint
pnpm build
```

All three must pass before deploying.