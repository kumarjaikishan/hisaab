const CACHE_NAME = 'hisaab-shell-v1';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './src/styles/app.css',
  './src/app.js',
  './src/state/store.js',
  './src/state/firebase.js',
  './src/utils/date.js',
  './src/utils/html.js',
  './src/utils/report.js',
  './src/components/Sidebar.js',
  './src/components/Header.js',
  './src/components/CalendarGrid.js',
  './src/components/ReportPanel.js',
  './src/components/CalendarModal.js',
  './src/components/DayModal.js',
  './src/components/ProfileModal.js',
  './src/components/SettingsModal.js',
  './src/components/ConfirmModal.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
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
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Only cache same-origin app shell assets; leave Firebase/Google Auth/CDNs untouched
  if (url.origin !== self.location.origin) return;

  // Network-first so deployments always serve fresh code while working offline
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
  );
});
