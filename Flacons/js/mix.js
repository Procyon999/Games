/* Règles de la seconde histoire : mélanger les couleurs (aucun affichage ici).
   Trois sortes de flacons, notées dans `kinds` :
     null    flacon normal, mêmes règles que dans logic.js
     'b'     ballon rond : 2 doses au plus, le seul endroit où l'on mélange
     nombre  flacon à étiquette : n'accepte que cette couleur, et rien n'en ressort
   Une partie g = { t, kinds, todo, goal } :
     todo[c] = mélanges de couleur c encore à faire (chacun donne 2 doses)
     goal[c] = flacons normaux de couleur c attendus à la fin */
(function (root) {
  'use strict';
  const L = typeof module !== 'undefined' ? require('./logic.js') : root.Logic;
  const CAP = L.CAP, BALL = 2;

  // couleur obtenue : [ingrédient, ingrédient] (numéros de COLORS dans art.js)
  const RECIPES = {
    4: [0, 2], 3: [1, 2], 5: [0, 1],          // orange, vert, violet
    6: [0, 10], 13: [3, 10], 12: [5, 10],     // rose, menthe, lilas : avec du blanc
    14: [11, 10],                             // gris perle
    8: [4, 1], 7: [1, 3], 9: [2, 3]           // marron, turquoise, citron : en deux étapes
  };
  const isFull = f => f.length === CAP && L.isUniform(f);

  // Couleur que donnerait la dose c versée sur la dose d (null = aucune recette utile)
  function blend(g, c, d) {
    for (const k in g.todo) if (g.todo[k] > 0) { const r = RECIPES[k]; if ((r[0] === c && r[1] === d) || (r[1] === c && r[0] === d)) return +k; }
    return null;
  }
  const needed = (g, c) => Object.keys(g.todo).some(k => g.todo[k] > 0 && RECIPES[k].includes(c));

  /* Un flacon normal plein n'est terminé que si sa couleur ne sert plus ailleurs :
     tant qu'il y a plus de flacons pleins que prévu, aucun n'est bouché. */
  function isDone(g, i) {
    const f = g.t[i], k = g.kinds[i];
    if (k === 'b' || !isFull(f)) return false;
    if (k != null) return true;
    let n = 0;
    g.t.forEach((q, j) => { if (g.kinds[j] == null && isFull(q) && q[0] === f[0]) n++; });
    return n <= (g.goal[f[0]] || 0);
  }
  // Ce que ferait le geste i vers j : { n: doses versées, make: couleur créée ou null }, ou null si interdit
  function plan(g, i, j) {
    const a = g.t[i], b = g.t[j], k = g.kinds[j];
    if (i === j || !a.length || typeof g.kinds[i] === 'number' || isDone(g, i)) return null;
    const c = a[a.length - 1];
    if (k === 'b') {
      if (!b.length) return needed(g, c) ? { n: 1, make: null } : null;
      const make = b.length < BALL ? blend(g, c, b[0]) : null;
      return make == null ? null : { n: 1, make };
    }
    if (b.length >= CAP || (k != null && k !== c) || (b.length && b[b.length - 1] !== c)) return null;
    return { n: Math.min(L.topRun(a), CAP - b.length), make: null };
  }
  // Nouvelle position après le geste (l'ancienne n'est pas modifiée)
  function apply(g, i, j, p) {
    const t = g.t.slice(), n = p.n, a = g.t[i];
    let todo = g.todo;
    t[i] = a.slice(0, a.length - n);
    if (p.make == null) t[j] = g.t[j].concat(a.slice(a.length - n));
    else { t[j] = [p.make, p.make]; todo = Object.assign({}, todo, { [p.make]: todo[p.make] - 1 }); }
    return Object.assign({}, g, { t, todo });
  }
  // Gestes utiles depuis une position ; un seul flacon vide est essayé
  function moves(g) {
    const out = [];
    for (let i = 0; i < g.t.length; i++) {
      let empty = false;
      for (let j = 0; j < g.t.length; j++) {
        const p = plan(g, i, j);
        if (!p) continue;
        if (g.kinds[j] == null && !g.t[j].length) {
          if (empty || (g.kinds[i] == null && L.isUniform(g.t[i]))) continue;
          empty = true;
        }
        out.push([i, j, p]);
      }
    }
    return out;
  }
  const isWon = g => g.t.every((f, i) => !f.length || isDone(g, i));
  const keyOf = g => g.t.map((f, i) => (g.kinds[i] == null ? '' : g.kinds[i] + ':') + f.join('.')).sort().join('|');

  function score(g) {
    let s = 0;
    g.t.forEach((f, i) => {
      for (let k = 0; k < f.length; k++) if (!k || f[k] !== f[k - 1]) s += 10;
      if (!f.length && g.kinds[i] == null) s -= 4;
      if (typeof g.kinds[i] === 'number') s -= f.length * 3;
    });
    for (const k in g.todo) s += g.todo[k] * 14;
    return s;
  }
  // Même recherche en faisceau que dans logic.js
  function solve(g, width) {
    width = width || 100;
    if (isWon(g)) return [];
    let level = [{ g, p: null, m: null }];
    const seen = new Set([keyOf(g)]);
    for (let depth = 0; depth < 150 && level.length; depth++) {
      const next = [];
      for (const node of level) for (const [i, j, p] of moves(node.g)) {
        const u = apply(node.g, i, j, p), k = keyOf(u);
        if (seen.has(k)) continue;
        seen.add(k);
        const child = { g: u, p: node, m: [i, j], s: score(u) };
        if (isWon(u)) { const path = []; for (let c = child; c.m; c = c.p) path.push(c.m); return path.reverse(); }
        next.push(child);
      }
      next.sort((a, b) => a.s - b.s);
      level = next.slice(0, width);
    }
    return null;
  }

  /* Énigme d'un niveau lv :
     b = couleurs à trier, o = couleurs à fabriquer (chacune a son flacon à étiquette),
     l = couleurs de b qui ont aussi leur étiquette, e = flacons vides (2 par défaut).
     Les doses des ingrédients sont comptées juste : rien ne manque, rien ne reste. */
  function generate(lv, seed) {
    const o = lv.o || [], labels = (lv.l || []).concat(o), todo = {}, goal = {}, pool = [];
    const add = (c, n) => { for (let i = 0; i < n; i++) pool.push(c); };
    const want = (c, n) => {
      if (!RECIPES[c] || lv.b.includes(c)) return add(c, n);
      todo[c] = (todo[c] || 0) + n / 2; RECIPES[c].forEach(q => want(q, n / 2));
    };
    lv.b.forEach(c => { add(c, CAP); if (!labels.includes(c)) goal[c] = 1; });
    o.forEach(c => want(c, CAP));
    const rand = L.rng(seed);
    for (;;) {
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const t = [], kinds = [];
      for (let i = 0; i < pool.length; i += CAP) { t.push(pool.slice(i, i + CAP)); kinds.push(null); }
      if (t.some(L.isUniform)) continue;
      for (let i = 0; i < (lv.e == null ? 2 : lv.e); i++) { t.push([]); kinds.push(null); }
      labels.forEach(c => { t.push([]); kinds.push(c); });
      if (o.length) { t.push([]); kinds.push('b'); }
      const g = { t, kinds, todo, goal }, sol = solve(g);
      if (sol) return { g, par: sol.length };
    }
  }

  const pick = (list, n) => { const a = list.slice(), out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return out; };
  // Niveau au hasard pour la partie libre. d : { o: couleurs possibles, n: combien en fabriquer, b: combien à trier, e }
  function randomLevel(d) {
    const o = pick(d.o, d.n);
    return { o, b: pick([0, 1, 2, 10, 11, 6, 7].filter(c => !o.includes(c)), d.b), e: d.e };
  }

  const api = { RECIPES, blend, needed, isDone, plan, apply, moves, isWon, solve, generate, randomLevel, keyOf };
  if (typeof module !== 'undefined') module.exports = api; else root.Mix = api;
})(this);
