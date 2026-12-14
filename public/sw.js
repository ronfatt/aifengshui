const CACHE_NAME = "fujing-public-shell-v2";
const PUBLIC_ASSETS = [
  "/manifest.webmanifest",
  "/assets/brand/logo.svg",
  "/assets/landscape/hero-ink-cyan.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PUBLIC_ASSETS))
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // Never cache API, wallet, payment, withdrawal, or profile mutations
  if (
    event.request.method !== "GET" ||
    url.pathname.startsWith("/api") ||
    url.pathname.startsWith("/wallet") ||
    url.pathname.startsWith("/checkout")
  ) {
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
