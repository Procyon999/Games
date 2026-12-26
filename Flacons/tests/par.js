const http = require('http'), fs = require('fs'), path = require('path'), pp = require('puppeteer-core');
const D = path.join(__dirname, '..'), L = require(D + '/js/logic.js'), M = require(D + '/js/mix.js');
const J = +process.argv[2], port = 8130 + J;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let f = q.url.split('?')[0]; if (f === '/') f = '/index.html';
  fs.readFile(D + f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || '' }); r.end(b); });
}).listen(port);
const wait = ms => new Promise(r => setTimeout(r, ms));
let b;
setTimeout(async () => { console.log(J, 'DELAI DEPASSE'); if (b) await b.close(); process.exit(1); }, 75000);

async function main() {
  b = await pp.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const pg = await b.newPage();
  let errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const vp = (w, h) => pg.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await vp(375, 667);
  const shot = async n => {
    // rien ne doit dépasser de l'écran, sinon le téléphone rétrécit ou décale la page
    const d = await pg.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
    if (d[0] !== pg.viewport().width || d[1] > d[0]) errs.push(n + ' déborde : ' + d);
    return pg.screenshot({ path: path.join(__dirname, 'captures', n + '.png') });
  };
  const st = () => pg.evaluate(() => JSON.parse(localStorage['flacons.v1'] || '{}'));
  const tap = s => pg.tap(s);
  const mv = (a, c) => pg.evaluate((a, c) => { for (const i of [a, c]) document.querySelectorAll('.board button')[i].click(); }, a, c);
  const play = async mid => {
    const cur = (await st()).current, sol = cur.kinds ? M.solve(cur) : L.solve(cur.t);
    let k = 0;
    for (const m of sol) {
      if (mid && k === Math.round(sol.length * 0.55)) await shot(mid);
      await mv(m[0], m[1]); k++;
      await pg.waitForFunction(n => { const s = JSON.parse(localStorage['flacons.v1']); return !s.current || s.current.moves === n; }, { timeout: 6000 }, k);
    }
    await pg.waitForSelector('#modal:not([hidden]) .big-stars', { timeout: 5000 });
  };
  const boot = async s => {
    await pg.goto('http://localhost:' + port + '/');
    await pg.evaluate(s => { localStorage['flacons.v1'] = JSON.stringify(s); }, s);
    await pg.reload(); await wait(300);
  };
  const seed = (n, x) => {
    const o = { stars: {}, seen: {}, sound: true, book2: n >= 20 ? 1 : 0 };
    for (let i = 0; i < n; i++) o.stars[Math.floor(i / 5) + '-' + i % 5] = x;
    for (let c = 0; c * 5 < n; c++) o.seen[c] = 1;
    return o;
  };

  const RUNS = { 0: [5, 15], 1: [15, 25], 2: [25, 35], 6: [35, 42], 7: [42, 49], 8: [49, 56], 9: [56, 63], 10: [63, 70] };
  if (RUNS[J]) {
    await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    const [a, z] = RUNS[J];
    await boot(seed(a, 2)); await tap('[data-a=quest]'); await wait(200); await tap('.node.next'); await wait(150);
    const fetes = [];
    for (let i = a; i < z; i++) {
      for (let k = 0; k < 5 && await pg.$('#modal:not([hidden]) [data-do=next]'); k++) {
        if (k === 0 && i % 5 === 0) await shot('st' + i);
        await tap('[data-do=next]'); await wait(120);
      }
      await play(i >= 35 && 'mix' + i);
      if ((await st()).party) fetes.push((await st()).party + '@' + i);
      if (i >= 30 && i < 35) await shot('d' + i);
      if (i % 5 === 0 || i === z - 1) { await wait(700); await shot('w' + i); }
      if (i < z - 1) { await tap('[data-do=next]'); await wait(150); }
    }
    const s = (await st()).stars;
    console.log(J, Object.keys(s).length, 'niveaux, etoiles jouees', Object.values(s).slice(a, z).join(''), 'modes ouverts', fetes.join(' '));
    if (z % 35 === 0) { // fin d'une histoire : épilogue, grande fête, puis la carte
      await tap('[data-do=next]'); await wait(150); await shot('fin' + z); await tap('[data-do=next]'); await wait(300);
      console.log(J, 'grande fête', (await st()).party); await shot('grandeFete' + z);
      await tap('[data-do=map]'); await wait(300); await shot('carte' + z);
      console.log(J, 'une seule fois', (await st()).party === null, 'histoires affichées', (await pg.$$('.books button')).length);
    }
  } else if (J === 12) {
    // la bifurcation : fin du chapitre 4, puis au choix l'une ou l'autre histoire
    await boot(seed(19, 3)); await tap('[data-a=quest]'); await wait(300); await shot('avantFourche'); await tap('.node.next'); await wait(200); await play();
    await tap('[data-do=next]'); await wait(150); await tap('[data-do=next]'); await wait(2500); await shot('fourche');
    console.log('bifurcation', (await st()).party); await tap('[data-do=next]'); await wait(300);
    console.log('suite de l’histoire 1', await pg.$eval('#modal h2', e => e.textContent));
    await pg.evaluate(() => { location.hash = 'quete'; }); await wait(300); await pg.$eval('.teaser', e => e.scrollIntoView({ block: 'center' })); await wait(100); await shot('deuxChemins');
    await tap('.teaser [data-a=book]'); await wait(200); console.log('histoire 2', await pg.$eval('.bar h2', e => e.textContent), (await pg.$$('.node:not(:disabled)')).length, 'niveau ouvert');
    await pg.reload(); await wait(200); await tap('[data-a=quest]'); await wait(200); console.log('histoire retenue', (await st()).view === 1);
    // recommencer l'histoire 1 : le reste est gardé
    const both = seed(40, 3); both.wins = { facile: 2 }; await boot(both);
    const pick = async (...ks) => { for (const k of ks) { await tap(`[data-do=${k}]`); await wait(450); } };
    await tap('[data-a=set]'); await wait(450); await pick('reset'); await shot('recommencer'); await pick('b0'); await shot('recommencer1');
    await pick('no', 'no'); await shot('reglages'); console.log('annuler ne change rien', Object.keys((await st()).stars).length === 40);
    await pick('reset', 'b0', 'yes'); await shot('histoire1zero');
    const s1 = await st(), keys = Object.keys(s1.stars);
    console.log('histoire 1 à zéro', keys.length === 5 && keys.every(k => k.startsWith('7-')), 'histoire 2 ouverte', !(await pg.$('.books .shut')), 'niveaux ouverts', (await pg.$$('.node:not(:disabled)')).length);
    await pg.evaluate(() => { location.hash = 'libre'; }); await wait(200); console.log('modes gardés (4 trier, 1 mélanger)', (await pg.$$('.diff:not(:disabled)')).length, (await st()).wins.facile);
    await pg.reload(); await wait(200); console.log('pas de fête au retour', !(await pg.$('#modal.party')));
    await tap('[data-a=set]'); await wait(450); await pick('reset', 'all', 'yes'); const s2 = await st();
    console.log('tout effacé', !Object.keys(s2.stars).length, !s2.book2); await pg.evaluate(() => { location.hash = 'libre'; }); await wait(200); console.log('modes fermés (7 attendus)', (await pg.$$('.diff:disabled')).length);
    // histoire 2 finie en premier
    const only2 = seed(20, 3); for (let i = 35; i < 70; i++) only2.stars[Math.floor(i / 5) + '-' + i % 5] = 3;
    await boot(only2); await wait(1500); await shot('fin2dabord'); console.log('histoire 2 finie d’abord :', await pg.$eval('#modal .center', e => e.textContent)); await tap('[data-do=map]'); await wait(300); console.log('retour histoire 1', (await st()).view === 0);
  } else if (J === 11) {
    // chapitre 4 déjà passé avec l'ancienne version : la seconde histoire s'ouvre au démarrage
    await boot(Object.assign(seed(35, 3), { book2: undefined })); await wait(2600); await shot('ouverture');
    await vp(740, 360); await wait(500); await shot('ouvertureLand'); await vp(375, 667); await wait(100);
    await tap('[data-do=map]'); await wait(300);
    await pg.evaluate(() => { location.hash = 'libre'; }); await wait(200);
    console.log('mélanges fermés (4 attendus)', (await pg.$$('.diff:disabled')).length); await shot('libre2');
    await boot(seed(36, 2)); await tap('[data-a=quest]'); await wait(200); await tap('.node.next'); await wait(300);
    const at = async () => (await st()).current, sum = g => JSON.stringify([g.t, g.todo]), g0 = await at();
    const tag = g0.kinds.indexOf(4), red = g0.t.findIndex(f => f.length && f[f.length - 1] !== 4);
    const settle = n => pg.waitForFunction(n => JSON.parse(localStorage['flacons.v1']).current.moves === n, { timeout: 6000 }, n).then(() => wait(900));
    await shot('mixDebut');
    await mv(red, tag); await wait(200);
    console.log('étiquette refuse', (await at()).moves === 0, await pg.$eval('.tip', e => e.textContent)); await shot('mixRefus');
    await pg.reload(); await wait(300); await tap('[data-a=resume]'); await wait(300);
    let k = 0;
    for (const m of M.solve(g0)) {
      const before = await at(), p = M.plan(before, m[0], m[1]);
      await mv(m[0], m[1]); k++;
      if (p.make != null) { await wait(300); await shot('mixVerse'); await wait(600); await shot('mixFond'); }
      await settle(k);
      if (p.make != null) {
        await tap('[data-a=undo]'); await wait(200);
        console.log('annuler un mélange', sum(await at()) === sum(before)); await mv(m[0], m[1]); await settle(k); await shot('mixFait');
        break;
      }
    }
    await tap('[data-a=hint]'); await wait(300); await tap('[data-a=extra]'); await wait(300);
    const g2 = await at(); console.log('aides', g2.hints, g2.kinds.length === g2.t.length, g2.t.length - g0.t.length); await shot('mixAides');
    await tap('[data-a=again]'); await wait(200); console.log('recommencer', sum(await at()) === sum(g0));
    // le plus gros niveau, sur tous les écrans, avec les symboles
    await boot(Object.assign(seed(66, 2), { symbols: true })); await tap('[data-a=quest]'); await wait(200); await tap('.node.next'); await wait(400); await shot('gros');
    await vp(740, 360); await wait(300); await shot('grosLand'); await vp(820, 1180); await wait(300); await shot('grosTablet'); await vp(320, 568); await wait(300); await shot('grosPetit'); await vp(375, 667);
    for (const d of ['mfacile', 'mmoyen', 'mdifficile', 'mexpert']) {
      await pg.evaluate(() => { location.hash = 'libre'; }); await wait(200); await pg.evaluate(d => document.querySelector(`[data-d=${d}]`).click(), d); await wait(300);
      const c = await at(); console.log('libre', c.diff, c.t.length, 'flacons, soluble', !!M.solve(c));
    }
  } else if (J === 3) {
    await boot(seed(29, 2)); await tap('[data-a=quest]'); await wait(200); await tap('.node.next'); await wait(300);
    await shot('lvl30'); await play(); await wait(1200); await shot('win30');
  } else if (J === 5) {
    // déblocage : le niveau 3 du chapitre 2 ouvre le mode Moyen, une seule fois
    const locked = () => pg.$$eval('.diff:disabled', a => a.length);
    await boot(seed(7, 2)); await pg.evaluate(() => { location.hash = 'libre'; }); await wait(200); await shot('verrous');
    console.log('modes fermés (7 attendus)', await locked());
    await pg.evaluate(() => { location.hash = 'quete'; }); await wait(200); await tap('.node.next'); await wait(200); await play();
    await pg.reload(); await wait(2700); await shot('fete'); // la fête survit à une fermeture du jeu
    await vp(740, 360); await wait(700); await shot('feteLand'); await vp(320, 568); await wait(700); await shot('fetePetit'); await vp(375, 667);
    console.log('fête', !!(await pg.$('#modal.party')), (await st()).party);
    await tap('[data-do=try]'); await wait(300);
    console.log('essai du mode', (await st()).current.diff, 'fête close', (await st()).party === null);
    await pg.evaluate(() => { location.hash = 'libre'; }); await wait(200);
    console.log('modes fermés (6 attendus)', await locked(), 'pas de seconde fête', !(await pg.$('#modal.party')));
  } else {
    await boot(Object.assign(seed(5, 1), { wins: { difficile: 1 } })); await shot('home'); await tap('[data-a=quest]'); await wait(200); await shot('gate');
    await tap('.books .shut'); await wait(900); await shot('histoire2'); console.log('histoire 2 fermée', await pg.$eval('#toast', e => e.textContent), (await pg.$$('.teaser')).length === 1);
    await pg.evaluate(() => { location.hash = 'libre'; }); await wait(300); await shot('free');
    await tap('[data-a=mys]'); await tap('[data-d=difficile]'); await wait(400); await shot('freeM');
    const g0 = (await st()).current, m = L.solve(g0.t)[0];
    await mv(m[0], m[1]); await wait(1300); await tap('[data-a=undo]'); await wait(200);
    const g1 = (await st()).current;
    console.log('annuler ok', JSON.stringify(g0.t) === JSON.stringify(g1.t), g1.moves);
    await tap('[data-a=hint]'); await wait(400); await shot('hint');
    await tap('[data-a=extra]'); await wait(300); await shot('extra');
    const g2 = (await st()).current;
    console.log('indices restants', g2.hints, 'aide', g2.helped, 'flacons', g2.t.length);
    await tap('[data-a=again]'); await wait(200);
    console.log('recommencer', (await st()).current.t.length, (await pg.$$('.board button')).length);
    await vp(740, 360); await wait(300); await shot('land');
    await vp(820, 1180); await wait(300); await shot('tablet');
    await vp(320, 568); await wait(300); await shot('small');
    await pg.evaluate(() => { location.hash = 'accueil'; }); await wait(300);
    await tap('[data-a=set]'); await wait(400); await shot('settings');
    await pg.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); await wait(500);
    const music = () => pg.waitForFunction(() => Sound.state().playing && Sound.state().time > 0.3, { timeout: 6000 }).then(() => true, () => false);
    console.log('musique', await music());
    console.log('morceaux lisibles', await pg.evaluate(() => Promise.all(Sound.TRACKS.map(src => new Promise(r => { const a = new Audio(src); a.onloadedmetadata = () => r('ok'); a.onerror = () => r('ILLISIBLE ' + src); })))));
    await tap('[data-do=music]'); await wait(100);
    console.log('musique coupée', await pg.evaluate(() => !Sound.state().playing), (await st()).music === false);
    await tap('[data-do=music]'); await music();
    // garde un morceau comme le fait le premier passage en ligne (la page est maintenant contrôlée par sw.js)
    await pg.evaluate(() => fetch('musics/Glass_Tides.mp3').then(r => r.blob())); await wait(300);
    srv.close(); srv.closeAllConnections();
    await pg.reload(); await wait(500);
    console.log('hors ligne, reprise', !!(await pg.$('[data-a=resume]')));
    await tap('[data-a=resume]'); await wait(300);
    console.log('plateau hors ligne', (await pg.$$('.board button')).length);
    const heard = await music(); errs = errs.filter(x => !/ERR_/.test(x)); // morceaux absents hors ligne : normal
    console.log('musique hors ligne', heard);
  }
  console.log(J, 'erreurs', errs);
  await b.close(); process.exit();
}
main().catch(async e => { console.log(J, 'ECHEC', e.message); if (b) await b.close(); process.exit(1); });
