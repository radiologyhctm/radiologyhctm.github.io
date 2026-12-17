/* Tuntutan Oncall V2.2 – Offline Service Worker */
var CACHE_NAME = 'oncall-v2.2.11';
var PRECACHE_URLS = [
  './',
  './index.html',
  './style.css?v=2.2.8',
  './theme.js?v=2.2.4',
  './firebase-config.js?v=2.2',
  './core.js?v=2.2.4',
  './app.js?v=2.2.11',
  './lib/jszip.min.js',
  './lib/jspdf.umd.min.js',
  './template.json',
  './pdfbg.json',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

var FONT_CDN = [
  'https://fonts.googleapis.com/',
  'https://fonts.gstatic.com/'
];
var FIREBASE_CDN = 'https://www.gstatic.com/firebasejs/';

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_URLS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) {
          return k.indexOf('oncall-') === 0 && k !== CACHE_NAME;
        }).map(function (k) {
          return caches.delete(k);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function isFontCdn(href) {
  for (var i = 0; i < FONT_CDN.length; i++) {
    if (href.indexOf(FONT_CDN[i]) === 0) return true;
  }
  return false;
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never cache-intercept the service worker script itself
  if (url.origin === self.location.origin && /\/sw\.js$/i.test(url.pathname)) return;

  // Navigation: network-first so updates land immediately, fall back to cached shell offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put('./index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (r) {
          return r || caches.match('./');
        });
      })
    );
    return;
  }

  // Same-origin static assets: cache-first for instant offline startup
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(function (cached) {
        if (cached) return cached;
        return fetch(req).then(function (res) {
          if (res && res.status === 200 && res.type === 'basic') {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
          }
          return res;
        });
      })
    );
    return;
  }

  // Firebase SDK (CORS + SRI) & Google Fonts (CORS/opaque): cache-first after initial load
  var isFb = url.href.indexOf(FIREBASE_CDN) === 0;
  var isFont = !isFb && isFontCdn(url.href);
  if (isFb || isFont) {
    event.respondWith(
      caches.match(req).then(function (cached) {
        if (cached) return cached;
        return fetch(req).then(function (res) {
          var okToCache = res && (res.status === 200 || (isFont && res.type === 'opaque'));
          if (okToCache) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
          }
          return res;
        }).catch(function () {
          return new Response('', { status: 503, statusText: 'Offline' });
        });
      })
    );
  }
});
