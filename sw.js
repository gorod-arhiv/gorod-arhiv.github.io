const CACHE_NAME = 'kozlov-michurinsk-v76';
const ASSETS = [
  './',
  './index.html',
  './memory.html',
  './crafts.html',
  './future.html',
  './dialogue.html',
  './chat.html',
  './telegram_clone.html',
  './tg-features.css',
  './tg-features.js',
  './profile.html',
  './students.html',
  './teachers.html',
  './podvig.html',
  './style.css?v=63',
  './core.js?v=63',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './m1.jpg',
  './m2.jpg',
  './m3.jpg',
  './m4.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;
  if (url.includes('supabase.co') || url.includes('admin.html') || url.includes('cdn.jsdelivr.net')) return;
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      for (const client of clientsArr) {
        if ('focus' in client) { client.focus(); return; }
      }
      if (self.clients.openWindow) return self.clients.openWindow('./chat.html');
    })
  );
});
