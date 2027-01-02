const CACHE_PREFIX = 'cn-pwa-';
const CACHE_NAME = `${CACHE_PREFIX}v3`;

// Core shell + icons + food catalog + local fonts precached eagerly on install.
const PRECACHE_CORE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/favicon.ico',
  '/assets/data/foods.json',
  '/assets/fonts/google-sans-flex-latin.woff2',
  '/assets/fonts/google-sans-flex-latin-ext.woff2',
  '/assets/fonts/material-symbols-outlined.woff2',
];

// Wiki graphs and FoodWiki summaries warmed silently in the background so offline mode
// works immediately even if the user never opened the wikis while online.
const PRECACHE_BACKGROUND_URLS = [
  '/assets/data/nutriwiki-graph.json',
  '/assets/data/foodwiki-graph.json',
  '/assets/data/openwiki-graph.json',
  '/assets/data/foodwiki-summaries.json',
];

const STATIC_ASSET_RE =
  /\.(?:js|mjs|css|woff2?|png|jpe?g|webp|ico|svg|json|webmanifest)$/i;
const BUNDLE_ATTR_RE =
  /(?:src|href)=["']\/?((?:main|polyfills|scripts|styles|chunk)-[A-Za-z0-9_-]+\.(?:js|css))["']/gi;

let warmPromise = null;

function extractShellBundleUrls(html) {
  if (typeof html !== 'string' || !html) return [];
  const urls = [];
  const seen = new Set();
  BUNDLE_ATTR_RE.lastIndex = 0;
  let match;
  while ((match = BUNDLE_ATTR_RE.exec(html)) !== null) {
    const file = match[1];
    if (!file) continue;
    const normalized = `/${file}`;
    if (!seen.has(normalized)) {
      seen.add(normalized);
      urls.push(normalized);
      if (urls.length >= 40) break;
    }
  }
  return urls;
}

async function cacheUrls(cache, urls, { onlyIfMissing = false } = {}) {
  await Promise.allSettled(
    urls.map(async (url) => {
      try {
        if (onlyIfMissing) {
          const existing = await cache.match(url);
          if (existing) return;
        }
        const response = await fetch(url, { cache: 'no-cache' });
        if (response.ok && response.type === 'basic') {
          await cache.put(url, response);
        }
      } catch {
        // Ignore transient offline failures during precache / background warm-up.
      }
    }),
  );
}

async function warmAllOfflineAssets({ onlyIfMissing = true } = {}) {
  if (warmPromise) return warmPromise;
  warmPromise = (async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      let shellBundles = [];
      const cachedIndex = (await cache.match('/index.html')) || (await cache.match('/'));
      if (cachedIndex) {
        const html = await cachedIndex.clone().text().catch(() => '');
        shellBundles = extractShellBundleUrls(html);
      }
      await cacheUrls(
        cache,
        [...PRECACHE_CORE_URLS, ...shellBundles, ...PRECACHE_BACKGROUND_URLS],
        { onlyIfMissing },
      );
    } catch {
      // Ignore unexpected CacheStorage errors in restricted browser contexts.
    } finally {
      warmPromise = null;
    }
  })();
  return warmPromise;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cacheUrls(cache, PRECACHE_CORE_URLS, { onlyIfMissing: false });
      } catch {
        // Continue activation even if initial precache was partially offline.
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
      // Non-blocking background warm-up of lazy Wiki JSONs and hashed JS/CSS chunks.
      void warmAllOfflineAssets({ onlyIfMissing: true });
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (
    event.origin &&
    event.origin !== self.location.origin
  ) {
    return;
  }
  const data = event.data;
  if (
    !data ||
    typeof data !== 'object' ||
    !Object.hasOwn(data, 'type') ||
    data.type !== 'WARM_OFFLINE_CACHE'
  ) {
    return;
  }
  event.waitUntil(warmAllOfflineAssets({ onlyIfMissing: true }));
});

function shouldBypassRequest(request, url) {
  if (request.method !== 'GET') return true;
  if (url.origin !== self.location.origin) return true;
  const path = url.pathname;
  if (
    path === '/sw.js' ||
    path.startsWith('/api/') ||
    path.startsWith('/@') ||
    path.startsWith('/__') ||
    path.includes('hot-update')
  ) {
    return true;
  }
  return false;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (shouldBypassRequest(request, url)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse.ok && networkResponse.type === 'basic') {
            const cache = await caches.open(CACHE_NAME);
            cache.put('/index.html', networkResponse.clone()).catch(() => {});
          }
          return networkResponse;
        } catch {
          const cache = await caches.open(CACHE_NAME);
          const fallback = (await cache.match('/index.html')) || (await cache.match('/'));
          if (fallback) return fallback;
          throw new Error('Offline and no cached shell available');
        }
      })(),
    );
    return;
  }

  if (!STATIC_ASSET_RE.test(url.pathname)) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);

      const networkPromise = fetch(request)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }

      const networkResponse = await networkPromise;
      if (networkResponse) return networkResponse;
      return new Response('', { status: 504, statusText: 'Offline' });
    })(),
  );
});
