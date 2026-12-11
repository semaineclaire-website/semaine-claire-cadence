/* ==========================================================================
   SEMAINE CLAIRE — Service Worker (stratégie hors-ligne compatible GitHub Pages)
   ========================================================================== */
var CACHE_NAME = "semaine-claire-v2";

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
  "manifest.webmanifest",
  "mentions-legales/",
  "mentions-legales/index.html",
  "confidentialite/",
  "confidentialite/index.html",
  "cookies/",
  "cookies/index.html",
  "conditions-utilisation/",
  "conditions-utilisation/index.html",
  "assets/fonts/plus-jakarta-sans-latin-wght-italic.woff2",
  "assets/img/icon-512.png",
  "assets/img/og-image.png",
  "robots.txt",
  "sitemap.xml"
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

  var isHTML = event.request.mode === "navigate" ||
    (event.request.headers.get("accept") || "").indexOf("text/html") !== -1;

  /* Les pages HTML sont servies depuis le réseau d'abord : une publication
     n'est jamais masquée par une ancienne version mise en cache. */
  if (isHTML) {
    event.respondWith(
      fetch(event.request)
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
          return caches.match(event.request).then(function (cached) {
            return cached || caches.match(new URL("index.html", self.registration.scope));
          });
        })
    );
    return;
  }

  /* Ressources statiques : cache d'abord, rafraîchissement en arrière-plan. */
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
