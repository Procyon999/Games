// Fabrique les 80 énigmes de l'histoire et écrit js/puzzles.js : node tools/enigmes.js
// Chaque affaire a sa graine : relancer sans rien changer redonne exactement les mêmes énigmes.
const fs = require('fs'), path = require('path'), os = require('os');
const { Worker, isMainThread, parentPort } = require('worker_threads');
const L = require('../js/logic.js'), D = require('../js/data.js'), S = require('../js/story.js');
const V = L.LEVELS, mix = (lv, n, k) => Object.assign({}, V[lv], { n, k });
// par chapitre : [réglage, score visé au début, score visé à la fin]
const PLAN = [[V[1], 11, 24], [V[2], 20, 36], [mix(3, 6, 5), 30, 52], [V[3], 42, 62], [V[3], 62, 88], [V[4], 60, 84], [V[4], 84, 125], [V[5], 110, 330]];
const setting = num => {
  if (num < 2) return { lv: V[0], goal: 8 + 3 * num, tol: 0.15 };
  const [lv, a, b] = PLAN[(num / 10) | 0]; return { lv, goal: a + (b - a) * (num % 10) / 9, tol: 0.07 };
};

function make({ num, place, who, tags, killer }) {
  let { lv, goal, tol } = setting(num);
  for (let t = 0; ; t++) {
    if (t % 400 === 399) tol *= 1.3;
    const z = L.attempt({ place, tags, killer }, lv, num * 100003 + t + 17);
    if (z && Math.abs(z.score - goal) <= Math.max(1, goal * tol)) return { num, tier: z.tier, p: { n: z.n, place, rooms: z.rooms, map: z.map.map(v => v.toString(36)).join(''), objs: z.objs, who, clues: z.clues, sol: z.sol, score: z.score } };
  }
}

if (!isMainThread) parentPort.on('message', job => parentPort.postMessage(make(job)));
else {
  const norm = s => s.normalize('NFD').replace(/[^A-Za-z]/g, '')[0].toUpperCase();
  const ids = Object.keys(D.CAST).filter(i => !D.RESERVED.includes(i)), seen = {}, jobs = [];
  S.CHAPTERS.forEach((ch, ci) => ch.cases.forEach((c, i) => {
    const num = ci * 10 + i, n = setting(num).lv.n, opt = c[7] || {}, r = L.rng(num * 7919 + 3);
    const who = (opt.k ? [opt.k] : []).concat(opt.w || []), used = new Set([norm(c[2])].concat(who.map(q => norm(D.CAST[q][0]))));
    // les suspects les moins vus d'abord ; deux initiales ne se répètent jamais
    r.shuffle(ids).sort((p, q) => (seen[p] || 0) - (seen[q] || 0)).forEach(q => { const l = norm(D.CAST[q][0]); if (who.length < n - 1 && !used.has(l)) { used.add(l); who.push(q); } });
    const order = r.shuffle(who); order.forEach(q => { seen[q] = (seen[q] || 0) + 1; });
    jobs.push({ num, place: c[1], who: order, tags: order.map(q => D.person(q).tags).concat([D.tagsOf(D.randomLook(L.rng(num + 900), c[3]), c[3])]), killer: opt.k ? order.indexOf(opt.k) : -1 });
  }));
  const out = [], queue = jobs.slice().reverse(); // les plus longues d'abord
  let left = jobs.length;
  for (let i = 0; i < Math.max(1, Math.min(8, os.cpus().length - 2)); i++) {
    const w = new Worker(__filename), next = () => { const j = queue.shift(); if (j) w.postMessage(j); else w.terminate(); };
    w.on('message', m => { out[m.num] = m; next(); if (!--left) finish(); }); next();
  }
  function finish() {
    fs.writeFileSync(path.join(__dirname, '../js/puzzles.js'), "/* Fabriqué par tools/enigmes.js, ne pas modifier à la main. */\n(function (root) {\n  const P = [\n" + out.map(o => '    ' + JSON.stringify(o.p)).join(',\n') + "\n  ];\n  if (typeof module !== 'undefined') module.exports = P; else root.Puzzles = P;\n})(this);\n");
    console.log(out.map(o => `${o.num + 1}:${o.p.n}x${o.p.n}/${o.p.score}/${o.tier}`).join('  ')); console.log('apparitions', JSON.stringify(seen));
  }
}
