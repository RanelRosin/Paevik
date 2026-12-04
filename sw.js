/* Päevik – service worker: salvestab rakenduse failid telefoni, et rakendus avaneks ka ilma internetita.
   NB! Kui muudad mõnda faili, suurenda VERSION numbrit (1 -> 2 -> 3 ...).
   Siis laadib telefon uue versiooni alla järgmisel korral, kui rakendus internetiga avatakse,
   ja võtab selle kasutusele pärast rakenduse sulgemist ja uuesti avamist.
   Sinu trenniandmeid see ei puuduta – need on eraldi (localStorage). */
const VERSION = 2;
const CACHE = 'paevik-v' + VERSION;
const FILES = [
  './',
  'index.html',
  'app.js',
  'styles.css',
  'phone.css',
  'manifest.webmanifest',
  'fonts/fonts.css',
  'fonts/fraunces-latin.woff2',
  'fonts/fraunces-latin-ext.woff2',
  'fonts/inter-latin.woff2',
  'fonts/inter-latin-ext.woff2',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // cache: 'reload' – võta failid kindlasti serverist, mitte brauseri vanast vahemälust
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('paevik-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Esmalt telefonist, alles siis internetist
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') return (await cache.match('index.html')) || fetch(req);
    return (await cache.match(req, { ignoreSearch: true })) || fetch(req);
  })());
});
