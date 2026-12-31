/*
 * Manova service worker (see PWA.md).
 * Makes the app installable and shows offline.html when a page can't load.
 * It caches ONLY the offline page and its logo: never API calls or app pages, so notes are
 * always fresh and no private data stays on the device.
 */
const CACHE = "manova-offline-v1";
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
  self.skipWaiting(); // use the new version straight away
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Remove caches from older versions of this file.
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  // Only page loads (navigations) on this site; everything else goes straight to the network.
  if (request.mode !== "navigate" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        return await fetch(request);
      } catch {
        const cache = await caches.open(CACHE);
        return (await cache.match(OFFLINE_URL)) ?? Response.error();
      }
    })(),
  );
});
