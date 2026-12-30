const CACHE_NAME = 'kozlov-michurinsk-v112';
const ASSETS = [
  './',
  './index.html',
  './memory.html',
  './crafts.html',
  './future.html',
  './dialogue.html',
  './chat.html',
  './profile.html',
  './students.html',
  './teachers.html',
  './podvig.html',
  './style.css?v=112',
  './core.js?v=112',
  './site-guard.js?v=112',
  './mobile.css?v=112',
  './badges-data.js?v=112',
  './quiz-bank.js?v=112',
  './extras-v97.js?v=112',
  './tg-channels.js?v=112',
  './features-v109.js?v=112',
  './features-v112.js?v=112',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './m1.jpg',
  './m2.jpg',
  './m3.jpg',
  './m4.jpg',
  './vovka-ai-logo.png',
  './badges/keeper.png',
  './badges/archivist.png',
  './badges/innovator.png',
  './badges/visionary.png',
  './badges/master.png',
  './badges/voice.png',
  './badges/elector.png',
  './badges/speaker.png',
  './badges/activist.png',
  './badges/ambassador.png',
  './badges/quiz_master.png',
  './badges/quiz_general.png',
  './badges/quiz_kozlov.png',
  './badges/quiz_michurin.png',
  './badges/quiz_gerasimov.png',
  './badges/quiz_zeldin.png',
  './badges/quiz_project.png',
  './badges/award_participant.png',
  './badges/award_prize.png',
  './badges/award_winner.png'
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

// cache bust v6
