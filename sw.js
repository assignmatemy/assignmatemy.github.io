/* AssignMate service worker: simpan fail app supaya boleh dibuka tanpa internet.
   Tukar VERSION setiap kali anda kemas kini fail supaya pengguna dapat versi baharu. */
const VERSION = 'assignmate-v150';
const SHELL = ['./', 'index.html', 'css/style.css?v=150', 'js/i18n.js?v=150', 'js/config.js?v=150', 'js/vendor/supabase-2.119.2.js', 'js/account.js?v=150', 'js/stats.js?v=150', 'js/app.js?v=150', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('.mp4')) return; // Crossref, Open Library, fon: terus ke rangkaian
  e.respondWith(
    fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }))
      .then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return res; })
      .catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
