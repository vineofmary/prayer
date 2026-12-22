const CACHE_NAME = 'divine-liturgy-cache-v110';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=82',
  './js/icons.js?v=10',
  './js/prayers.js?v=11',
  './js/songs.js?v=10',
  './js/servants.js?v=10',
  './js/kidase.js?v=15',
  './js/teklil.js?v=3',
  './js/typical_psalms.js?v=4',
  './js/eotc_lectionary.js?v=7',
  './js/eotc_gitsawe_2014.js?v=4',
  './js/st_athanasius_psalms.js?v=2',
  './js/bible_service.js?v=4',
  './js/miracles_of_mary.js',
  './js/analytics_service.js?v=1',
  './js/tutorial_service.js?v=9',
  './js/targuma_service.js?v=10',
  './js/geez_lexicon.js?v=6',
  './js/learning_service.js?v=30',
  './js/zema_acoustic_model_data.js?v=2',
  './js/zaima_notation_data.js?v=2',
  './js/liturgy_guide_data.js?v=5',
  './js/liturgy_tracker.js?v=4',
  './js/liturgy_acoustic_worker.js',
  './js/script.js?v=89',
  './img/tiles/silus-kidus.webp',
  './img/tiles/theotokia.webp',
  './img/tiles/king-david.jpg?v=2',
  './img/tiles/mystery-of-communion.jpg',
  './img/tiles/st-michael.jpg',
  './img/tiles/good-shepherd.jpg',
  './img/tiles/servants.jpg?v=3',
  './img/tiles/jesus-the-teacher.jpg',
  './img/tiles/vespers-readings.jpg?v=3',
  './img/tiles/daily-bible.jpg',
  './img/tiles/night-hours.jpg?v=2',
  './img/tiles/miracles.jpg',
  './img/tiles/oakland-church.webp',
  './img/tiles/jeopardy.jpg',
  './img/tiles/prophecy.jpg',
  './img/tiles/grammar.jpg',
  './img/tiles/qine.jpg',
  './img/tiles/notations.jpg',
  './img/tiles/basics.jpg',
  './img/tiles/map.jpg?v=2',
  './img/tiles/etiquette.jpg?v=2',
  './img/tiles/matchy.jpg',
  './img/tiles/alphabet.jpg',
  './img/With-her-beloved-Son.png',
  './img/oakland_dmkm-eotc.png',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png'
];

self.addEventListener('install', event => {
  // Force the new service worker to activate immediately
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache', CACHE_NAME);
        return cache.addAll(
          urlsToCache.map(u => (u === './' || u === './index.html') ? new Request(u, { cache: 'reload' }) : u)
        );
      })
  );
});

self.addEventListener('fetch', event => {
  // Only cache GET requests. Firebase uses POST for many operations.
  if (event.request.method !== 'GET') {
    return;
  }

  const url = new URL(event.request.url);

  // Never intercept Range requests or streaming media files (preserves HTTP 206 seeking on Safari/Chrome/PWA)
  if (
    event.request.headers.has('range') ||
    url.pathname.startsWith('/media/') ||
    /\.(mp4|webm|m4a|mp3|ogg|mov)$/i.test(url.pathname)
  ) {
    return;
  }

  // Never intercept or cache crawler / AI agent discovery endpoints
  const isSeoOrAiEndpoint =
    url.pathname === '/robots.txt' ||
    url.pathname === '/sitemap.xml' ||
    url.pathname === '/llms.txt' ||
    url.pathname === '/llms-full.txt' ||
    url.pathname.startsWith('/ai/') ||
    url.pathname.startsWith('/api/');
  if (isSeoOrAiEndpoint) {
    return;
  }

  const isHtmlOrRoot = event.request.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html') ||
    !url.pathname.includes('.');

  if (isHtmlOrRoot) {
    // Network-First for HTML/navigation requests bypassing HTTP disk cache:
    // Ensures returning browsers & shared links (#id=...) always receive the latest
    // index.html and ?v= asset tags when online, falling back to cache when offline.
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' }).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200 && event.request.url.startsWith('http')) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      }).catch(() => {
        return caches.match(event.request, { ignoreSearch: true })
          .then(cached => cached || caches.match('./index.html'));
      })
    );
    return;
  }

  // Immutable Cache-First for static Bible JSON files to avoid cloning multi-MB buffers on every hit
  const isBibleJson = url.pathname.includes('/bible/') && url.pathname.endsWith('.json');
  if (isBibleJson) {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache => {
        return cache.match(event.request).then(cachedResponse => {
          if (cachedResponse) {
            return cachedResponse;
          }
          return fetch(event.request).then(networkResponse => {
            if (networkResponse && networkResponse.status === 200 && event.request.url.startsWith('http')) {
              cache.put(event.request, networkResponse.clone());
            }
            return networkResponse;
          });
        });
      })
    );
    return;
  }

  // Cache-First with Network Update for versioned static assets (JS, CSS, images)
  event.respondWith(
    caches.open(CACHE_NAME).then(cache => {
      return cache.match(event.request).then(response => {
        const fetchPromise = fetch(event.request).then(networkResponse => {
          if (networkResponse && networkResponse.status === 200 && event.request.url.startsWith('http')) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(error => {
          console.error('Fetch failed for url ' + event.request.url + ':', error);
          throw error;
        });

        return response || fetchPromise;
      });
    })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      // Force the new service worker to take control immediately
      return self.clients.claim();
    })
  );
});

// Skip waiting to ensure the new service worker activates immediately after installation
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});
