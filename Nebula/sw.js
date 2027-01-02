/* Permet de jouer sans connexion. En ligne, la dernière version est toujours prise. */
const CACHE = 'nebula-4';
const MUSIC = 'nebula-musique';
const FILES = ['./', 'index.html', 'test.html', 'css/style.css', 'css/jeux.css', 'js/lib/three.min.js', 'js/art.js', 'js/audio.js', 'js/dessins.js', 'js/dessins2.js', 'js/dessins3.js', 'js/data.js', 'js/scene.js', 'js/pieces.js', 'js/carte.js', 'js/station.js', 'js/mondes/espace.js', 'js/mondes/espace2.js', 'js/mondes/plantes.js', 'js/mondes/plantes2.js', 'js/mondes/corps.js', 'js/mondes/corps2.js', 'js/mondes/enquete.js', 'js/mondes/enquete2.js', 'js/mondes/enquete3.js', 'js/mondes/invention.js', 'js/mondes/invention2.js', 'js/mondes/langue.js', 'js/mondes/langue2.js', 'js/mondes/nombre.js', 'js/mondes/nombre2.js', 'js/mondes/temps.js', 'js/mondes/temps2.js', 'js/game.js', 'manifest.webmanifest', 'fonts/lilita.woff2', 'fonts/andika-400.woff2', 'fonts/andika-700.woff2', 'img/iss.webp', 'img/dionee.webp', 'img/sang.webp', 'img/koala.webp', 'img/anticythere.webp', 'img/curiosity.webp', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nebula-') && k !== CACHE && k !== MUSIC).map(k => caches.delete(k)))).then(() => self.clients.claim())));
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
