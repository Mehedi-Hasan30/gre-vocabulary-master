/**
 * Offline support.
 *
 * Service workers only run on HTTPS or http://localhost — never from file://.
 * The app shell and the search index are precached; full letter files and any
 * other same-origin GET request are cached on first use.
 *
 * Strategy:
 *   navigations  → network first, cached page fallback
 *   data/*.json  → stale-while-revalidate
 *   static files → cache first, refresh in the background
 */

const VERSION = "gvm-v1.0.2";
const SHELL_CACHE = `${VERSION}-shell`;
const DATA_CACHE = `${VERSION}-data`;
const RUNTIME_CACHE = `${VERSION}-runtime`;

const SHELL = [
  "./",
  "./index.html",
  "./pages/library.html",
  "./pages/word.html",
  "./pages/daily.html",
  "./pages/revision.html",
  "./pages/practice.html",
  "./pages/progress.html",
  "./manifest.webmanifest",
  "./assets/css/tokens.css",
  "./assets/css/base.css",
  "./assets/css/components.css",
  "./assets/css/pages.css",
  "./assets/css/navigation.css",
  "./assets/js/theme-init.js",
  "./assets/js/nav-transition.js",
  "./assets/js/shell.js",
  "./assets/js/core/data.js",
  "./assets/js/core/dates.js",
  "./assets/js/core/planner.js",
  "./assets/js/core/quiz.js",
  "./assets/js/core/search.js",
  "./assets/js/core/speech.js",
  "./assets/js/core/srs.js",
  "./assets/js/core/state.js",
  "./assets/js/core/storage.js",
  "./assets/js/core/theme.js",
  "./assets/js/pages/home.js",
  "./assets/js/pages/library.js",
  "./assets/js/pages/word.js",
  "./assets/js/pages/daily.js",
  "./assets/js/pages/revision.js",
  "./assets/js/pages/practice.js",
  "./assets/js/pages/progress.js",
  "./assets/js/ui/charts.js",
  "./assets/js/ui/components.js",
  "./assets/js/ui/dom.js",
  "./assets/js/ui/icons.js",
  "./assets/icons/favicon.svg",
  "./assets/icons/icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/apple-touch-icon.png",
  "./data/metadata/index.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.allSettled(
        SHELL.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => null)
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => !key.startsWith(VERSION))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    const fallback = await cache.match("./index.html");
    if (fallback) return fallback;
    return new Response(
      "<!doctype html><meta charset=utf-8><title>Offline</title><body style='font-family:system-ui;padding:40px'><h1>Offline</h1><p>This page has not been cached yet. Reconnect and reload once.</p>",
      { status: 503, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  return cached || (await network) || Response.error();
}

async function cacheFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  if (cached) {
    fetch(request)
      .then((response) => {
        if (response.ok) cache.put(request, response.clone());
      })
      .catch(() => null);
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    return new Response("Offline and not cached.", { status: 503 });
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }

  if (url.pathname.includes("/data/") && url.pathname.endsWith(".json")) {
    event.respondWith(staleWhileRevalidate(request, DATA_CACHE));
    return;
  }

  event.respondWith(cacheFirst(request));
});
