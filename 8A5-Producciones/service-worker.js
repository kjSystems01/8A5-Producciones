const CACHE_NAME = '8a5-producciones-v16';
const APP_SHELL = [
  '/',
  '/index.html',
  '/404.html',
  '/clientes.html',
  '/contacto.html',
  '/faq.html',
  '/galeria.html',
  '/gracias.html',
  '/nosotros.html',
  '/novedades.html',
  '/proceso.html',
  '/proyectos.html',
  '/servicios.html',
  '/showreel.html',
  '/cotizador.html',
  '/reserva.html',
  '/tours.html',
  '/academy.html',
  '/privacidad.html',
  '/css/portfolio-premium.css?v=20261130',
  '/js/portfolio-premium.js?v=20261130',
  '/js/portfolio-search.js?v=20261130',
  '/manifest.webmanifest',
  '/css/style.css?v=20261209-glass2',
  '/js/script.js?v=20261209-glass1',
  '/assets/logo/logo.jpg',
  '/assets/icons/icon.svg',
  '/assets/images/proyecto-01.jpg',
  '/assets/images/proyecto-01.webp',
  '/assets/images/proyecto-02.jpg',
  '/assets/images/proyecto-02.webp',
  '/assets/images/proyecto-03.jpg',
  '/assets/images/proyecto-03.webp',
  '/assets/images/proyecto-04.jpg',
  '/assets/images/proyecto-04.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith('8a5-producciones-') && cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== 'GET' || requestUrl.origin !== self.location.origin) return;
  if (requestUrl.pathname.startsWith('/.netlify/functions/')) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(async (response) => {
          if (response.ok) {
            try {
              const cache = await caches.open(CACHE_NAME);
              await cache.put(event.request, response.clone());
            } catch (error) {
              console.error('No se pudo guardar la página para usarla sin conexión:', error);
            }
          }
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(event.request);
          return cachedPage || caches.match('/index.html');
        })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then(async (response) => {
        if (response.ok) {
          try {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(event.request, response.clone());
          } catch (error) {
            console.error('No se pudo guardar el recurso para usarlo sin conexión:', error);
          }
        }
        return response;
      });
    })
  );
});
