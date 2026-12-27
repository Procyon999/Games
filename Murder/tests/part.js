const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert'), os = require('os');
const ROOT = path.join(__dirname, '..'), part = process.argv[2], sleep = ms => new Promise(r => setTimeout(r, ms));
const L = require('../js/logic.js'), D = require('../js/data.js'), T = require('../js/text.js'), S = require('../js/story.js'), Z = require('../js/puzzles.js');

function logique() {
  assert.equal(Z.length, 80); const kinds = new Set();
  Z.forEach((q, i) => {
    const c = S.CHAPTERS[i / 10 | 0].cases[i % 10], z = Object.assign({}, q, { map: [...q.map].map(x => parseInt(x, 36)) }), at = `affaire ${i + 1}`;
    z.tags = z.who.map(w => D.person(w).tags).concat([D.tagsOf(D.randomLook(L.rng(i + 900), c[3]), c[3])]);
    const s = L.search(z, 3); assert.equal(s.length, 1, at + ' : solution unique'); assert.deepEqual(s[0], z.sol, at);
    assert(L.deduce(z).ok, at + ' : déductible'); assert.equal(c[1], z.place, at + ' : lieu');
    const k = L.culprit(z); if (c[7] && c[7].k) assert.equal(z.who[k], c[7].k, at + ' : coupable imposé');
    const ini = z.who.map(w => D.CAST[w][0]).concat(c[2]).map(x => x.normalize('NFD')[0]); assert.equal(new Set(ini).size, z.n, at + ' : initiales');
    const names = z.who.map(w => D.CAST[w][0]).concat('la victime');
    z.who.forEach((w, p) => { const t = T.clue(z, p, names, D.CAST[w][2]); assert(!/undefined|NaN|null/.test(t) && t.length < 220, at + ' : ' + t); z.clues[p].forEach(a => kinds.add(a[0])); });
    z.sol.forEach((_, p) => { const st = L.deduce(z, { until: x => x === p }).steps; assert(!/undefined|NaN/.test(T.explain(z, st, p, names).join())); });
  });
  Object.values(D.PLACES).forEach(p => p.rooms.forEach(r => { assert(D.ROOMS[r], r); D.ROOMS[r].objs.forEach(o => assert(D.OBJ[o], o)); }));
  // partie libre : solution unique et déductible à chaque niveau
  L.LEVELS.slice(1).forEach((lv, i) => { const ids = Object.keys(D.CAST).filter(x => !D.RESERVED.includes(x)), pl = Object.keys(D.PLACES).filter(p => D.PLACES[p].rooms.length >= lv.k); let ok = 0, worst = 0;
    for (let s = 1; ok < 12; s++) { const r = L.rng(s), t = Date.now(), z = L.attempt({ place: r.pick(pl), tags: r.shuffle(ids).slice(0, lv.n).map(x => D.person(x).tags) }, lv, s); worst = Math.max(worst, Date.now() - t); if (z) { ok++; assert.equal(L.search(z, 2).length, 1); } }
    console.log(`  niveau ${i + 1} : essai le plus long ${worst} ms`); });
  console.log('  sortes de témoignages :', [...kinds].join(' '));
}

(async () => {
  if (part === 'logique') return logique();
  const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', mp3: 'audio/mpeg' };
  let down = false;
  const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html';
    if (part === 'musique' && f.endsWith('audio.js')) { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/const TRACKS = \[[^\]]*\]/, "const TRACKS = ['un', 'deux']")); }
    if (part === 'musique' && f.startsWith('/musics/')) { const n = 8000, b = Buffer.alloc(44 + n, 128); b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40); r.writeHead(200, { 'content-type': 'audio/wav' }); return r.end(b); } const p = path.join(ROOT, f.replace('/vrais/', '/musics/')); if (down || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); });
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`;
  const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(fs.existsSync);
  const br = await require('puppeteer-core').launch({ executablePath: chrome, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const errors = [];
  async function page(w, h, save) {
    const p = await (await br.createBrowserContext()).newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    if (save) await p.evaluateOnNewDocument(s => { if (!localStorage.getItem('murder.v1')) localStorage.setItem('murder.v1', s); }, JSON.stringify(save));
    await p.goto(url); await p.evaluate(() => document.fonts.ready); return p;
  }
  const shot = (p, n) => p.screenshot({ path: path.join(__dirname, 'captures', n + '.png') });
  const click = async (p, a, v) => { const q = `[data-a="${a}"]${v !== undefined ? `[data-v="${v}"]` : ''}`; await p.waitForSelector(q, { timeout: 15000 }); await p.$eval(q, e => e.click()); };
  const get = p => p.evaluate(() => JSON.parse(localStorage.getItem('murder.v1')));
  const has = (p, q) => p.$(q).then(Boolean);
  const cell = async (p, n, c) => { const b = await p.$eval('#plan', e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width]; }), k = b[2] / (n * 100 + 38); await p.mouse.click(b[0] + (c % n * 100 + 80) * k, b[1] + ((c / n | 0) * 100 + 80) * k); };
  const talk = async p => { while (await has(p, '[data-a="talk"]')) await click(p, 'talk'); };
  const stars = n => ({ stars: Array(n).fill(3), chap: [], free: {}, seen: [], games: {}, opt: { music: false, sound: false, spot: true } });
  async function place(p, z) { for (let q = 0; q < z.n; q++) { await p.evaluate(i => { if (!document.querySelectorAll('.card')[i].classList.contains('sel')) document.querySelectorAll('.card')[i].click(); }, q); await cell(p, z.n, z.sol[q]); } }
  const D9 = z => { const m = [...z.map]; return z.who.findIndex((_, q) => m[z.sol[q]] === m[z.sol[z.n - 1]]); };

  if (part.startsWith('histoire')) {
    const k = +part.slice(8), from = k * 10, p = await page(390, 844, stars(from));
    await click(p, 'story'); await click(p, 'case', from);
    for (let i = from; i < from + 10; i++) {
      await talk(p); await click(p, 'play'); await place(p, Z[i]); await click(p, 'accuse', D9(Z[i])); await p.waitForSelector('.reveal');
      const s = await get(p); assert.equal(s.stars.length, i + 1); assert.equal(s.stars[i], 3, `affaire ${i + 1} : trois étoiles`);
      if (i % 10 === 5) { await sleep(2700); await shot(p, 'aveu' + (i + 1)); }
      await click(p, 'next'); await talk(p);
      while (await has(p, '[data-a="go"]')) { if (i % 10 === 9) await shot(p, 'promotion' + (i + 1)); await click(p, 'go'); }
    }
    if (k === 7) { assert(await has(p, '.home')); await click(p, 'story'); await shot(p, 'fin'); }
  }
  if (part === 'ecrans1') {
    const p = await page(390, 844); await shot(p, '1-accueil'); await click(p, 'story'); await shot(p, '2-histoire'); await click(p, 'case', 0); await shot(p, '3-dialogue'); await talk(p); await shot(p, '4-dossier'); await click(p, 'play'); await sleep(300); await shot(p, '5-partie1');
    await click(p, 'pick', 0); await shot(p, '6-temoin'); await click(p, 'hint'); await sleep(250); await shot(p, '7-indice'); await click(p, 'show', (await p.$eval('[data-a="show"]', e => e.dataset.v))); await sleep(250); await shot(p, '8-placé');
    await click(p, 'rules'); await sleep(250); await shot(p, '9-regles');
  }
  if (part === 'ecrans2') {
    const q = await page(390, 844, stars(72)); await click(q, 'story'); await sleep(200); await shot(q, '10-chapitre8'); await click(q, 'case', 72); await talk(q); await sleep(250); await shot(q, '11-dossier'); await click(q, 'play'); await place(q, Object.assign({}, Z[72], { n: 9 })); await sleep(1100); await shot(q, '12-accusation');
    const wrong = (D9(Z[72]) + 1) % 8; await click(q, 'accuse', wrong); await sleep(300); await shot(q, '13-alibi'); await click(q, 'accuse', D9(Z[72])); await sleep(2700); await shot(q, '14-aveu'); assert.equal((await get(q)).stars[72], 2);
  }
  if (part === 'ecrans3') {
    const f = await page(390, 844, stars(12)); await click(f, 'free'); await shot(f, '15-libre'); await click(f, 'level', 2); assert(!(await has(f, '.sheet'))); await click(f, 'home'); await click(f, 'settings'); await sleep(250); await shot(f, '16-reglages');
  }
  if (part === 'actions') {
    const p = await page(390, 844, stars(12)), z = Z[12]; await click(p, 'story'); await click(p, 'case', 12); await click(p, 'play'); const st = async () => (await get(p)).games.story;
    await click(p, 'mode', 'note'); for (const q of [0, 1, 2]) { await click(p, 'pick', q); await cell(p, z.n, z.sol[0]); } assert.equal((await st()).notes[z.sol[0]], 7);
    await click(p, 'undo'); assert.equal((await st()).notes[z.sol[0]], 3); await click(p, 'mode', 'cross'); await cell(p, z.n, z.sol[1]); assert.equal((await st()).cross[z.sol[1]], 1); await shot(p, '20-notes');
    await click(p, 'mode', 'place'); const blocked = z.objs.find(o => !D.OBJ[o[0]].sit); await cell(p, z.n, blocked[2] * z.n + blocked[1]); assert((await st()).pos.every(c => c < 0), 'meuble refusé');
    await cell(p, z.n, z.sol[3]); assert.equal((await st()).pos[2], z.sol[3], 'mauvaise place acceptée'); await click(p, 'pick', 3); const same = [...Array(z.n * z.n).keys()].find(c => c !== z.sol[3] && c % z.n === z.sol[3] % z.n && L.board(Object.assign({}, z, { map: [...z.map] })).open[c]);
    await cell(p, z.n, same); assert.equal((await st()).pos[3], -1, 'colonne occupée refusée');
    await click(p, 'hint'); await click(p, 'lift', 2); assert.equal((await st()).pos[2], -1); await click(p, 'quit'); await p.reload(); await click(p, 'story'); await click(p, 'case', 12); assert.match(await p.$eval('.brief .gold', e => e.textContent), /Reprendre/); await click(p, 'play'); assert.equal((await st()).hints, 1);
    // un placement complet mais faux est refusé, avec les témoins concernés
    const b = L.board(Object.assign({}, z, { map: [...z.map] })), perm = (function go(y, cs) { if (y === z.n) return cs; for (let x = 0; x < z.n; x++) if (!cs.some(c => c % z.n === x) && b.open[y * z.n + x]) { const r = go(y + 1, cs.concat(y * z.n + x)); if (r) return r; } })(0, []);
    await place(p, Object.assign({}, z, { sol: perm })); assert.equal((await st()).errors, 1); assert(await has(p, '.card.bad')); await sleep(300); await shot(p, '21-faux');
    // tout effacer
    await click(p, 'quit'); await click(p, 'home'); await click(p, 'settings'); await click(p, 'wipe'); await click(p, 'wiped'); assert.equal((await get(p)).stars.length, 0);
    // tous les bruitages, puis l'ambiance pendant quelques secondes
    const r = await p.evaluate(async () => { Sound.setSound(true); Sound.setMusic(true); Sound.begin(); Sound.names.forEach((n, i) => Sound.play(n, i % 3)); await new Promise(f => setTimeout(f, 2500)); return Sound.names.length; }); assert(r > 12);
  }
  if (part === 'libre') {
    const p = await page(390, 844, stars(80)); await click(p, 'free');
    for (let i = 0; i < 5; i++) { const t = Date.now(); await click(p, 'level', i); await p.waitForSelector('.brief', { timeout: 40000 }); console.log(`  niveau ${i} : énigme en ${Date.now() - t} ms`); await click(p, 'play'); const id = ['stagiaire', 'enqueteur', 'inspecteur', 'commissaire', 'legende'][i], z = (await get(p)).games[id].z; await sleep(150); if (i > 2) await shot(p, '30-libre' + i); await place(p, z); await click(p, 'accuse', D9(z)); await p.waitForSelector('.reveal'); assert.equal((await get(p)).free[id], 1); await click(p, 'leave'); }
    await click(p, 'level', 0); await click(p, 'play'); await click(p, 'quit'); await click(p, 'level', 0); assert.match(await p.$eval('.brief', e => e.textContent), /pas terminée/); await click(p, 'newfree', 0); await p.waitForSelector('.victim');
  }
  if (part === 'tailles') for (const [w, h] of [[320, 568], [360, 640], [412, 915], [768, 1024], [844, 390], [1366, 768]]) {
    const p = await page(w, h, stars(75)); await shot(p, `40-accueil-${w}`); await click(p, 'story'); await click(p, 'case', 75); await talk(p); await click(p, 'play'); await click(p, 'pick', 1); await sleep(200); await shot(p, `41-partie-${w}`);
    const o = await p.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), b = r('#plan'), l = r('.list'); return { over: document.documentElement.scrollWidth > innerWidth, plan: b.width, right: b.right, bottom: b.bottom, list: innerHeight - l.top }; });
    console.log(`  ${w}x${h} : case de ${(o.plan * 100 / 938).toFixed(0)} px, ${o.list.toFixed(0)} px pour les témoignages`); assert(!o.over && o.right <= w + 1 && o.bottom <= h + 1 && o.list > 110, `débordement ${w}x${h} ${JSON.stringify(o)}`);
  }
  if (part === 'musique') {
    // les vrais morceaux : présents, nommés sans accent ni espace, et lus par le jeu
    const list = JSON.parse(/const TRACKS = (\[[^\]]*\])/.exec(fs.readFileSync(path.join(ROOT, 'js/audio.js'), 'utf8'))[1].replace(/'/g, '"'));
    list.forEach(t => { assert.match(t, /^\w+$/); assert(fs.existsSync(path.join(ROOT, 'musics', t + '.mp3')), t); });
    const q = await br.newPage(); await q.goto(url);
    for (const t of list) assert(await q.evaluate(async t => { const a = new Audio('vrais/' + t + '.mp3'); a.muted = true; await a.play(); await new Promise(r => setTimeout(r, 400)); return a.currentTime > 0 && a.duration > 60; }, t), t);
    // deux faux morceaux d'une seconde : ils doivent se suivre, en passant par le lecteur prévu pour les MP3
    const p = await br.newPage(); p.on('pageerror', e => errors.push(e.message));
    await p.evaluateOnNewDocument(() => { const A = Audio; window.Audio = function () { return (window.lecteur = new A()); }; });
    await p.goto(url + '?faux-morceaux'); await p.mouse.click(5, 5); await p.waitForFunction(() => window.lecteur && lecteur.currentTime > 0.2, { timeout: 8000 });
    const one = await p.evaluate(() => lecteur.src); await p.waitForFunction(s => lecteur.src !== s && lecteur.currentTime > 0.1, { timeout: 8000 }, one);
    await p.evaluate(() => Sound.setMusic(false)); assert(await p.evaluate(() => lecteur.paused));
  }
  if (part === 'horsligne') { const p = await page(390, 844); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(async () => (await (await caches.open((await caches.keys()).find(k => /^murder-\d/.test(k)))).keys()).length >= 18); down = true; srv.closeAllConnections(); srv.close(); await p.reload(); assert(await has(p, '.home')); await click(p, 'story'); await click(p, 'case', 0); await talk(p); await click(p, 'play'); assert(await has(p, '#plan')); errors.length = 0; }
  await br.close(); srv.close(); srv.closeAllConnections();
  assert.deepEqual(errors, [], 'erreurs dans la page');
})().then(() => process.exit(0), e => { console.error(part, e.message.slice(0, 900), (e.stack || '').split('\n').find(l => /part\.js/.test(l))); process.exit(1); });
