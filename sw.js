/* Croâ Défense : fonctionne sans connexion.
   Les fichiers du jeu sont gardés dans le téléphone ; à chaque ouverture avec du réseau, ils sont remis à jour en arrière-plan.
   Changer VERSION force le rechargement complet. */
const VERSION = "croa-2026-12-09c";
const FILES = ["./", "index.html", "style.css", "manifest.webmanifest", "fonts/fredoka.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  "js/i18n-data.js", "js/i18n.js", "js/data.js", "js/levels.js", "js/balance.js", "js/engine.js", "js/render.js", "js/evolve.js", "js/story.js", "js/audio.js", "js/meta.js", "js/lb.js", "js/ui.js", "js/game.js"];

self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;   // classement en ligne : jamais en cache
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then(r => { if (r && r.ok) cache.put(req, r.clone()); return r; }).catch(() => null);
    if (hit){ e.waitUntil(fresh); return hit; }
    return (await fresh) || (req.mode === "navigate" ? cache.match("index.html") : Response.error());
  }));
});
