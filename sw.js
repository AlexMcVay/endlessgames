// Lets the site be installed and open without a connection.
// Always tries the network first, so visitors get the newest version when online.
const CACHE = "endless-games-5";
const START = ["./", "styles.css?v=3", "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css", "script.js?v=5", "chess/chess.html", "chess/chessstyles.css?v=3", "https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js", "chess/chess.js?v=3", "checkers/checkers.html", "checkers/checkerstyles.css?v=3", "checkers/checkerlogic.js?v=3", "cryptogram/cryptogram.html", "cryptogram/cryptogram.css?v=3", "cryptogram/quotes.js?v=1", "cryptogram/cryptogram.js?v=4", "hangman/hangman.html", "hangman/hangman.css", "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css", "hangman/hangman.js?v=4", "phase10/phase10.html", "styles.css", "phase10/phase10.css", "phase10/phase10.js?v=3"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => Promise.allSettled(START.map(url => cache.add(url)))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith("endless-games-") && key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith("http")) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      const host = new URL(request.url).hostname;
      if (response.ok && (host === location.hostname || host === "cdnjs.cloudflare.com")) cache.put(request, response.clone());
      return response;
    } catch (error) {
      const saved = await cache.match(request, { ignoreSearch: request.mode === "navigate" });
      if (saved) return saved;
      throw error;
    }
  })());
});
