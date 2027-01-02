/* Les pièces de construction. Une pièce = des formes rangées par matière :
   main (couleur choisie), deco (couleurs fixes), verre, lueur, et anim (la partie qui bouge, avec son mouvement).
   Origine : centre du dessous de la pièce. w, d, h : place occupée, en cases. */
(function () {
  'use strict';
  const T = THREE, { G, M } = Gl, P = {}, LIST = [];
  const COLORS = ['#fff3dc', '#8fa3ad', '#2c4254', '#e2503f', '#f4774e', '#f7c443', '#62b866', '#2a9d94', '#4aa3e0', '#a679dd', '#ef8fb0', '#8a5a3c'];
  const studs = (w, d, y) => { const a = []; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) a.push(G.at(G.cyl(0.27, 0.27, 0.15, 14), i - w / 2 + 0.5, y + 0.07, j - d / 2 + 0.5)); return a; };
  const t = (g, c) => G.tint(g, c), at = G.at;
  function add(id, name, w, d, h, parts) { if (parts.main) parts.main = G.merge([parts.main]); P[id] = Object.assign({ id, name, w, d, h }, parts); LIST.push(id); }
  const block = (w, d) => G.merge([at(G.brick(w, 1, d), 0, 0, 0), ...studs(w, d, 1)]);
  add('b1', 'Brique', 1, 1, 1, { main: block(1, 1) });
  add('b2', 'Brique double', 2, 1, 1, { main: block(2, 1) });
  add('b4', 'Grande brique', 2, 2, 1, { main: block(2, 2) });
  add('b8', 'Très grande brique', 4, 2, 1, { main: block(4, 2) });
  add('pente', 'Toit', 1, 1, 1, { main: at(G.flat([[-0.48, 0.02], [0.48, 0.02], [0.48, 0.16], [-0.34, 0.98], [-0.48, 0.98]], 0.9, 0.03), 0, 0, 0) });
  add('rond', 'Colonne', 1, 1, 1, { main: G.merge([at(G.cyl(0.46, 0.46, 1, 20), 0, 0.5, 0), ...studs(1, 1, 1)]) });
  add('hublot', 'Hublot', 1, 1, 1, { main: G.merge([at(G.torus(0.36, 0.1, 22), 0, 0.5, 0.46), at(G.torus(0.36, 0.1, 22), 0, 0.5, -0.46), at(G.brick(1, 0.14, 1), 0, 0, 0), at(G.brick(1, 0.14, 1), 0, 0.86, 0), at(G.box(0.14, 0.8, 0.9), -0.42, 0.5, 0), at(G.box(0.14, 0.8, 0.9), 0.42, 0.5, 0), ...studs(1, 1, 1)]), glass: t(at(G.cyl(0.36, 0.36, 0.8, 20), 0, 0.5, 0, Math.PI / 2), '#a8ecff') });
  add('boulon', 'Boulon', 1, 1, 2, { deco: G.merge([t(at(G.brick(0.78, 0.8, 0.6, 0.14), 0, 0.32, 0), '#f4774e'), t(at(G.cyl(0.24, 0.24, 0.06, 20), 0, 0.76, 0.3, Math.PI / 2), '#fff6e3'), t(at(G.cyl(0.11, 0.11, 0.08, 16), 0.02, 0.76, 0.31, Math.PI / 2), '#123'), t(at(G.box(0.2, 0.34, 0.24), -0.2, 0.17, 0), '#26404f'), t(at(G.box(0.2, 0.34, 0.24), 0.2, 0.17, 0), '#26404f'), t(at(G.box(0.12, 0.36, 0.2), -0.45, 0.68, 0), '#c9502f'), t(at(G.box(0.12, 0.36, 0.2), 0.45, 0.68, 0), '#c9502f'), t(at(G.cyl(0.03, 0.03, 0.24, 6), 0, 1.22, 0), '#8fa3ad')]), anim: { move: 'pulse', y: 1.4, mat: 'glow', geo: t(G.ball(0.11, 1), '#ffe27a') } });
  // espace
  add('parabole', 'Antenne parabole', 1, 1, 2, { deco: G.merge([t(at(G.cyl(0.3, 0.42, 0.3), 0, 0.15, 0), '#8fa3ad'), t(at(G.cyl(0.08, 0.08, 0.8), 0, 0.6, 0), '#8fa3ad')]), anim: { move: 'sway', y: 1.15, mat: 'plastic', geo: G.merge([t(at(new T.SphereGeometry(0.62, 18, 8, 0, 6.3, 0, 1), 0, -0.5, 0, 0, 0, 0), '#fff3dc').rotateX(-0.7 + Math.PI), t(at(G.cyl(0.03, 0.03, 0.5, 6), 0, 0.2, 0).rotateX(0.8), '#e2503f'), t(at(G.ball(0.08, 1), 0, 0.46, 0).rotateX(0.8), '#e2503f')]) } });
  add('dome', 'Dôme de verre', 2, 2, 1, { main: at(G.torus(0.9, 0.09, 30), 0, 0.09, 0, Math.PI / 2), glass: t(at(new T.SphereGeometry(0.92, 24, 10, 0, 6.3, 0, 1.58), 0, 0.06, 0), '#a8ecff') });
  add('reacteur', 'Réacteur', 1, 1, 2, { main: at(G.cyl(0.3, 0.42, 1, 18), 0, 1.5, 0), deco: G.merge([t(at(G.cyl(0.26, 0.46, 0.5, 18), 0, 0.8, 0), '#5b6d78'), t(at(G.torus(0.43, 0.05), 0, 1.1, 0, Math.PI / 2), '#f7c443')]), anim: { move: 'flame', y: 0.6, mat: 'glow', geo: G.merge([t(at(G.cone(0.34, 0.9, 12), 0, -0.3, 0, Math.PI), '#ff9a3d'), t(at(G.cone(0.2, 0.55, 10), 0, -0.1, 0.16, Math.PI), '#ffe27a')]) } });
  // plantes
  add('arbre', 'Arbre', 1, 1, 2, { deco: G.merge([t(at(G.cyl(0.12, 0.18, 0.9, 8), 0, 0.45, 0), '#8a5a3c')]), anim: { move: 'wind', y: 0.7, mat: 'matte', geo: G.merge([t(at(G.ball(0.55, 1), 0, 0.45, 0), '#4f9e57'), t(at(G.ball(0.38, 1), 0.28, 0.2, 0.15), '#62b866'), t(at(G.ball(0.34, 1), -0.28, 0.28, -0.1), '#7acb6d')]) } });
  add('fleurs', 'Jardinière', 2, 1, 1, { main: G.brick(1.96, 0.42, 0.9), deco: G.merge([t(at(G.box(1.8, 0.06, 0.76), 0, 0.42, 0), '#5a3a28'), ...[-0.68, -0.22, 0.24, 0.7].flatMap((x, i) => [t(at(G.cyl(0.03, 0.03, 0.34, 5), x, 0.6, i % 2 ? 0.14 : -0.14), '#4f9e57'), t(at(G.ball(0.17, 1), x, 0.82, i % 2 ? 0.14 : -0.14, 0, 0, 0, [1, 0.6, 1]), ['#ef8fb0', '#f7c443', '#fff3dc', '#e2503f'][i]), t(at(G.ball(0.08, 1), x, 0.92, i % 2 ? 0.14 : -0.14), '#f4774e')])]) });
  const petals = (n, r, c) => Array.from({ length: n }, (_, i) => t(at(G.ball(0.2, 1), Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r, 0, 0, 0, i / n * 6.283, [1.2, 0.55, 0.35]), c));
  add('tournesol', 'Tournesol géant', 1, 1, 3, { deco: G.merge([t(at(G.cyl(0.07, 0.1, 2.2, 8), 0, 1.1, 0), '#4f9e57'), t(at(G.ball(0.3, 1), 0.28, 0.8, 0, 0, 0, 0.5, [1, 0.25, 0.5]), '#62b866'), t(at(G.ball(0.3, 1), -0.28, 1.2, 0, 0, 0, -0.5, [1, 0.25, 0.5]), '#62b866')]), anim: { move: 'sway', y: 2.3, mat: 'plastic', geo: G.merge([...petals(12, 0.46, '#f7c443'), t(at(G.cyl(0.34, 0.34, 0.14, 18), 0, 0, 0.04, Math.PI / 2), '#8a5a3c')]) } });
  // corps
  add('coeur', 'Cœur battant', 1, 1, 1, { main: G.brick(0.96, 0.2, 0.96), anim: { move: 'beat', y: 0.64, mat: 'plastic', geo: t(G.heart(0.36), '#e2503f') } });
  add('bulles', 'Tube à bulles', 1, 1, 2, { main: G.merge([at(G.cyl(0.44, 0.48, 0.22, 20), 0, 0.11, 0), at(G.cyl(0.48, 0.44, 0.2, 20), 0, 1.9, 0), ...studs(1, 1, 2)]), glass: t(at(G.cyl(0.38, 0.38, 1.6, 20), 0, 1, 0), '#c9a7ff'), anim: { move: 'rise', y: 0.3, mat: 'glow', geo: G.merge([[0.1, 0, 0.05, 0.1], [-0.13, 0.4, -0.06, 0.08], [0.05, 0.75, -0.12, 0.12]].map(b => t(at(G.ball(b[3], 1), b[0], b[1], b[2]), '#e6d6ff'))) } });
  add('globule', 'Ami globule', 1, 1, 1, { deco: t(at(G.cyl(0.3, 0.4, 0.12), 0, 0.06, 0), '#8fa3ad'), anim: { move: 'bob', y: 0.58, mat: 'plastic', geo: G.merge([t(at(G.torus(0.24, 0.17, 20), 0, 0, 0), '#e2503f'), t(at(G.cyl(0.2, 0.2, 0.16, 16), 0, 0, 0, Math.PI / 2), '#c93b35'), ...[-0.13, 0.13].flatMap(x => [t(at(G.ball(0.09, 1), x, 0.05, 0.14), '#fff'), t(at(G.ball(0.045, 1), x, 0.05, 0.21), '#123')])]) } });
  // enquête
  add('porte', 'Porte secrète', 1, 1, 2, { main: G.merge([at(G.brick(0.16, 2, 0.5), -0.42, 0, 0), at(G.brick(0.16, 2, 0.5), 0.42, 0, 0), at(G.brick(1, 0.2, 0.5), 0, 1.8, 0)]), anim: { move: 'door', x: -0.34, y: 0, mat: 'plastic', geo: G.merge([t(at(G.brick(0.68, 1.78, 0.14), 0.34, 0.01, 0), '#8a5a3c'), t(at(G.ball(0.07, 1), 0.58, 0.85, 0.1), '#f7c443'), t(at(G.torus(0.13, 0.03), 0.34, 1.35, 0.08), '#f7c443')]) } });
  add('lampe', 'Réverbère', 1, 1, 3, { deco: G.merge([t(at(G.cyl(0.2, 0.3, 0.2), 0, 0.1, 0), '#2c4254'), t(at(G.cyl(0.06, 0.06, 2.1, 8), 0, 1.1, 0), '#2c4254'), t(at(G.cone(0.36, 0.26, 8), 0, 2.76, 0), '#2c4254'), t(at(G.cyl(0.24, 0.14, 0.08, 8), 0, 2.16, 0), '#2c4254')]), anim: { move: 'pulse', y: 2.42, mat: 'glow', geo: t(G.ball(0.23, 1), '#ffe08a') } });
  add('telescope', 'Télescope', 1, 1, 2, { deco: G.merge([0, 2.1, 4.2].map(a => t(at(G.cyl(0.04, 0.04, 1, 6), 0, 0, 0, 0.35).translate(0, 0.45, -0.18).rotateY(a), '#8a5a3c'))), anim: { move: 'turn', y: 1.05, mat: 'plastic', geo: G.merge([t(G.cyl(0.2, 0.15, 0.9, 16).rotateX(0.95), '#2a9d94'), t(at(G.cyl(0.24, 0.24, 0.14, 16), 0, 0.45, 0).rotateX(0.95), '#f7c443'), t(at(G.cyl(0.09, 0.09, 0.25, 10), 0, -0.55, 0).rotateX(0.95), '#f7c443')]) } });
  // invention
  add('engrenage', 'Engrenage', 1, 1, 1, { deco: t(at(G.box(0.14, 0.5, 0.14), 0, 0.25, -0.1), '#5b6d78'), anim: { move: 'spin', y: 0.52, mat: 'plastic', geo: G.merge([t(G.gear(0.46, 0.2, 9), '#f7c443'), t(at(G.cyl(0.13, 0.13, 0.3, 12), 0, 0, 0, Math.PI / 2), '#8a5a3c')]) } });
  add('helice', 'Hélice', 1, 1, 1, { main: at(G.cyl(0.24, 0.42, 0.5, 16), 0, 0.25, 0), anim: { move: 'whirl', y: 0.66, mat: 'plastic', geo: G.merge([0, 1, 2].map(i => t(at(G.box(0.9, 0.05, 0.22), 0.5, 0, 0, 0.35).rotateY(i * 2.094), '#e2503f')).concat(t(G.ball(0.15, 1), '#f7c443'))) } });
  add('robot', 'Robot danseur', 1, 1, 2, { anim: { move: 'dance', y: 0, mat: 'plastic', geo: G.merge([t(at(G.brick(0.6, 0.62, 0.44, 0.08), 0, 0.36, 0), '#2a9d94'), t(at(G.brick(0.5, 0.42, 0.42, 0.08), 0, 1.06, 0), '#f7c443'), t(at(G.ball(0.08, 1), -0.12, 1.3, 0.2), '#123'), t(at(G.ball(0.08, 1), 0.12, 1.3, 0.2), '#123'), t(at(G.box(0.14, 0.4, 0.2), -0.17, 0.2, 0), '#2c4254'), t(at(G.box(0.14, 0.4, 0.2), 0.17, 0.2, 0), '#2c4254'), t(at(G.cyl(0.06, 0.06, 0.6, 8), -0.42, 0.95, 0, 0, 0, 0.5), '#8fa3ad'), t(at(G.cyl(0.06, 0.06, 0.6, 8), 0.42, 0.62, 0, 0, 0, 0.5), '#8fa3ad')]) } });

  // missions suivantes
  add('planete', 'Planète à anneaux', 1, 1, 2, { deco: G.merge([t(at(G.cyl(0.26, 0.36, 0.16), 0, 0.08, 0), '#8fa3ad'), t(at(G.cyl(0.04, 0.04, 0.9, 8), 0, 0.5, 0), '#8fa3ad')]), anim: { move: 'turn', y: 1.3, mat: 'plastic', geo: G.merge([t(G.ball(0.4, 3), '#f7c443'), t(at(G.torus(0.42, 0.03, 30), 0, 0.02, 0, Math.PI / 2), '#f4774e'), t(at(G.at(G.torus(0.62, 0.09, 34), 0, 0, 0, Math.PI / 2, 0, 0, [1, 0.25, 1]), 0, 0, 0, 0.35, 0, 0.2), '#fff3dc')]) } });
  add('abeille', 'Abeille', 1, 1, 1, { deco: G.merge([t(at(G.cyl(0.3, 0.4, 0.12), 0, 0.06, 0), '#62b866'), t(at(G.cyl(0.03, 0.03, 0.4, 6), 0, 0.3, 0), '#4f9e57')]), anim: { move: 'bob', y: 0.68, mat: 'plastic', geo: G.merge([t(at(G.ball(0.25, 2), 0, 0, 0, 0, 0, 0, [1, 0.95, 1.4]), '#f7c443'), ...[-0.1, 0.1].map(z => t(at(G.torus(0.235, 0.035, 18), 0, 0, z), '#2c4254')), ...[-1, 1].map(s => t(at(G.ball(0.2, 1), s * 0.24, 0.24, -0.04, 0, 0, s * 0.6, [1, 0.18, 0.7]), '#d8f2f7')), ...[-0.1, 0.1].map(x => t(at(G.ball(0.055, 1), x, 0.06, 0.31), '#123'))]) } });
  add('os', 'Os danseur', 1, 1, 2, { deco: t(at(G.cyl(0.34, 0.42, 0.14), 0, 0.07, 0), '#a679dd'), anim: { move: 'dance', y: 0.2, mat: 'plastic', geo: G.merge([t(at(G.cyl(0.13, 0.13, 1.1, 12), 0, 0.8, 0), '#fff3dc'), ...[[-0.15, 0.2], [0.15, 0.2], [-0.15, 1.42], [0.15, 1.42]].map(q => t(at(G.ball(0.2, 2), q[0], q[1], 0), '#fff3dc')), ...[-0.07, 0.07].map(x => t(at(G.ball(0.04, 1), x, 0.95, 0.12), '#123')), t(at(G.torus(0.06, 0.018, 12, Math.PI), 0, 0.82, 0.12, 0, 0, Math.PI), '#123')]) } });
  add('ampoule', 'Ampoule géante', 1, 1, 2, { deco: G.merge([t(at(G.cyl(0.26, 0.34, 0.3, 18), 0, 0.15, 0), '#2c4254'), ...[0.36, 0.48, 0.6].map(y => t(at(G.torus(0.22, 0.05, 20), 0, y, 0, Math.PI / 2), '#8fa3ad')), t(at(G.cyl(0.21, 0.21, 0.4, 16), 0, 0.48, 0), '#8fa3ad')]), glass: t(at(G.ball(0.46, 3), 0, 1.15, 0, 0, 0, 0, [1, 1.12, 1]), '#fff0b8'), anim: { move: 'pulse', y: 1.12, mat: 'glow', geo: G.merge([t(G.ball(0.13, 1), '#ffd166'), ...[-1, 1].map(s => t(at(G.cyl(0.02, 0.02, 0.5, 5), s * 0.07, -0.28, 0, 0, 0, s * 0.15), '#f4774e'))]) } });

  // briques de base, gagnées en répondant aux questions. Les autres pièces se gagnent dans les missions ; Boulon est unique.
  const BASE = ['b1', 'b2', 'b4', 'b8', 'pente', 'rond'], START = [['boulon', 6, 0, 8, 0, 4], ['b4', 7, 0, 5, 0, 7], ['b2', 7, 1, 5, 0, 0], ['rond', 5, 0, 5, 0, 5]];

  /* Mouvements : o est un Object3D remis à zéro, k un décalage propre à chaque pièce */
  const MOVE = {
    spin: (o, t) => { o.rotation.z = t * 1.2; }, whirl: (o, t) => { o.rotation.y = t * 7; }, turn: (o, t, k) => { o.rotation.y = Math.sin(t * 0.3 + k) * 1.4; },
    sway: (o, t, k) => { o.rotation.y = Math.sin(t * 0.5 + k) * 0.7; }, wind: (o, t, k) => { o.rotation.z = Math.sin(t * 1.1 + k) * 0.05; },
    beat: (o, t) => { const p = t % 1, b = Math.exp(-p * 9) + 0.6 * Math.exp(-Math.abs(p - 0.24) * 14); o.scale.setScalar(1 + 0.16 * b); },
    bob: (o, t, k) => { o.position.y += Math.sin(t * 2 + k) * 0.07; o.rotation.y = Math.sin(t * 0.8 + k) * 0.5; }, pulse: (o, t, k) => { o.scale.setScalar(1 + Math.sin(t * 2.4 + k) * 0.12); },
    rise: (o, t, k) => { o.position.y += ((t * 0.35 + k) % 1) * 0.45; }, flame: (o, t, k) => { o.scale.set(1, 0.85 + Math.sin(t * 23 + k) * 0.13 + Math.sin(t * 37) * 0.08, 1); },
    door: (o, t, k) => { o.rotation.y = -Math.max(0, Math.sin(t * 0.5 + k)) * 1.3; }, dance: (o, t, k) => { o.rotation.y = Math.sin(t * 3 + k) * 0.5; o.rotation.z = Math.sin(t * 6 + k) * 0.08; o.position.y += Math.abs(Math.sin(t * 6 + k)) * 0.1; },
  };

  /* Affiche une liste de pièces [id, x, y, z, quart de tour, couleur]. Une seule forme dessinée en plusieurs exemplaires : très léger. */
  const SIZE = 14, tmp = new T.Object3D(), sub = new T.Object3D(), col = new T.Color(); tmp.add(sub);
  const foot = (p, r) => r % 2 ? [P[p].d, P[p].w] : [P[p].w, P[p].d];
  function build(shadow) {
    const group = new T.Group(); let meshes = [], movers = [], fresh = null;
    const place = b => { const [w, d] = foot(b[0], b[4]); tmp.position.set(b[1] + w / 2 - SIZE / 2, b[2], b[3] + d / 2 - SIZE / 2); tmp.rotation.set(0, b[4] * Math.PI / 2, 0); tmp.scale.setScalar(1); };
    function inst(geo, mat, list) { const m = new T.InstancedMesh(geo, M[mat], list.length); m.frustumCulled = false; if (shadow && mat !== 'glow' && mat !== 'glass') m.castShadow = m.receiveShadow = true; group.add(m); meshes.push(m); return m; }
    function set(list, pop) {
      meshes.forEach(m => { group.remove(m); m.dispose(); }); meshes = []; movers = []; fresh = null;
      const by = {}; list.forEach(b => { if (P[b[0]]) (by[b[0]] = by[b[0]] || []).push(b); });
      Object.keys(by).forEach(id => {
        const p = P[id], l = by[id]; sub.position.set(0, 0, 0); sub.rotation.set(0, 0, 0); sub.scale.setScalar(1);
        [['main', 'plastic'], ['deco', 'plastic'], ['glass', 'glass']].forEach(([k, mat]) => { if (!p[k]) return; const m = inst(p[k], mat, l); l.forEach((b, i) => { place(b); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); if (k === 'main') m.setColorAt(i, col.set(COLORS[b[5]] || COLORS[0])); }); });
        if (p.anim) movers.push({ m: inst(p.anim.geo, p.anim.mat, l), l, a: p.anim });
      });
      if (pop) fresh = { b: pop, t: 0 }; update(0, performance.now() / 1000);
    }
    function update(dt, time) {
      movers.forEach(({ m, l, a }) => { l.forEach((b, i) => { place(b); sub.position.set(a.x || 0, a.y, 0); sub.rotation.set(0, 0, 0); sub.scale.setScalar(1); MOVE[a.move](sub, time, b[1] * 1.7 + b[3] * 2.3); tmp.updateMatrixWorld(true); m.setMatrixAt(i, sub.matrixWorld); }); m.instanceMatrix.needsUpdate = true; });
      if (fresh) { fresh.t += dt; group.userData.drop = Math.max(0, 1 - fresh.t / 0.18); if (fresh.t > 0.2) fresh = null; }
    }
    return { group, set, update };
  }
  /* Dalle de départ : un gros rocher flottant avec des tenons */
  function island(shadow) {
    const g = new T.Group(), rock = G.ball(8.6, 3), p = rock.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 0.9 + z) * Math.cos(z * 0.8 - y) * 0.55; p.setXYZ(i, (x + n) * 1.02, y > 0 ? -0.6 : (y + n * 1.2) * 0.62 - 0.6, (z + n) * 1.02); } rock.computeVertexNormals();
    const a = new T.Mesh(G.tint(rock, '#5f5560'), M.matte); g.add(a); const pl = new T.Mesh(G.tint(at(G.brick(SIZE, 0.6, SIZE, 0.1), 0, -0.6, 0), '#45606e'), M.plastic); pl.receiveShadow = !!shadow; g.add(pl);
    const s = new T.InstancedMesh(G.tint(G.cyl(0.27, 0.27, 0.14, 10), '#527080'), M.plastic, SIZE * SIZE); let n = 0; for (let i = 0; i < SIZE; i++) for (let j = 0; j < SIZE; j++) { tmp.position.set(i - SIZE / 2 + 0.5, 0.06, j - SIZE / 2 + 0.5); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); s.setMatrixAt(n++, tmp.matrix); } s.receiveShadow = !!shadow; g.add(s); return g;
  }
  /* Vignettes des pièces, photographiées une fois par couleur */
  const shots = {};
  function thumb(id, c) {
    const p = P[id], key = id + (p.main ? c : ''); if (shots[key]) return shots[key]; if (!Gl.ok) return '';
    const sc = new T.Scene(), b = build(false), cam = new T.PerspectiveCamera(24, 1, 0.1, 50), s = Math.max(p.w, p.d, p.h * 1.05); Gl.lights(sc); b.set([[id, 0, 0, 0, 0, c]]); b.group.position.set(SIZE / 2 - p.w / 2, -p.h / 2, SIZE / 2 - p.d / 2); sc.add(b.group); cam.position.set(1.4, 1.5, 2.9).setLength(s * 2.5 + 1.7); cam.lookAt(0, 0, 0);
    const rt = new T.WebGLRenderTarget(150, 150, { samples: 4 }), px = new Uint8Array(150 * 150 * 4), cv = document.createElement('canvas'); cv.width = cv.height = 150;
    const old = new T.Color(); Gl.r.getClearColor(old); const al = Gl.r.getClearAlpha(); Gl.r.setClearColor(0, 0); Gl.r.setRenderTarget(rt); Gl.r.clear(); Gl.r.render(sc, cam); Gl.r.readRenderTargetPixels(rt, 0, 0, 150, 150, px); Gl.r.setRenderTarget(null); Gl.r.setClearColor(old, al); rt.dispose(); b.set([]);
    const x = cv.getContext('2d'), im = x.createImageData(150, 150); for (let y = 0; y < 150; y++) im.data.set(px.subarray((149 - y) * 600, (150 - y) * 600), y * 600);
    for (let i = 0; i < im.data.length; i += 4) { const q = im.data[i + 3]; for (let j = 0; j < 3; j++) { let v = im.data[i + j] / 255; if (q && q < 255) v = Math.min(1, v * 255 / q); im.data[i + j] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); } }
    x.putImageData(im, 0, 0); return shots[key] = cv.toDataURL();
  }
  window.Pieces = { P, LIST, COLORS, BASE, START, SIZE, build, island, foot, thumb };
})();
