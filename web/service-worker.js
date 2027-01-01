// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
// Offline cache for the Type-Mala web app. Same-origin only; no network calls elsewhere.
const CACHE = "type-mala-v0.5.0";
const PRECACHE = [
  "./",
  "./fonts/NotoSansDevanagari.ttf",
  "./fonts/OFL.txt",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./src/content/lessons.js",
  "./src/engine/adaptive.js",
  "./src/engine/akshara.js",
  "./src/engine/insights.js",
  "./src/engine/layout.js",
  "./src/engine/local-store.js",
  "./src/engine/mala.js",
  "./src/engine/metrics.js",
  "./src/engine/practice.js",
  "./src/engine/preferences.js",
  "./src/engine/progress.js",
  "./src/engine/updater.js",
  "./src/ui/app.js",
  "./src/ui/depth.js",
  "./src/ui/styles.css",
  "./src/ui/target-renderer.js",
  "./src/ui/update-popup.js",
  "./src/version.js"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then(hit => hit || fetch(event.request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(event.request, copy)); }
    return response;
  })));
});
