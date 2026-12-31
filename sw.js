const CACHE_NAME = 'train-1881-offline-v10';

// Chỉ tải sẵn khung lõi nhẹ nhất khi mở lần đầu; toàn bộ ảnh món & chai rượu sẽ tự động lưu cache dần khi xem
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './tailwind.css',
  './logo1881.jpg?v=2027',
  './apple-touch-icon-2027.png',
  './manifest.json?v=2027',
  './bird.jpg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        ASSETS_TO_CACHE.map((url) => cache.add(url).catch(() => null))
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Chiến lược: Có mạng thì ưu tiên lấy bản mới (và lưu đè), mất mạng thì lấy từ Cache
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
