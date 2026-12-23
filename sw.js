/* Offline: Netz zuerst, sonst Zwischenspeicher. Die große Datenbank kommt nach dem ersten Laden aus dem Speicher. */
const C = 'seebase-v1';
const CORE = ['./', 'index.html', 'css/style.css', 'js/engine.js', 'js/core.js', 'js/player.js', 'js/games.js', 'js/sql.js', 'js/exam.js', 'js/app.js', 'js/island.js', 'js/content/base.js', 'js/content/tx.js', 'js/content/an.js', 'js/content/no.js', 'js/content/sq.js', 'js/content/sqltasks.js', 'js/content/exam.js', 'fonts/gabarito-latin-wght-normal.woff2', 'fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2', 'fonts/jetbrains-mono-latin-wght-normal.woff2', 'icons/icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('seebase-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const put = r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; };
  if (u.pathname.includes('/vendor/')) e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(put)));
  else e.respondWith(fetch(e.request).then(put).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('index.html'))));
});
