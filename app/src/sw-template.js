// Service Worker des Compendiums: liefert die App offline aus (Architektur 8.5, 14).
// Wird beim Build aus dieser Vorlage erzeugt; Version und Dateiliste werden eingesetzt.
const VERSION = '__VERSION__';
const CACHE = `compendium-${VERSION}`;
const ASSETS = __ASSETS__;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('compendium-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Manifest der Inhalte: zuerst Netz (um Updates zu sehen), sonst Cache.
  if (req.url.endsWith('content-manifest.json')) {
    event.respondWith(fetch(req).catch(() => caches.match(req, { ignoreSearch: true, ignoreVary: true })));
    return;
  }
  // Seitenaufrufe (Routen der App): immer index.html aus dem Cache.
  if (req.mode === 'navigate') {
    event.respondWith(caches.match('index.html', { ignoreVary: true }).then((r) => r || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((r) => r || fetch(req)));
});
