/* ==========================================================================
   SEMAINE CLAIRE — Service Worker (stratégie hors-ligne compatible GitHub Pages)
   ========================================================================== */
var CACHE_NAME = "semaine-claire-v1";

var CORE_PATHS = [
  "./",
  "index.html",
  "app/",
  "app/index.html",
  "methode/",
  "methode/index.html",
  "carnets/",
  "carnets/index.html",
  "faq/",
  "faq/index.html",
  "assets/css/styles.css",
  "assets/js/site.js",
  "assets/js/app.js",
  "assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  "assets/fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2",
  "assets/img/favicon.svg",
  "assets/img/icon-192.png",
  "manifest.webmanifest"
];

self.addEventListener("install", function (event) {
  var scope = self.registration.scope;
  var urls = CORE_PATHS.map(function (p) {
    return new URL(p, scope).href;
  });
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(urls);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      var networkFetch = fetch(event.request)
        .then(function (response) {
          if (response && response.status === 200 && response.type === "basic") {
            var copy = response.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(event.request, copy);
            });
          }
          return response;
        })
        .catch(function () {
          return cached;
        });

      return cached || networkFetch;
    })
  );
});
