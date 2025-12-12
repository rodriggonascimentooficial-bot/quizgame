// Aumente a versão para forçar o recarregamento de todos os novos arquivos
const CACHE_NAME = 'wisdom-quiz-v3.1'; 

// Lista de todos os arquivos que o Service Worker deve armazenar em cache
const urlsToCache = [
    '/',
    'index.html',
    'style.css',
    'script.js',
    'manifest.json',
    'icone-192x192.png',
    'acerto.mp3',
    'erro.mp3'
];

// 1. Instalação: O Service Worker armazena os recursos estáticos.
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(urlsToCache);
            })
    );
});

// 2. Ativação: O Service Worker limpa caches antigos.
self.addEventListener('activate', (event) => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName); 
                    }
                })
            );
        })
    );
    return self.clients.claim(); 
});

// 3. Busca (Fetch): O Service Worker serve recursos a partir do cache (Cache First).
self.addEventListener('fetch', (event) => {
    if (event.request.url.startsWith('http') && !event.request.url.startsWith(self.location.origin)) {
        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                if (response) {
                    return response;
                }
                
                return fetch(event.request).then(
                    (response) => {
                        if(!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }

                        const responseToCache = response.clone();
                        
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseToCache);
                            });

                        return response;
                    }
                );
            })
    );
});