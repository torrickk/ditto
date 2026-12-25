const VERSION = '58a44a052579';
const FILES = ["apple-touch-icon.png","assets/basics-Dl5SvOD-.js","assets/exercises-DR-BL0F3.js","assets/index-BVSZEcFb.css","assets/index-C46Ybjza.js","assets/node.browser-ZOTipC2s.js","assets/node.browser-eEsxGXek.js","assets/node.browser-xeDuzJSh.js","assets/routines-tyC_iFR-.js","assets/sdk-DbaAEGYi.js","favicon.svg","icon-192.png","icon-512.png","icon-maskable-512.png","./","manifest.webmanifest"];
// The build puts VERSION and FILES above this line. See tools/pwa.ts.
const PREFIX = 'ditto-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    // The host keeps copies as well, ten minutes on GitHub Pages. The version in the address goes past those, "reload" past the browser's own.
    const got = await Promise.all(FILES.map(async (f) => {
      const r = await fetch(`${f}?${VERSION}`, { cache: 'reload' });
      if (!r.ok) throw new Error(`${f} answers ${r.status}`);
      return [f, r];
    }));
    // An old page stored under a new version would stay until the version after. Better none now: the next visit tries again.
    const [, page] = got.find(([f]) => f === './');
    if (!(await page.clone().text()).includes(VERSION)) throw new Error('The host still has the old page');
    const cache = await caches.open(CACHE);
    await Promise.all(got.map(([f, r]) => cache.put(f, r)));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // The version before this one stays: a page that is still open may ask for its files.
    const old = (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== CACHE);
    await Promise.all(old.slice(0, -1).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Only sent when nobody is in the middle of something: from Settings, or right at the start.
self.addEventListener('message', (e) => { if (e.data === 'use-now') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const home = self.registration.scope;
  // Claude, and everything else that is not a file of this app, goes past the worker.
  if (request.method !== 'GET' || !request.url.startsWith(home)) return;
  if (request.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then((c) => c.match(home)).then((r) => r ?? fetch(request)));
    return;
  }
  e.respondWith(caches.match(request, { ignoreSearch: true }).then((r) => r ?? fetch(request)));
});
