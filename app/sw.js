// Wordcraft Valley service worker: offline app shell, cache-only and replaced whole on each VERSION.
// Bump VERSION (npm run release) whenever anything in app/ changes (index.html, art/, content/) so the iPad picks up the new build.
const VERSION = "wcv-2026-12-30a";
// the game voice lives in its own cache so a new build doesn't re-download it. A clip made another way has another
// name (REV in tools/voice/clips.py); the cache name moves on with it, so the old takes are dropped.
const VOICE = "wcv-voice-2";
const SHELL = ["./", "index.html", "manifest.webmanifest",
  // the game's data, loaded by index.html's <script src> tags before its script (tests/version_check.js checks the two agree)
  "art/openmoji.js", "art/fluent.js", "content/words.js", "content/books.js", "content/sentences.js", "content/fluency.js", "content/dungeons.js", "content/dinos.js", "content/radio.js", "content/wordwork.js",
  "dino/kit.js", "dino/hub.js", "dino/art.js", "dino/bugs.js", "dino/scene.js", "dino/sfx.js", "dino/dig.js", "dino/lab.js", "dino/run.js", "dino/park.js", "dino/book.js", "dino/night.js", "dino/swim.js", "dino/hall.js", "dino/games.js", "dino/clue.js", "dino/name.js", "dino/diner.js", "dino/line.js", "dino/deep.js", "dino/safari.js", "dino/race.js", "dino/radio.js", "dino/isle.js", "dino/tar.js", "dino/river.js", "dino/net.js", "dino/canyon.js", "dino/dive.js", "dino/bite.js", "dino/glide.js", "dino/giant.js", "dino/tale.js", "dino/odd.js", "dino/mark.js", "dino/why.js", "dino/sort.js", "dino/spell.js", "dino/rhyme.js", "dino/track.js", "dino/trek.js", "dino/nest.js", "dino/beach.js", "dino/map.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"];

// Every file comes from the server, never from the browser's own HTTP cache: a file kept there for a day (dino/ was)
// put old code beside a new page. addAll keeps nothing unless all of it arrived.
const fetchShell = () => caches.open(VERSION).then(c => c.addAll(SHELL.map(f => new Request(f, {cache: "reload"}))));

self.addEventListener("install", e => {
  e.waitUntil(fetchShell().then(() => self.skipWaiting()));
});

// the Grown-up menu's Refresh button: fetch this version's files again, and say whether that worked
self.addEventListener("message", e => {
  if (e.data !== "refresh" || !e.ports[0]) return;
  e.waitUntil(fetchShell().then(() => e.ports[0].postMessage(true), () => e.ports[0].postMessage(false)));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== VOICE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/")) return;
  // voice clips never change: cache first. The clip list is checked online first.
  if (url.pathname.includes("/voice/")) {
    const isIndex = url.pathname.endsWith("index.json");
    e.respondWith(caches.open(VOICE).then(async c => {
      const hit = await c.match(req);
      if (hit && !isIndex) return hit;
      try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }
      catch (err) { return hit || Response.error(); }
    }));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async cache => {
    const key = req.mode === "navigate" ? "index.html" : req;
    // The shell is cache-only: a new VERSION installs a complete new cache (page and data together), so the page
    // and its art/content files never mix versions. Refreshing single files in the background could leave a
    // new index.html next to old data for an offline launch, which is the one way to see "files did not load".
    const hit = await cache.match(key, {ignoreSearch: true});
    if (hit) return hit;
    try { const res = await fetch(req); if (res.ok) cache.put(key, res.clone()); return res; }
    catch (err) { return req.mode === "navigate" ? (await cache.match("index.html")) || Response.error() : Response.error(); }
  }));
});
