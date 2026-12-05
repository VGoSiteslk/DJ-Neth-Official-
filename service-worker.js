
/* =====================================================
   DJ NetH - Service Worker
   PWA & Offline Cache
===================================================== */

"use strict";

const CACHE_NAME = "dj-neth-cache-v1";

const STATIC_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./songs.json",
    "./manifest.webmanifest"
];

// Install Service Worker
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(STATIC_FILES))
            .then(() => self.skipWaiting())
            .catch((error) => {
                console.error("Cache installation failed:", error);
            })
    );
});

// Activate Service Worker
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch Requests
self.addEventListener("fetch", (event) => {
    const request = event.request;

    // Only handle GET requests from this website
    if (
        request.method !== "GET" ||
        new URL(request.url).origin !== self.location.origin
    ) {
        return;
    }

    // HTML pages: network first, cache fallback
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    if (response.ok) {
                        const copy = response.clone();

                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(request, copy);
                        });
                    }

                    return response;
                })
                .catch(async () => {
                    return (
                        await caches.match(request)
                    ) || (
                        await caches.match("./index.html")
                    );
                })
        );

        return;
    }

    // Other static files: cache first
    event.respondWith(
        caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(request).then((response) => {
                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, copy);
                    });
                }

                return response;
            });
        })
    );
});

