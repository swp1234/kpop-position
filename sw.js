const CACHE_NAME = 'kpop-position-v22-share';
const ASSETS = [
    './',
    './index.html',
    './css/style.css',
    './js/data.js',
    './js/stage.js',
    './js/app.js',
    './js/i18n.js',
    './js/locales/de.json',
    './js/locales/en.json',
    './js/locales/es.json',
    './js/locales/fr.json',
    './js/locales/hi.json',
    './js/locales/id.json',
    './js/locales/ja.json',
    './js/locales/ko.json',
    './js/locales/pt.json',
    './js/locales/ru.json',
    './js/locales/tr.json',
    './js/locales/zh.json',
    './manifest.json',
    './icon-192.svg',
    './icon-512.svg'
];
// The theme and the start picture live in the portal. They are cached too, but a missing one must not block the install.
const SHARED = [
    '/portal/css/theme-d.css',
    '/portal/css/domains.css',
    '/portal/css/blog-monetization.css',
    '/portal/js/save-share.js',
    '/portal/img/domains/persona/kpop-position.svg'
];
const STATIC_PATHS = new Set(
    [...ASSETS, ...SHARED].map(asset => new URL(asset, self.registration.scope).pathname)
);

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(ASSETS);
        await Promise.all(SHARED.map(asset => cache.add(asset).catch(() => undefined)));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key.startsWith('kpop-position-') && key !== CACHE_NAME).map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (
        request.method !== 'GET' ||
        url.origin !== self.location.origin ||
        !STATIC_PATHS.has(url.pathname)
    ) return;

    const networkResponse = fetch(request);
    event.waitUntil(networkResponse.then(async response => {
        if (!response.ok) return;
        const responseCopy = response.clone();
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, responseCopy);
    }).catch(() => undefined));

    event.respondWith(networkResponse.catch(async error => {
            const cached = await caches.match(request, { ignoreSearch: true });
            if (cached) return cached;
            throw error;
    }));
});
