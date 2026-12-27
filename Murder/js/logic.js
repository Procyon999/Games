/* Règles du jeu, solveur et générateur d'énigmes. Aucun texte, aucun affichage : ce fichier tourne aussi dans Node.

   Énigme : { n, place, rooms: [clé de pièce], map: [pièce de chaque case], objs: [[type, x, y, l, h]],
              tags: [signes de chaque personne], clues: [indices de chaque personne], sol: [case de chaque personne] }
   La victime est toujours la dernière personne. Une case = y * n + x.

   Indices : ['room', pièce] ['nroom', pièce] ['on', objet] ['near', objet] ['has', objet] ['row', y] ['col', x] ['corner'] ['free']
             ['same', qui] ['nsame', qui] ['up'|'down'|'left'|'right', qui] ['dy'|'dx', qui, écart] ['diag', qui]
             ['alone'] ['count', autres personnes] ['tag', signe] */
(function (root) {
  'use strict';
  const D = typeof module !== 'undefined' ? require('./data.js') : root.Data;

  function rng(seed) {
    let a = seed >>> 0;
    const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.int = n => Math.floor(f() * n);
    f.pick = a => a[f.int(a.length)];
    f.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = f.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return f;
  }

  /* ---------- Lecture d'une énigme ---------- */
  function board(z) {
    if (z._b) return z._b;
    const n = z.n, N = n * n, obj = new Array(N).fill(-1);
    z.objs.forEach((o, i) => { for (let y = 0; y < o[4]; y++) for (let x = 0; x < o[3]; x++) obj[(o[2] + y) * n + o[1] + x] = i; });
    const type = obj.map(i => i < 0 ? null : z.objs[i][0]);
    const open = type.map(t => !t || !!D.OBJ[t].sit);
    const nb = [], corner = [];
    for (let c = 0; c < N; c++) {
      const x = c % n, y = (c / n) | 0, same = (X, Y) => X >= 0 && Y >= 0 && X < n && Y < n && z.map[Y * n + X] === z.map[c];
      const l = same(x - 1, y), r = same(x + 1, y), u = same(x, y - 1), d = same(x, y + 1);
      nb.push([l && c - 1, r && c + 1, u && c - n, d && c + n].filter(v => v !== false));
      corner.push((!l || !r) && (!u || !d));
    }
    const has = z.rooms.map((_, r) => new Set(type.filter((t, c) => t && z.map[c] === r)));
    const b = { n, N, map: z.map, obj, type, open, nb, corner, has };
    Object.defineProperty(z, '_b', { value: b, enumerable: false });
    return b;
  }
  // l'indice ne parle que d'une case : vrai ou faux pour elle seule
  const UNARY = {
    room: (b, a, c) => b.map[c] === a[1],
    nroom: (b, a, c) => b.map[c] !== a[1],
    on: (b, a, c) => b.type[c] === a[1],
    near: (b, a, c) => b.nb[c].some(d => b.type[d] === a[1]),
    has: (b, a, c) => b.has[b.map[c]].has(a[1]),
    row: (b, a, c) => ((c / b.n) | 0) === a[1],
    col: (b, a, c) => c % b.n === a[1],
    corner: (b, a, c) => b.corner[c],
    free: (b, a, c) => !b.type[c],
  };
  // l'indice compare la case c avec celle, d, d'une autre personne
  const BINARY = {
    same: (b, a, c, d) => b.map[c] === b.map[d],
    nsame: (b, a, c, d) => b.map[c] !== b.map[d],
    up: (b, a, c, d) => ((c / b.n) | 0) < ((d / b.n) | 0),
    down: (b, a, c, d) => ((c / b.n) | 0) > ((d / b.n) | 0),
    left: (b, a, c, d) => c % b.n < d % b.n,
    right: (b, a, c, d) => c % b.n > d % b.n,
    dy: (b, a, c, d) => ((c / b.n) | 0) - ((d / b.n) | 0) === a[2],
    dx: (b, a, c, d) => c % b.n - d % b.n === a[2],
    diag: (b, a, c, d) => Math.abs(((c / b.n) | 0) - ((d / b.n) | 0)) === 1 && Math.abs(c % b.n - d % b.n) === 1,
  };
  const quota = a => a[0] === 'alone' ? 0 : a[0] === 'count' ? a[1] : -1;

  // indices de chacun, avec la règle de la victime : une seule autre personne dans sa pièce
  function rules(z) {
    const un = [], bin = [], cnt = new Array(z.n).fill(-1), tag = [];
    z.clues.forEach((cl, p) => {
      un[p] = cl.filter(a => UNARY[a[0]]);
      cl.forEach(a => { if (BINARY[a[0]]) bin.push([p, a[1], a]); else if (a[0] === 'tag') tag.push([p, a[1]]); else if (quota(a) >= 0) cnt[p] = quota(a); });
    });
    cnt[z.n - 1] = 1;
    return { un, bin, cnt, tag };
  }

  /* Vrai ou faux pour un placement complet. `pos[p]` = case de p. */
  function holds(z, p, a, pos) {
    const b = board(z);
    if (UNARY[a[0]]) return UNARY[a[0]](b, a, pos[p]);
    if (BINARY[a[0]]) return BINARY[a[0]](b, a, pos[p], pos[a[1]]);
    const mates = pos.map((c, q) => q).filter(q => q !== p && b.map[pos[q]] === b.map[pos[p]]);
    if (a[0] === 'tag') return mates.some(q => z.tags[q].includes(a[1]));
    return mates.length === quota(a);
  }
  // personnes dont l'indice est faux dans ce placement
  function broken(z, pos) {
    const v = z.n - 1, out = [];
    for (let p = 0; p < z.n; p++) if (z.clues[p].some(a => !holds(z, p, a, pos)) || (p === v && !holds(z, v, ['count', 1], pos))) out.push(p);
    return out;
  }
  function culprit(z) { const b = board(z), v = z.n - 1; for (let p = 0; p < v; p++) if (b.map[z.sol[p]] === b.map[z.sol[v]]) return p; }

  /* ---------- Recherche exacte : jusqu'à `max` placements possibles ---------- */
  function search(z, max, budget) {
    const b = board(z), n = z.n, R = rules(z), out = [];
    const base = []; for (let p = 0; p < n; p++) { const l = []; for (let c = 0; c < b.N; c++) if (b.open[c] && R.un[p].every(a => UNARY[a[0]](b, a, c))) l.push(c); base.push(l); }
    const rel = Array.from({ length: n }, () => []); R.bin.forEach(([p, q, a]) => { rel[p].push([q, a, 0]); rel[q].push([p, a, 1]); });
    const pos = new Array(n).fill(-1), occ = new Array(z.rooms.length).fill(0), lim = new Array(z.rooms.length).fill(99);
    let rows = 0, cols = 0, nodes = 0, over = false;
    const fits = (p, c) => {
      if (rows >> ((c / n) | 0) & 1 || cols >> (c % n) & 1) return false;
      const r = b.map[c];
      if (occ[r] >= lim[r] || (R.cnt[p] >= 0 && occ[r] > R.cnt[p])) return false;
      for (const [q, a, flip] of rel[p]) if (pos[q] >= 0 && !(flip ? BINARY[a[0]](b, a, pos[q], c) : BINARY[a[0]](b, a, c, pos[q]))) return false;
      return true;
    };
    (function go(left) {
      if (over || out.length >= max) return;
      if (budget && ++nodes > budget) { over = true; return; }
      if (!left) {
        for (let p = 0; p < n; p++) if (R.cnt[p] >= 0 && occ[b.map[pos[p]]] !== R.cnt[p] + 1) return;
        for (const [p, t] of R.tag) if (!pos.some((c, q) => q !== p && b.map[c] === b.map[pos[p]] && z.tags[q].includes(t))) return;
        out.push(pos.slice()); return;
      }
      let best = -1, list = null;
      for (let p = 0; p < n; p++) if (pos[p] < 0) {
        const l = base[p].filter(c => fits(p, c));
        if (!l.length) return;
        if (!list || l.length < list.length) { best = p; list = l; if (l.length === 1) break; }
      }
      for (const c of list) {
        const r = b.map[c], y = (c / n) | 0, x = c % n, old = lim[r];
        pos[best] = c; occ[r]++; rows |= 1 << y; cols |= 1 << x; if (R.cnt[best] >= 0) lim[r] = Math.min(old, R.cnt[best] + 1);
        go(left - 1);
        pos[best] = -1; occ[r]--; rows &= ~(1 << y); cols &= ~(1 << x); lim[r] = old;
      }
    })(n);
    out.over = over;
    return out;
  }

  /* ---------- Solveur « humain » ----------
     Avance par déductions, de la plus simple à la plus dure, et note chacune. Sert à mesurer la difficulté et à donner les indices.
     Étape : { p: qui, k: sorte, a: détails, left: cases restantes } */
  const COST = { clue: 1, seen: 1, line: 2, only: 2, rel: 2, cell: 3, room: 3, tag: 3, group: 5, test: 12 };
  const TIER = { clue: 1, seen: 1, line: 2, only: 2, rel: 2, cell: 3, room: 3, tag: 3, group: 4, test: 5 };
  function deduce(z, opt) {
    opt = opt || {};
    const b = board(z), n = z.n, N = b.N, R = rules(z), maxTier = opt.tier || 5, steps = [];
    const cand = opt.cand || Array.from({ length: n }, (_, p) => {
      const l = new Set();
      if (opt.fixed && opt.fixed[p] >= 0) l.add(opt.fixed[p]); else for (let c = 0; c < N; c++) if (b.open[c]) l.add(c);
      return l;
    });
    let bad = false, score = 0, tier = 0, stop = false;
    const row = c => (c / n) | 0, col = c => c % n;
    // ne garde que les cases de p qui passent le test ; vrai si quelque chose a changé
    function keep(p, test, k, a) {
      const gone = []; cand[p].forEach(c => { if (!test(c)) gone.push(c); });
      if (!gone.length) return false;
      const was = cand[p].size;
      gone.forEach(c => cand[p].delete(c));
      if (!cand[p].size) bad = true;
      steps.push({ p, k, a, left: cand[p].size, was });
      if (opt.until && was > 1 && cand[p].size === 1 && opt.until(p)) stop = true;
      return true;
    }
    const spread = (p, f) => { const s = new Set(); cand[p].forEach(c => s.add(f(c))); return s; };
    const people = [...Array(n).keys()];

    const RULES = [
      ['clue', () => people.some(p => R.un[p].length && keep(p, c => R.un[p].every(a => UNARY[a[0]](b, a, c)), 'clue'))],
      ['seen', () => people.some(p => cand[p].size === 1 && (c0 => people.some(q => q !== p && keep(q, c => row(c) !== row(c0) && col(c) !== col(c0), 'seen', [p])))([...cand[p]][0]))],
      ['line', () => people.some(p => [[row, 'row'], [col, 'col']].some(([f, w]) => { const s = spread(p, f); if (s.size !== 1) return false; const v = [...s][0]; return people.some(q => q !== p && keep(q, c => f(c) !== v, 'line', [p, w, v])); }))],
      ['only', () => [[row, 'row'], [col, 'col']].some(([f, w]) => people.some(v => { const who = people.filter(p => { for (const c of cand[p]) if (f(c) === v) return true; return false; }); if (!who.length) { bad = true; return false; } return who.length === 1 && keep(who[0], c => f(c) === v, 'only', [w, v]); }))],
      ['rel', () => R.bin.some(([p, q, a]) => {
        const ok = (c, d) => row(c) !== row(d) && col(c) !== col(d) && BINARY[a[0]](b, a, c, d);
        return keep(p, c => { for (const d of cand[q]) if (ok(c, d)) return true; return false; }, 'rel', [q, 0]) ||
          keep(q, d => { for (const c of cand[p]) if (ok(c, d)) return true; return false; }, 'rel', [p, 1]);
      })],
      ['cell', () => [[row, col, 'row'], [col, row, 'col']].some(([f, g, w]) => people.some(v => {
        const s = new Set(); people.forEach(p => cand[p].forEach(c => { if (f(c) === v) s.add(g(c)); }));
        return s.size === 1 && people.some(p => keep(p, c => g(c) !== [...s][0] || f(c) === v, 'cell', [w, v, [...s][0]]));
      }))],
      ['room', () => people.some(p => {
        const k = R.cnt[p]; if (k < 0) return false;
        const rooms = people.map(q => spread(q, c => b.map[c]));
        const sure = r => people.filter(q => q !== p && rooms[q].size === 1 && rooms[q].has(r)), may = r => people.filter(q => q !== p && rooms[q].has(r));
        if (keep(p, c => sure(b.map[c]).length <= k && may(b.map[c]).length >= k, 'room', [p])) return true;
        if (rooms[p].size !== 1) return false;
        const r = [...rooms[p]][0], s = sure(r), m = may(r);
        if (s.length === k) return m.some(q => !s.includes(q) && keep(q, c => b.map[c] !== r, 'room', [p, r]));
        if (m.length === k) return m.some(q => keep(q, c => b.map[c] === r, 'room', [p, r, 1]));
        return false;
      })],
      ['tag', () => R.tag.some(([p, t]) => {
        const who = people.filter(q => q !== p && z.tags[q].includes(t));
        const may = r => who.filter(q => { for (const c of cand[q]) if (b.map[c] === r) return true; return false; });
        if (keep(p, c => may(b.map[c]).length > 0, 'tag', [p, t])) return true;
        const mine = spread(p, c => b.map[c]); if (mine.size !== 1) return false;
        const r = [...mine][0], m = may(r);
        return m.length === 1 && keep(m[0], c => b.map[c] === r, 'tag', [p, t, r]);
      })],
      ['group', () => [[row, 'row'], [col, 'col']].some(([f, w]) => {
        const mask = people.map(p => { let m = 0; cand[p].forEach(c => { m |= 1 << f(c); }); return m; });
        const bits = m => { let k = 0; while (m) { m &= m - 1; k++; } return k; };
        const free = people.filter(p => bits(mask[p]) > 1);
        const test = g => { const m = g.reduce((s, p) => s | mask[p], 0); return bits(m) === g.length && people.some(q => !g.includes(q) && keep(q, c => !(m >> f(c) & 1), 'group', [g, w, m])); };
        for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) { if (test([free[i], free[j]])) return true; for (let k = j + 1; k < free.length; k++) if (test([free[i], free[j], free[k]])) return true; }
        return false;
      })],
      ['test', () => people.filter(p => cand[p].size > 1).sort((p, q) => cand[p].size - cand[q].size).some(p => [...cand[p]].some(c0 => {
        const copy = cand.map(s => new Set(s)); copy[p] = new Set([c0]);
        return deduce(z, { cand: copy, tier: 4 }).bad && keep(p, c => c !== c0, 'test', [c0]);
      }))],
    ];
    for (;;) {
      if (bad || stop || cand.every(s => s.size === 1)) break;
      const r = RULES.find(([k, f]) => TIER[k] <= maxTier && f());
      if (!r || bad) break;
      score += COST[r[0]]; tier = Math.max(tier, TIER[r[0]]);
    }
    // tout le monde a une case : les derniers indices peuvent encore être faux
    let done = !bad && cand.every(s => s.size === 1);
    if (done) { const pos = cand.map(s => [...s][0]); if (new Set(pos.map(row)).size < n || new Set(pos.map(col)).size < n || broken(z, pos).length) { done = false; bad = true; } }
    return { ok: done, bad, score, tier, steps, cand };
  }

  /* ---------- Générateur ---------- */
  // plan : rectangles découpés puis recollés, pour des pièces en L, en T, en U…
  function layout(n, count, r) {
    for (let tries = 0; tries < 400; tries++) {
      let rects = [[0, 0, n, n]];
      const want = count + 1 + r.int(Math.max(2, n - 3));
      for (let g = 0; g < 60 && rects.length < want; g++) {
        const i = rects.map((q, i) => [q[2] * q[3] * (0.6 + r()), i]).sort((a, b) => b[0] - a[0])[0][1], [x, y, w, h] = rects[i];
        const v = w >= 4 && (w >= h ? r() < 0.75 : r() < 0.3);
        if (v) { const k = 2 + r.int(w - 3); rects.splice(i, 1, [x, y, k, h], [x + k, y, w - k, h]); }
        else if (h >= 2) { const k = 1 + r.int(h - 1); rects.splice(i, 1, [x, y, w, k], [x, y + k, w, h - k]); }
      }
      if (rects.length < count) continue;
      const map = new Array(n * n); rects.forEach(([x, y, w, h], i) => { for (let Y = y; Y < y + h; Y++) for (let X = x; X < x + w; X++) map[Y * n + X] = i; });
      const area = () => { const a = {}; map.forEach(v => { a[v] = (a[v] || 0) + 1; }); return a; };
      while (Object.keys(area()).length > count) {
        const a = area(), pairs = {};
        map.forEach((v, c) => { [c % n < n - 1 ? c + 1 : c, c + n < n * n ? c + n : c].forEach(d => { if (map[d] !== v) { const k = Math.min(v, map[d]) + ',' + Math.max(v, map[d]); pairs[k] = 1; } }); });
        const best = Object.keys(pairs).map(k => { const [p, q] = k.split(',').map(Number); return [a[p] + a[q] + r() * n, p, q]; }).sort((x, y) => x[0] - y[0])[0];
        map.forEach((v, c) => { if (v === best[2]) map[c] = best[1]; });
      }
      const a = area(), ids = Object.keys(a).map(Number), sizes = Object.values(a);
      if (Math.min(...sizes) < 3 || Math.max(...sizes) > n * n * (n < 6 ? 0.5 : 0.34)) continue;
      // deux cases de mur côte à côte en haut de chaque pièce, pour écrire son nom
      const top = (c, v) => map[c] === v && (c < n || map[c - n] !== v);
      if (!ids.every(v => map.some((_, c) => c % n < n - 1 && top(c, v) && top(c + 1, v)))) continue;
      return map.map(v => ids.indexOf(v));
    }
    return null;
  }

  function furnish(n, map, rooms, r) {
    const objs = [], used = new Array(n * n).fill(null);
    rooms.forEach((key, id) => {
      const cells = map.map((v, c) => c).filter(c => map[c] === id), A = cells.length, count = {};
      let filled = 0, blocked = 0;
      const goal = A * (0.5 + r() * 0.15), list = D.ROOMS[key].objs;
      const order = list.slice(0, 2).concat(r.shuffle(list.slice(2)), list);
      for (const t of order) {
        const o = D.OBJ[t], sizes = r.shuffle(o.sizes || [[1, 1]]).sort((p, q) => q[0] * q[1] - p[0] * p[1] + (r() - 0.5) * 3);
        if ((count[t] || 0) >= (o.max || 1) || (filled >= goal && order.indexOf(t) > 1)) continue;
        for (const [w, h] of sizes) {
          const s = w * h;
          if (filled + s > A * 0.72 + 0.5 || (!o.sit && blocked + s > A * 0.38 + 0.4)) continue;
          const spots = cells.filter(c => {
            const x = c % n, y = (c / n) | 0; if (x + w > n || y + h > n) return false;
            for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) { const d = c + Y * n + X; if (map[d] !== id || used[d]) return false; if (o.wall && !Y && d >= n && map[d - n] === id) return false; }
            return true;
          });
          if (!spots.length) continue;
          // les sièges se rapprochent des tables et des comptoirs
          const pull = c => o.sit && s === 1 && [c - 1, c + 1, c + n, c - n].some(d => used[d] && map[d] === id && /table|comptoir|bureau|roulette|piano/.test(used[d])) ? 1 : 0;
          const c = r.shuffle(spots).sort((p, q) => pull(q) - pull(p))[0];
          for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) used[c + Y * n + X] = t;
          objs.push([t, c % n, (c / n) | 0, w, h]); count[t] = (count[t] || 0) + 1; filled += s; if (!o.sit) blocked += s;
          break;
        }
      }
    });
    return objs;
  }

  // une personne par ligne et par colonne, avec au moins une pièce de deux personnes exactement
  function placing(z, r) {
    const b = board(z), n = z.n;
    for (let t = 0; t < 40; t++) {
      const cols = [];
      const go = y => { if (y === n) return true; for (const x of r.shuffle([...Array(n).keys()])) if (!cols.includes(x) && b.open[y * n + x]) { cols.push(x); if (go(y + 1)) return true; cols.pop(); } return false; };
      if (!go(0)) return null;
      const cells = cols.map((x, y) => y * n + x), by = {}; cells.forEach(c => (by[b.map[c]] = by[b.map[c]] || []).push(c));
      const two = Object.values(by).filter(l => l.length === 2);
      if (two.length) { const [k, v] = r.shuffle(r.pick(two)); return { cells, killer: k, victim: v }; }
    }
    return null;
  }

  // tout ce qui est vrai pour p
  function truths(z, p) {
    const b = board(z), n = z.n, v = n - 1, c = z.sol[p], x = c % n, y = (c / n) | 0, out = [], r0 = b.map[c];
    out.push(['room', r0], ['row', y], ['col', x]);
    z.rooms.forEach((_, r) => { if (r !== r0) out.push(['nroom', r]); });
    if (b.type[c]) out.push(['on', b.type[c]]); else out.push(['free']);
    new Set(b.nb[c].map(d => b.type[d]).filter(t => t && !D.OBJ[t].sit)).forEach(t => out.push(['near', t]));
    b.has[r0].forEach(t => { if (b.has.filter(s => s.has(t)).length > 1) out.push(['has', t]); });
    if (b.corner[c]) out.push(['corner']);
    const mates = [];
    for (let q = 0; q < n; q++) if (q !== p) {
      const d = z.sol[q], X = d % n, Y = (d / n) | 0;
      if (b.map[d] === r0) { mates.push(q); if (q !== v) out.push(['same', q]); } else out.push(['nsame', q]);
      out.push([y < Y ? 'up' : 'down', q], [x < X ? 'left' : 'right', q]);
      if (Math.abs(y - Y) <= 3) out.push(['dy', q, y - Y]);
      if (Math.abs(x - X) <= 3) out.push(['dx', q, x - X]);
      if (Math.abs(x - X) === 1 && Math.abs(y - Y) === 1) out.push(['diag', q]);
    }
    // « nous étions deux » désignerait presque le coupable : on ne le dit jamais
    if (mates.length !== 1) out.push(mates.length ? ['count', mates.length] : ['alone']);
    ['m', 'f', 'moustache', 'barbe', 'lunettes', 'chapeau'].forEach(t => { if (mates.some(q => z.tags[q].includes(t))) out.push(['tag', t]); });
    return out;
  }

  /* Réglages par palier. n : taille, k : pièces, w : fréquence de chaque sorte d'indice, tier : déduction la plus dure permise,
     score : fourchette de difficulté. Le palier 0 sert aux toutes premières affaires. */
  const W1 = { room: 6, on: 6, near: 6, row: 1, col: 1, corner: 2, free: 2, same: 2, alone: 2 };
  const W2 = { room: 3, on: 5, near: 6, row: 1, col: 1, corner: 4, free: 3, same: 4, alone: 3, up: 1.5, down: 1.5, left: 1.5, right: 1.5, nroom: 1 };
  const W3 = { room: 1, on: 4, near: 5, row: 0.5, col: 0.5, corner: 4, free: 3, same: 3, nsame: 0.5, alone: 3, up: 1, down: 1, left: 1, right: 1, dy: 1.2, dx: 1.2, has: 3, count: 3, tag: 2, diag: 6 };
  const W4 = { on: 3, near: 4, corner: 4, free: 3, same: 2, nsame: 0.5, alone: 3, up: 0.7, down: 0.7, left: 0.7, right: 0.7, dy: 1.3, dx: 1.3, has: 4, count: 4, tag: 3, diag: 6, room: 0.3 };
  const LEVELS = [
    { n: 4, k: 3, w: W1, tier: 2, score: [3, 30] },
    { n: 5, k: 4, w: W1, tier: 2, score: [8, 40] },
    { n: 6, k: 5, w: W2, tier: 3, score: [18, 70] },
    { n: 7, k: 6, w: W3, tier: 4, score: [30, 120] },
    { n: 8, k: 7, w: W4, tier: 4, score: [45, 200] },
    { n: 9, k: 8, w: W4, tier: 5, score: [70, 400] },
  ];
  const CLASH = { room: ['nroom', 'has', 'same'], nroom: ['room'], has: ['room', 'near', 'on'], near: ['has'], on: ['free', 'has'], free: ['on'], alone: ['same', 'count', 'tag', 'nsame'], count: ['alone', 'tag'], tag: ['alone', 'count', 'same'], same: ['room', 'alone', 'tag', 'nsame', 'diag'], nsame: ['same', 'alone'], row: ['up', 'down', 'dy', 'diag'], col: ['left', 'right', 'dx', 'diag'], up: ['row', 'dy', 'diag'], down: ['row', 'dy', 'diag'], left: ['col', 'dx', 'diag'], right: ['col', 'dx', 'diag'], dy: ['row', 'up', 'down', 'diag'], dx: ['col', 'left', 'right', 'diag'], diag: ['same', 'up', 'down', 'left', 'right', 'dx', 'dy', 'row', 'col'] };
  const MIRROR = { same: 'same', nsame: 'nsame', diag: 'diag', up: 'down', down: 'up', left: 'right', right: 'left', dy: 'dy', dx: 'dx' };

  /* Une tentative. `who` : { place, tags, killer (rang imposé du coupable, facultatif) }. Rend null si elle échoue. */
  function attempt(who, lv, seed) {
    const r = rng(seed), n = lv.n, v = n - 1;
    const map = layout(n, lv.k, r); if (!map) return null;
    const rooms = r.shuffle(D.PLACES[who.place].rooms).slice(0, lv.k);
    const z = { n, place: who.place, rooms, map, objs: furnish(n, map, rooms, r), tags: who.tags, clues: [], sol: [] };
    const pl = placing(z, r); if (!pl) return null;
    const rest = r.shuffle(pl.cells.filter(c => c !== pl.killer && c !== pl.victim)), k = who.killer >= 0 ? who.killer : r.int(v);
    for (let p = 0; p < v; p++) z.sol[p] = p === k ? pl.killer : rest.pop();
    z.sol[v] = pl.victim;
    const all = [], w = a => (lv.w[a[0]] || 0);
    for (let p = 0; p < v; p++) all[p] = truths(z, p).filter(a => w(a) > 0);
    const count = {};
    const fine = (p, a) => !z.clues[p].some(c => c[0] === a[0] || (CLASH[a[0]] || []).includes(c[0])) &&
      !(MIRROR[a[0]] && z.clues[a[1]] && z.clues[a[1]].some(c => c[0] === MIRROR[a[0]] && c[1] === p));
    const draw = list => { let s = 0; const ws = list.map(([p, a]) => { const x = w(a) / (1 + (count[a[0]] || 0)) / (BINARY[a[0]] ? 2 : 1); s += x; return x; }); let t = r() * s; for (let i = 0; i < list.length; i++) { t -= ws[i]; if (t <= 0) return list[i]; } return list[list.length - 1]; };
    const add = ([p, a]) => { z.clues[p].push(a); count[a[0]] = (count[a[0]] || 0) + 1; };
    for (let p = 0; p <= v; p++) z.clues[p] = [];
    for (const p of r.shuffle([...Array(v).keys()])) { const l = all[p].filter(a => fine(p, a)).map(a => [p, a]); if (!l.length) return null; add(draw(l)); }
    // tant qu'un autre placement est possible, ajouter un indice qui l'écarte
    for (let g = 0; ; g++) {
      const s = search(z, 2, 30000); if (s.over || g > 2 * n) return null;
      const other = s.find(q => q.some((c, p) => c !== z.sol[p])); if (!other) break;
      const l = []; for (let p = 0; p < v; p++) if (z.clues[p].length < 2) all[p].forEach(a => { if (fine(p, a) && !holds(z, p, a, other)) l.push([p, a]); });
      if (!l.length) return null;
      add(draw(l));
    }
    // retirer ce qui ne sert à rien
    for (const p of r.shuffle([...Array(v).keys()])) for (let i = z.clues[p].length - 1; i >= 0 && z.clues[p].length > 1; i--) {
      const a = z.clues[p].splice(i, 1)[0], s = search(z, 2, 30000);
      if (s.length !== 1 || s.over) z.clues[p].splice(i, 0, a);
    }
    const h = deduce(z, { tier: lv.tier });
    if (!h.ok || h.score < lv.score[0] || h.score > lv.score[1]) return null;
    z.score = h.score; z.tier = h.tier;
    return z;
  }

  const api = { rng, board, rules, holds, broken, culprit, search, deduce, attempt, LEVELS, UNARY, BINARY };
  if (typeof module !== 'undefined') module.exports = api; else root.Logic = api;
})(this);
