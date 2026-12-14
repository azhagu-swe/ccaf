/* ============================================================================
   CCAR-F v1.1 Study Suite — Offline Service Worker
   Subpath-safe relative URLs · Network-First HTML · Stale-While-Revalidate Assets
   ============================================================================ */
const CACHE_NAME = "ccaf-__BUILD_SHA__";
const FONT_CACHE = "ccarf-fonts-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./locales/en.js",
  "./locales/ta.js",
  "./css/tokens.css",
  "./css/layout.css",
  "./css/components.css",
  "./css/labs.css",
  "./css/print.css",
  "./js/main.js",
  "./js/utils.js",
  "./js/data-meta.js",
  "./js/i18n.js",
  "./js/guide.js",
  "./js/labs.js",
  "./js/labs-data.js",
  "./js/practice.js",
  "./js/practice-store.js",
  "./js/practice-home.js",
  "./js/practice-views.js",
  "./js/practice-report.js",
  "./data/set1.jsonl",
  "./data/set2.jsonl",
  "./data/set3.jsonl",
  "./data/set4.jsonl",
  "./data/set5.jsonl",
  "./data/set6.jsonl"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== FONT_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  if (url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com") {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(event.request).then((cached) => {
          const networkFetch = fetch(event.request)
            .then((res) => {
              if (res && res.ok && res.status === 200) cache.put(event.request, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  const isNavigation = event.request.mode === "navigate" || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/");
  if (isNavigation) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match("./index.html")))
    );
    return;
  }

  // Stale-While-Revalidate for .css, .js, .jsonl, and other same-origin assets
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((res) => {
            if (res && res.ok) cache.put(event.request, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    )
  );
});
