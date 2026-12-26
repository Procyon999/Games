const http = require('http'), fs = require('fs'), path = require('path'), pp = require('puppeteer-core');
const D = path.join(__dirname, '..'), L = require(D + '/js/logic.js');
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
  const play = async () => {
    const sol = L.solve((await st()).current.t);
    let k = 0;
    for (const m of sol) {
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
    const o = { stars: {}, seen: {}, sound: true };
    for (let i = 0; i < n; i++) o.stars[Math.floor(i / 5) + '-' + i % 5] = x;
    for (let c = 0; c * 5 < n; c++) o.seen[c] = 1;
    return o;
  };

  if (J < 3) {
    await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    const a = [5, 15, 25][J], z = [15, 25, 35][J];
    await boot(seed(a, 2)); await tap('[data-a=quest]'); await wait(200); await tap('.node.next'); await wait(150);
    const fetes = [];
    for (let i = a; i < z; i++) {
      for (let k = 0; k < 5 && await pg.$('#modal:not([hidden]) [data-do=next]'); k++) {
        if (k === 0 && i % 5 === 0) await shot('st' + i);
        await tap('[data-do=next]'); await wait(120);
      }
      await play();
      if ((await st()).party) fetes.push((await st()).party + '@' + i);
      if (i >= 30) await shot('d' + i);
      if (i % 5 === 0 || i === 34) { await wait(700); await shot('w' + i); }
      if (i < 34) { await tap('[data-do=next]'); await wait(150); }
    }
    const s = (await st()).stars;
    console.log(J, Object.keys(s).length, 'niveaux, etoiles jouees', Object.values(s).slice(a, z).join(''), 'modes ouverts', fetes.join(' '));
    if (J === 2) { await tap('[data-do=next]'); await wait(150); await shot('fin'); await tap('[data-do=next]'); await wait(200); await shot('questEnd'); }
  } else if (J === 3) {
    await boot(seed(29, 2)); await tap('[data-a=quest]'); await wait(200); await tap('.node.next'); await wait(300);
    await shot('lvl30'); await play(); await wait(1200); await shot('win30');
  } else if (J === 5) {
    // déblocage : le niveau 3 du chapitre 2 ouvre le mode Moyen, une seule fois
    const locked = () => pg.$$eval('.diff:disabled', a => a.length);
    await boot(seed(7, 2)); await pg.evaluate(() => { location.hash = 'libre'; }); await wait(200); await shot('verrous');
    console.log('modes fermés (3 attendus)', await locked());
    await pg.evaluate(() => { location.hash = 'quete'; }); await wait(200); await tap('.node.next'); await wait(200); await play();
    await pg.reload(); await wait(2700); await shot('fete'); // la fête survit à une fermeture du jeu
    await vp(740, 360); await wait(700); await shot('feteLand'); await vp(320, 568); await wait(700); await shot('fetePetit'); await vp(375, 667);
    console.log('fête', !!(await pg.$('#modal.party')), (await st()).party);
    await tap('[data-do=try]'); await wait(300);
    console.log('essai du mode', (await st()).current.diff, 'fête close', (await st()).party === null);
    await pg.evaluate(() => { location.hash = 'libre'; }); await wait(200);
    console.log('modes fermés (2 attendus)', await locked(), 'pas de seconde fête', !(await pg.$('#modal.party')));
  } else {
    await boot(Object.assign(seed(5, 1), { wins: { difficile: 1 } })); await shot('home'); await tap('[data-a=quest]'); await wait(200); await shot('gate');
    await pg.evaluate(() => { location.hash = 'libre'; }); await wait(300); await shot('free');
    await tap('[data-a=mys]'); await tap('.diff:nth-child(3)'); await wait(400); await shot('freeM');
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
