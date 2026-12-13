/**
 * Hub Music - Service Worker
 * Estratégia: rede primeiro, cache como reserva (network-first)
 * Limpa caches antigos na ativação para nunca servir versão desatualizada.
 */

// Nova versão — incrementar a cada deploy para forçar atualização do SW
const CACHE_VERSION = 'v3';
const STATIC_CACHE = `hub-music-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `hub-music-dynamic-${CACHE_VERSION}`;
const IMAGE_CACHE = `hub-music-images-${CACHE_VERSION}`;
const AUDIO_CACHE = `hub-music-audio-${CACHE_VERSION}`;

// Todos os caches que devem ser apagados na ativação (inclui versões antigas)
const ALL_CACHE_NAMES = [STATIC_CACHE, DYNAMIC_CACHE, IMAGE_CACHE, AUDIO_CACHE];

// Assets estáticos essenciais (apenas o shell da aplicação)
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
];

// ============================================================
// Estratégias de cache
// ============================================================

/**
 * Rede primeiro, cache como reserva.
 * Usado para: navegação, API, HTML dinâmico.
 */
async function networkFirst(request) {
  const cache = await caches.open(DYNAMIC_CACHE);
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    return new Response(
      JSON.stringify({ error: 'Offline', offline: true }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

/**
 * Cache primeiro para assets estáticos imutáveis (JS/CSS com hash no nome).
 * Usado para: /assets/*.js, /assets/*.css
 */
async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response('Offline', { status: 503 });
  }
}

/**
 * Stale-while-revalidate para imagens.
 * Retorna cache imediatamente se houver, atualiza em segundo plano.
 */
async function staleWhileRevalidate(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(request);

  const fetchPromise = fetch(request).then((response) => {
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => cached);

  return cached || fetchPromise;
}

/**
 * Rede apenas para áudio (streams não devem ser servidos de cache antigo).
 */
async function networkOnly(request) {
  try {
    return await fetch(request);
  } catch {
    return new Response('Audio unavailable offline', { status: 503 });
  }
}

// ============================================================
// Install
// ============================================================

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting(); // Ativa o novo SW imediatamente
});

// ============================================================
// Activate — limpa TODOS os caches antigos
// ============================================================

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          // Apaga qualquer cache que não seja um dos caches atuais da versão v3
          if (!ALL_CACHE_NAMES.includes(name)) {
            return caches.delete(name);
          }
          return null;
        })
      );
    }).then(() => self.clients.claim()) // Assume controle de todas as páginas abertas
  );
});

// ============================================================
// Fetch — rede primeiro, cache como reserva
// ============================================================

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Em desenvolvimento local, ignora o cache para evitar módulos desatualizados
  const host = self.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return;

  // Somente requisições GET
  if (request.method !== 'GET') return;

  // Ignora protocolos não HTTP(S)
  if (!url.protocol.startsWith('http')) return;

  let strategy = networkFirst; // padrão: rede primeiro

  // Assets estáticos imutáveis (JS/CSS com hash do Vite)
  if (
    request.destination === 'script' ||
    request.destination === 'style' ||
    request.destination === 'font' ||
    url.pathname.startsWith('/assets/')
  ) {
    strategy = cacheFirst;
  }
  // Imagens
  else if (
    request.destination === 'image' ||
    url.pathname.match(/\.(png|jpg|jpeg|webp|svg|gif|ico)$/i)
  ) {
    strategy = staleWhileRevalidate;
  }
  // Áudio / streams
  else if (
    request.destination === 'audio' ||
    url.pathname.match(/\.(mp3|ogg|wav|m4a|aac)$/i)
  ) {
    strategy = networkOnly;
  }
  // Requisições de API
  else if (url.pathname.startsWith('/api/')) {
    strategy = networkFirst;
  }
  // Navegação (HTML)
  else if (request.mode === 'navigate') {
    strategy = networkFirst;
  }

  event.respondWith(strategy(request));
});

// ============================================================
// Background sync para mutações offline
// ============================================================

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-mutations') {
    event.waitUntil(syncMutations());
  }
});

async function syncMutations() {
  try {
    const db = await openDB();
    const tx = db.transaction('mutations', 'readwrite');
    const store = tx.objectStore('mutations');
    const mutations = await store.getAll();

    for (const mutation of mutations) {
      try {
        await fetch(mutation.url, {
          method: mutation.method,
          headers: mutation.headers,
          body: mutation.body,
        });
        await store.delete(mutation.id);
      } catch (error) {
        console.error('Failed to sync mutation:', error);
      }
    }
  } catch {
    // IndexedDB pode não estar disponível em todos os contextos
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('hub-music-offline', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('mutations')) {
        db.createObjectStore('mutations', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}

// ============================================================
// Push notifications
// ============================================================

self.addEventListener('push', (event) => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [200, 100, 200],
    data: data.data,
    actions: data.actions || [],
    requireInteraction: true,
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action) {
    clients.openWindow(event.action);
  } else if (event.notification.data?.url) {
    clients.openWindow(event.notification.data.url);
  }
});

// ============================================================
// Mensagens (skipWaiting para atualização imediata)
// ============================================================

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting' || event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
