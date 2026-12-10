/* Service worker for the Family Tree PWA (Chrome on Android install support). */
const VERSION = "v6";
const STATIC_CACHE = `family-tree-static-${VERSION}`;
const PAGE_CACHE = `family-tree-pages-${VERSION}`;
const DATA_CACHE = `family-tree-data-${VERSION}`;
const OFFLINE_URL = "/offline";
const PRECACHE_URLS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/assets/ui/eilon-tree.webp",
  "/assets/ui/eilon-tree-loader.gif",
  "/assets/ui/icon-explorer.webp",
  "/assets/ui/icon-directory.webp",
  "/assets/ui/icon-world.webp",
  "/assets/ui/icon-stories.webp",
  "/assets/ui/icon-memorial.webp",
  "/assets/ui/icon-birthday.webp",
  "/assets/ui/icon-hourglass.webp",
  "/assets/ui/icon-calendar.webp",
  "/assets/ui/icon-location-pin.webp",
  "/assets/ui/icon-family-sprout.webp",
  "/assets/ui/icon-focus-target.webp",
  "/assets/ui/icon-research-loupe.webp",
  "/assets/avatars/avatar-era1-female.webp",
  "/assets/avatars/avatar-era1-male.webp",
  "/assets/avatars/avatar-era2-female.webp",
  "/assets/avatars/avatar-era2-male.webp",
  "/assets/avatars/avatar-era3-female.webp",
  "/assets/avatars/avatar-era3-male.webp",
  "/assets/avatars/avatar-era4-female.webp",
  "/assets/avatars/avatar-era4-male.webp",
  "/assets/ui/bg-heritage-backdrop.webp",
];

// Read-only data endpoints that may be served from cache when offline.
const CACHEABLE_API = ["/api/google-sheet", "/api/stories"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([STATIC_CACHE, PAGE_CACHE, DATA_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !keep.has(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: cacheName === PAGE_CACHE });
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw error;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(STATIC_CACHE);
    cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept auth or management traffic.
  if (url.pathname.startsWith("/api/")) {
    if (CACHEABLE_API.some((path) => url.pathname === path)) {
      event.respondWith(networkFirst(request, DATA_CACHE));
    }
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, PAGE_CACHE, OFFLINE_URL));
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/pwa-icon/") ||
    url.pathname.startsWith("/images/portraits/") ||
    url.pathname.startsWith("/assets/ui/") ||
    url.pathname.startsWith("/assets/avatars/") ||
    url.pathname.startsWith("/assets/parallax/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(cacheFirst(request));
  }
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
