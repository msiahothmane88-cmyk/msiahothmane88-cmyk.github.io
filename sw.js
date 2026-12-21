/* A versioned, self-contained offline snapshot. Bump VERSION when site files change. */
const VERSION = '2026-12-21-pwa-3';
const PREFIX = 'othmane-nfc-';
const CACHE = PREFIX + VERSION;
const ROOT = new URL('./', self.location.href);
const ASSETS = [
  './', './index.html', './styles.css', './script.js', './manifest.webmanifest',
  './othmane-elmsiah.vcf',
  './assets/kanit-300.woff2', './assets/kanit-500.woff2', './assets/kanit-900.woff2',
  './assets/geist-latin.woff2', './assets/othmane-avatar.webp', './assets/othmane-avatar.png',
  './assets/whatsapp-official.svg',
  './assets/icon-192.png', './assets/icon-512.png', './assets/apple-touch-icon.png',
  './assets/Kanit-OFL.txt', './assets/Geist-OFL.txt',
];
self.addEventListener('install', event => {
  // All-or-nothing installation: a failed asset prevents an incomplete offline version.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(path => new Request(new URL(path, ROOT), { cache: 'reload' })));
    // The new complete snapshot is ready for subsequent visits, even if an older tab remains open.
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  const pagePath = url.pathname === ROOT.pathname || url.pathname === new URL('index.html', ROOT).pathname;
  const key = pagePath ? ROOT.href : url.origin + url.pathname;
  const essential = ASSETS.some(path => new URL(path, ROOT).href === key);
  if (!essential) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Keep a consistent snapshot of HTML, scripts and styles across online/offline loads.
    const response = await cache.match(key);
    const result = response || await fetch(event.request);
    if (url.pathname === new URL('othmane-elmsiah.vcf', ROOT).pathname) {
      // Advertise a contact, never a generic binary attachment. iOS can hand this
      // to its native contact preview; Android uses its registered vCard handler.
      const headers = new Headers(result.headers);
      headers.delete('Content-Encoding');
      headers.delete('Content-Length');
      headers.set('Content-Type', 'text/vcard; charset=utf-8');
      headers.set('Content-Disposition', 'inline; filename="Othmane-Elmsiah.vcf"');
      return new Response(result.body, { status: result.status, statusText: result.statusText, headers });
    }
    return result;
  })());
});
