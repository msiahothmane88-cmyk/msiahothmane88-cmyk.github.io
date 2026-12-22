/* A versioned, self-contained offline snapshot. Bump VERSION when site files change. */
const VERSION = '2026-12-22-pwa-6';
const PREFIX = 'othmane-nfc-';
const CACHE = PREFIX + VERSION;
const ROOT = new URL('./', self.location.href);
const ASSETS = [
  './', './index.html', './styles.css', './script.js', './i18n.js', './manifest.webmanifest',
  './assets/kanit-300.woff2', './assets/kanit-500.woff2', './assets/kanit-900.woff2',
  './assets/geist-latin.woff2', './assets/othmane-avatar.webp', './assets/othmane-avatar.png',
  './assets/whatsapp-official.svg', './assets/signbridge-poster.jpg',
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
  // Retired contact-file links return to the homepage; there is no downloadable contact file.
  if (url.pathname === new URL('othmane-elmsiah.vcf', ROOT).pathname) {
    event.respondWith(Promise.resolve(Response.redirect(ROOT.href, 302)));
    return;
  }
  const pagePath = url.pathname === ROOT.pathname || url.pathname === new URL('index.html', ROOT).pathname;
  const key = pagePath ? ROOT.href : url.origin + url.pathname;
  const essential = ASSETS.some(path => new URL(path, ROOT).href === key);
  if (!essential) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Keep a consistent snapshot of HTML, scripts and styles across online/offline loads.
    const response = await cache.match(key);
    const result = response || await fetch(event.request);
    return result;
  })());
});
