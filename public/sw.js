// MOS Service Worker - Enhanced PWA implementation for demo
const CACHE_NAME = 'mos-demo-v2';
const STATIC_CACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/offline.html'
];

// Demo data cache
const DEMO_DATA_CACHE = 'mos-demo-data-v1';

// Install event - cache static assets and demo data
self.addEventListener('install', (event) => {
  console.log('[SW] Installing demo version...');
  event.waitUntil(
    Promise.all([
      // Cache static assets
      caches.open(CACHE_NAME).then((cache) => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_CACHE_URLS);
      }),
      // Cache demo data
      caches.open(DEMO_DATA_CACHE).then((cache) => {
        console.log('[SW] Caching demo data');
        const demoData = {
          users: [
            {
              id: "demo-admin-001",
              email: "admin@demo.mos",
              displayName: "Demo Admin",
              phone: "+46 70 123 4567",
              userType: "ADMIN",
              active: true
            },
            {
              id: "demo-caregiver-001", 
              email: "caregiver@demo.mos",
              displayName: "Anna Vårdgivare",
              phone: "+46 70 234 5678",
              userType: "CAREGIVER",
              active: true
            },
            {
              id: "demo-resident-001",
              email: "resident@demo.mos", 
              displayName: "Erik Boende",
              phone: "+46 70 345 6789",
              userType: "RESIDENT",
              active: true
            }
          ],
          reminders: [
            {
              id: "demo-reminder-001",
              userId: "demo-resident-001",
              title: "Frukost",
              description: "Glöm inte att äta frukost kl 08:00",
              scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
              isCompleted: false
            },
            {
              id: "demo-reminder-002", 
              userId: "demo-resident-001",
              title: "Lunch",
              description: "Lunch kl 12:00",
              scheduledTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
              isCompleted: false
            }
          ]
        };
        return cache.put('/api/demo-data', new Response(JSON.stringify(demoData)));
      })
    ]).then(() => {
      console.log('[SW] Demo installation complete');
      return self.skipWaiting();
    })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => cacheName !== CACHE_NAME)
            .map((cacheName) => {
              console.log('[SW] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      })
      .then(() => {
        console.log('[SW] Activation complete');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve from cache, fallback to network, handle demo data
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Handle demo API calls
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      caches.open(DEMO_DATA_CACHE)
        .then((cache) => {
          return cache.match('/api/demo-data')
            .then((cachedResponse) => {
              if (cachedResponse) {
                console.log('[SW] Serving demo data from cache');
                return cachedResponse;
              }
              
              // If no demo data cached, try network first
              return fetch(event.request)
                .catch(() => {
                  // If network fails, return demo data
                  const demoData = {
                    users: [],
                    reminders: [],
                    message: "Demo mode - offline data"
                  };
                  return new Response(JSON.stringify(demoData), {
                    headers: { 'Content-Type': 'application/json' }
                  });
                });
            });
        })
    );
    return;
  }

  // Handle static assets
  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          console.log('[SW] Serving from cache:', event.request.url);
          return cachedResponse;
        }

        console.log('[SW] Fetching from network:', event.request.url);
        return fetch(event.request)
          .then((response) => {
            // Don't cache non-successful responses
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response for caching
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            // Return offline page for navigation requests
            if (event.request.mode === 'navigate') {
              return caches.match('/offline.html');
            }
            // For other requests, return cached version or offline page
            return caches.match(event.request) || caches.match('/offline.html');
          });
      })
  );
});

// Background sync for future use
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  // Future: implement background sync for offline reminders
});

// Push notifications for future use
self.addEventListener('push', (event) => {
  console.log('[SW] Push notification received');
  // Future: implement push notifications
});
