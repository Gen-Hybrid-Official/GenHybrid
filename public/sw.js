// Service worker de Gen Hybrid. Hace la webapp instalable y deja preparadas las notificaciones push.
// No guarda nada en caché: siempre se sirve la versión publicada, para que no se quede nadie con una vieja.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

// Push: el servidor manda { title, body, url }. Aún no se envía ninguna (falta guardar suscripciones y las claves VAPID).
self.addEventListener("push", (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { body: e.data ? e.data.text() : "" };
  }
  e.waitUntil(
    self.registration.showNotification(d.title || "Gen Hybrid", {
      body: d.body || "",
      icon: "/pwa/icon-192.png",
      badge: "/pwa/icon-192.png",
      data: { url: d.url || "/app" },
    }),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/app";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => {
      const w = ws.find((c) => new URL(c.url).pathname.startsWith("/app"));
      if (w) return w.focus().then(() => w.navigate(url));
      return self.clients.openWindow(url);
    }),
  );
});
