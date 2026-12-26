/* Permet de jouer sans connexion. En ligne, la dernière version est toujours prise. */
const CACHE = 'flacons-8';
const MUSIC = 'flacons-musique'; // à part, pour ne pas retélécharger les morceaux à chaque version
const FILES = ['./', 'index.html', 'css/style.css', 'js/logic.js', 'js/mix.js', 'js/art.js', 'js/story.js', 'js/story2.js', 'js/audio.js', 'js/game.js', 'manifest.webmanifest', 'fonts/vollkorn.woff2', 'img/wood.webp', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('flacons-') && k !== CACHE && k !== MUSIC).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  // Musique : gardée au premier passage, puis lue sans connexion. Remplacer un morceau = changer son nom de fichier.
  if (e.request.url.includes('/musics/') && !e.request.headers.has('range')) {
    e.respondWith(caches.open(MUSIC).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) e.waitUntil(c.put(e.request, r.clone()).catch(() => {}));
      return r;
    }))));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
