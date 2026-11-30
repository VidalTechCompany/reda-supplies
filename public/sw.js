/* ============================================================
   REDA SUPPLIES service worker
   Security-first caching:
   - Only public, non-authenticated responses are ever cached.
   - /admin, /api, /auth and any request carrying an Authorization
     header are always network-only and never stored.
   - RSC/prefetch payloads are never cached.
   ============================================================ */

const VERSION = "reda-v1";

const SHELL_CACHE = `reda-shell-${VERSION}`;
const ASSET_CACHE = `reda-assets-${VERSION}`;
const CONTENT_CACHE = `reda-content-${VERSION}`;
const IMAGE_CACHE = `reda-images-${VERSION}`;

const SHELL_PRECACHE = [
  "/offline",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

/* Public, cacheable path prefixes. Anything not matching is network-only. */
const PUBLIC_PATHS = [
  "/",
  "/products",
  "/news",
  "/about",
  "/team",
  "/services",
  "/gallery",
  "/contact",
  "/quote",
  "/offline",
];

const STATIC_ASSET = /^\/_next\/static\//;
const IMAGE_ASSET = /^\/_next\/image/;
const PUBLIC_IMAGE = /^\/(icons|images)\//;

const NEVER_CACHE = /^\/(admin|api|auth|login|logout)(?:\/|$)/;

const MAX_IMAGES = 60;
const MAX_CONTENT = 40;

function isPublicPath(pathname) {
  if (NEVER_CACHE.test(pathname)) return false;
  if (STATIC_ASSET.test(pathname) || IMAGE_ASSET.test(pathname) || PUBLIC_IMAGE.test(pathname)) return true;
  return PUBLIC_PATHS.some((p) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(`${p}/`)));
}

function isRscRequest(request) {
  return request.headers.get("RSC") === "1" || new URL(request.url).searchParams.has("_rsc");
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await cache.addAll(SHELL_PRECACHE).catch(() => undefined);
      // Do NOT skipWaiting here: the new worker waits until the user taps
      // "Refresh" in the update banner, so a deploy never swaps assets
      // underneath an open page.
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("reda-") && ![SHELL_CACHE, ASSET_CACHE, CONTENT_CACHE, IMAGE_CACHE].includes(key))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "SKIP_WAITING") self.skipWaiting();
  if (data.type === "GET_VERSION") {
    event.source?.postMessage({ type: "VERSION", version: VERSION });
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.headers.has("Authorization")) return;
  if (isRscRequest(request)) return;
  if (NEVER_CACHE.test(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (STATIC_ASSET.test(url.pathname)) {
    event.respondWith(cacheFirst(request, ASSET_CACHE));
    return;
  }

  if (IMAGE_ASSET.test(url.pathname) || PUBLIC_IMAGE.test(url.pathname) || /\.(png|jpe?g|webp|avif|svg)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request, IMAGE_CACHE, MAX_IMAGES));
    return;
  }

  if (isPublicPath(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request, CONTENT_CACHE, MAX_CONTENT));
    return;
  }

  // Everything else (unknown routes, future private endpoints): network only.
});

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(request, response.clone());
      if (maxEntries) await trimCache(cacheName, maxEntries);
    }
    return response;
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

async function staleWhileRevalidate(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then(async (response) => {
      if (response && response.ok) {
        await cache.put(request, response.clone());
        if (maxEntries) await trimCache(cacheName, maxEntries);
      }
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      const cache = await caches.open(CONTENT_CACHE);
      await cache.put(request, response.clone());
      await trimCache(CONTENT_CACHE, MAX_CONTENT);
    }
    return response;
  } catch {
    const cache = await caches.open(CONTENT_CACHE);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    const shell = await caches.match("/");
    if (shell) return shell;
    return (await caches.match("/offline")) || new Response("Offline", { status: 503 });
  }
}