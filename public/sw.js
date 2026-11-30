/* Beyond the Bus Stop service worker
 * - App shell + static assets: offline-capable (stale-while-revalidate)
 * - Web push: shows notifications and opens the right screen when tapped
 */
const VERSION = "v4";
const SHELL_CACHE = `btbs-shell-${VERSION}`;

const PRECACHE = [
  "/",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/icons/icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .catch((err) => console.warn("[SW] precache", err))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("btbs-") && key !== SHELL_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (!url.protocol.startsWith("http")) return;

  // API calls are never intercepted here. Offline fallback for public route
  // data is handled in the app (src/lib/axios.ts), which works the same for
  // same-origin and cross-origin API hosts.
  if (url.pathname.startsWith("/api/")) return;

  // SPA navigations: network first, cached shell offline
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("/")));
    return;
  }

  // Same-origin static assets: stale-while-revalidate
  if (url.origin === self.location.origin && /\.(js|css|png|jpg|jpeg|svg|webp|woff2?|ico|json)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(SHELL_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const network = fetch(request)
            .then((response) => {
              if (response.ok) cache.put(request, response.clone());
              return response;
            })
            .catch(() => cached);
          return cached || network;
        })
      )
    );
  }
});

// ── Push notifications ─────────────────────────────────────────────────────

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Beyond the Bus Stop", body: event.data ? event.data.text() : "" };
  }

  const title = data.title || "Beyond the Bus Stop";
  const options = {
    body: data.body || "",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    tag: data.tag || data.id,
    renotify: Boolean(data.tag),
    data: { url: data.url || "/", id: data.id },
  };

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title, options),
      // Let open tabs refresh their unread badge right away
      self.clients
        .matchAll({ type: "window", includeUncontrolled: true })
        .then((clients) => clients.forEach((client) => client.postMessage({ type: "notification", payload: data }))),
      // App icon badge where supported (installed PWA on iOS 16.4+, Android, desktop)
      self.navigator && "setAppBadge" in self.navigator ? self.navigator.setAppBadge().catch(() => {}) : null,
    ])
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      // Reuse an open window if there is one
      for (const client of clients) {
        if (client.url.startsWith(self.location.origin) && "focus" in client) {
          client.postMessage({ type: "navigate", url: target });
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});

// The browser rotated the push subscription: tell the app to re-register it
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => clients.forEach((client) => client.postMessage({ type: "resubscribe" })))
  );
});
