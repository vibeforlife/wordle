const prefix = "wordle-v2-" + self.registration.scope + "-";
const version = prefix + "003";
const files = [
  "./",
  "index.html",
  "style.css",
  "game.mjs",
  "app.mjs",
  "words.txt",
  "data.json",
  "logo.svg",
  "app.webmanifest",
  "apple.png",
  "licenses/Wordset.txt",
  "licenses/wordle-list.txt",
  "THIRD_PARTY.md",
  "icon192.png",
  "icon512.png",
];
const urls = files.map((f) => new URL(f, self.registration.scope).href);
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(urls.map((u) => new Request(u, { cache: "reload" }))),
      ),
  );
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== version) await caches.delete(k);
      await clients.claim();
    })(),
  );
self.onmessage = (e) =>
  e.waitUntil(
    (async () => {
      if (e.data === "update") {
        e.source.postMessage("updating");
        await self.skipWaiting();
      }
      if (e.data === "check") {
        const cache = await caches.open(version);
        if ((await Promise.all(urls.map((u) => cache.match(u)))).every(Boolean))
          e.source.postMessage("ready");
      }
    })(),
  );
self.onfetch = (e) => {
  const url = new URL(e.request.url);
  url.search = "";
  if (
    e.request.referrer.startsWith(new URL("old/", self.registration.scope).href)
  )
    return;
  if (e.request.method !== "GET" || !urls.includes(url.href)) return;
  e.respondWith(
    caches
      .open(version)
      .then(async (cache) => (await cache.match(url.href)) || fetch(e.request)),
  );
};
