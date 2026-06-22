/**
 * Dead Orbit Decay service worker — offline app shell + runtime asset cache.
 *
 * The app is local-first (state lives in localStorage), so caching the shell
 * and the hashed Vite assets is enough to run it with no network at the table.
 * Cross-origin requests (Supabase auth/sync) are never intercepted, so cloud
 * features degrade gracefully to Local Mode when offline.
 *
 * Bump VERSION to invalidate old caches on deploy.
 */
const VERSION = "dod-v1";
const APP_SHELL = ["/", "/index.html", "/manifest.webmanifest", "/dod-mark.svg", "/dod-logo.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // leave Supabase / cross-origin alone

  // SPA navigations: try the network, fall back to the cached shell when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => caches.match("/index.html").then((r) => r || caches.match("/"))),
    );
    return;
  }

  // Static assets (hashed by Vite): cache-first, then network, populating the cache.
  event.respondWith(
    caches.match(req).then(
      (cached) =>
        cached ||
        fetch(req)
          .then((res) => {
            if (res.ok && res.type === "basic") {
              const copy = res.clone();
              caches.open(VERSION).then((cache) => cache.put(req, copy));
            }
            return res;
          })
          .catch(() => cached),
    ),
  );
});
