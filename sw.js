/* ArthaNiti Auto-Updating Service Worker (Network-First + Full Offline Fallback)
 * - Online users automatically receive fresh uploads on every open/refresh (no reinstall needed).
 * - Offline users seamlessly load cached Home, all 8 Calculators (including popup ?embed=1),
 *   EN/HI/OR language dictionary, Pay Matrix, Commutation factors, and last synced JSON data.
 * - Strictly same-origin GET caching only; external links (Drive, Forms, YouTube, UPI) bypass SW.
 */

const CACHE_NAME = 'arthaniti-cache-v19';

const CORE_ASSETS = [
  './',
  './index.html',
  './calculators.html',
  './style.css',
  './app.js',
  './lang.js',
  './commutation-factors.js',
  './pay-matrix.js',
  './calc-da.js',
  './calc-fixation.js',
  './calc-pension.js',
  './calc-suffix.js',
  './calc-agif.js',
  './calc-pf.js',
  './compendium.json',
  './data.json',
  './manifest.json',
  './icon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './upi-qr.png'
];

// Install: Pre-cache all modular files cleanly (bypassing stale HTTP cache) & activate immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map(async (assetUrl) => {
          try {
            const req = new Request(assetUrl, { cache: 'reload' });
            const res = await fetch(req);
            if (res && res.ok && res.type === 'basic') {
              await cache.put(assetUrl, res.clone());
            }
          } catch (err) {
            // Skip any temporarily unreachable file without aborting SW install
          }
        })
      );
    }).then(() => self.skipWaiting())
  );
});

// Activate: Delete all older cache versions and take control of open pages immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// Allow immediate activation if triggered by page scripts
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Fetch: Network-First for live updates; automatic cache fallback when offline
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Only handle same-origin GET requests
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept or cache the Service Worker script itself
  if (url.pathname.endsWith('/sw.js') || url.pathname === '/sw.js') return;

  event.respondWith(
    (async () => {
      try {
        // Revalidate against server so GitHub Pages updates appear immediately when online
        const networkReq = req.mode === 'navigate'
          ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })
          : new Request(req, { cache: 'no-cache' });

        const networkRes = await fetch(networkReq);

        // Cache only valid same-origin 200 responses (never cache 404/500 error pages)
        if (networkRes && networkRes.ok && networkRes.type === 'basic') {
          const cache = await caches.open(CACHE_NAME);
          cache.put(req, networkRes.clone()).catch(() => {});
        }
        return networkRes;
      } catch (err) {
        // Offline or network drop: serve from cache (ignoreSearch matches calculators.html?embed=1)
        const exactMatch = await caches.match(req);
        if (exactMatch) return exactMatch;

        const cleanMatch = await caches.match(req, { ignoreSearch: true });
        if (cleanMatch) return cleanMatch;

        // Final fallback for root/navigation requests when offline
        if (req.mode === 'navigate') {
          const homeMatch = await caches.match('./index.html');
          if (homeMatch) return homeMatch;
        }

        return new Response('Offline — content not cached yet.', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })()
  );
});
/* END OF SW.JS */
