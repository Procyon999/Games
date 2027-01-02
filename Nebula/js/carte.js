/* La carte : six petites planètes qui tournent autour de la station de la joueuse. */
(function () {
  'use strict';
  if (!Gl.ok) { window.Carte = { view: null, go() {}, land(i, f) { f(); }, close() {}, far() {}, sync() {}, index: 0 }; return; }
  const T = THREE, { G, M } = Gl, t = (g, c) => G.tint(g, c), at = G.at, on = G.onBall, TAU = Math.PI * 2;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.1, 200), ring = new T.Group(); scene.add(ring); const sky = Gl.sky(scene); Gl.lights(scene);
  const R = 7.2, N = Data.WORLDS.length, worlds = [];

  // boule cabossée, colorée selon l'altitude
  function ground(r, rough, low, high, line) {
    const g = new T.IcosahedronGeometry(r, 9), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new T.Color(low), b = new T.Color(high), v = new T.Vector3();
    const n = q => Math.sin(q.x * 2.1 + 1) * Math.cos(q.y * 2.4) + Math.sin(q.z * 2.7 + q.x * 1.3) * 0.7 + Math.sin(q.y * 4.1 + q.z * 3) * 0.3;
    for (let i = 0; i < p.count; i += 3) { let s = 0; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(p, i + j); const h = n(v); s += h / 3; v.setLength(r + Math.max(line, h) * rough); p.setXYZ(i + j, v.x, v.y, v.z); } for (let j = 0; j < 3; j++) (s > line + 0.06 ? b : a).toArray(c, (i + j) * 3); }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.deleteAttribute('uv'); g.computeVertexNormals(); return g;
  }
  const mesh = (list, mat) => new T.Mesh(G.merge(list), M[mat || 'plastic']);
  const spots = (n, f) => Array.from({ length: n }, (_, i) => f(Math.asin(1 - 2 * (i + 0.5) / n) * 180 / Math.PI, i * 137.5, i)).flat().filter(Boolean);

  // lettres en relief, faites de barres : [x, y, longueur, angle]
  const LET = { A: [[-0.17, 0, 1, -0.33], [0.17, 0, 1, 0.33], [0, -0.12, 0.36, Math.PI / 2]], E: [[-0.25, 0, 1, 0], [0.03, 0.42, 0.56, Math.PI / 2], [0, 0, 0.5, Math.PI / 2], [0.03, -0.42, 0.56, Math.PI / 2]], H: [[-0.27, 0, 1, 0], [0.27, 0, 1, 0], [0, 0, 0.5, Math.PI / 2]], L: [[-0.22, 0, 1, 0], [0.05, -0.42, 0.56, Math.PI / 2]], N: [[-0.27, 0, 1, 0], [0.27, 0, 1, 0], [0, 0, 1, 0.5]], T: [[0, 0, 1, 0], [0, 0.42, 0.72, Math.PI / 2]] };
  const lettre = (k, e, r) => G.merge(LET[k].map(([x, y, l, q]) => G.at(G.box(0.17, l, 0.2), x, y, 0, 0, 0, q))).scale(e, e, e).translate(0, r || 0, 0);
  const MAKE = {
    techno(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.06, '#3f86c4', '#8fc9ee', 0.1), M.matte));
      [[30, -38, 0.6, 12, '#f7c443', 1], [-14, 24, 0.62, 13, '#f4774e', -1], [18, 120, 0.7, 14, '#f7c443', -1], [-16, 200, 0.66, 13, '#fff3dc', 1], [-48, -60, 0.5, 10, '#f4774e', 1]].forEach(([a, b, r, n, c, s]) => {
        const k = new T.Group(), w = new T.Mesh(G.merge([t(G.gear(r, 0.16, n), c), t(at(G.cyl(0.14, 0.14, 0.3, 12), 0, 0, 0, Math.PI / 2), '#2c4254'), ...[0, 1, 2].map(i => t(at(G.cyl(0.07, 0.07, 0.18, 10), Math.cos(i * 2.1) * r * 0.5, Math.sin(i * 2.1) * r * 0.5, 0, Math.PI / 2), '#2c4254'))]), M.plastic), A = a * Math.PI / 180, B = b * Math.PI / 180; k.position.set(Math.cos(A) * Math.sin(B), Math.sin(A), Math.cos(A) * Math.cos(B)).multiplyScalar(1.56); k.lookAt(k.position.clone().multiplyScalar(2)); k.add(w); g.add(k); mv.push(t => { w.rotation.z = t * 0.5 * s * 0.62 / r; }); });
      g.add(mesh([on(G.merge([t(at(G.cyl(0.17, 0.2, 0.6), 0, 0.5, 0), '#fff3dc'), t(at(G.cone(0.17, 0.32, 14), 0, 0.96, 0), '#e2503f'), t(at(G.ball(0.09, 1), 0, 0.6, 0.15), '#2c4254'), ...[0, 2.1, 4.2].map(a => t(G.box(0.05, 0.3, 0.22).translate(0, 0.25, 0.24).rotateY(a), '#e2503f'))]), 1.5, 52, 22)]));
      g.add(mesh([t(at(G.cyl(0.04, 0.05, 0.9, 8), -0.3, 1.8, 0), '#2c4254')])); const p = new T.Group(); p.add(mesh([0, 1, 2].map(i => t(at(G.box(0.55, 0.04, 0.16), 0.3, 0, 0, 0.35).rotateY(i * 2.094), '#f4774e')))); p.position.set(-0.3, 2.28, 0); g.add(p); mv.push(t => { p.rotation.y = t * 5; });
      const belt = new T.Group(), b = []; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, q = 2.1 + (i % 3) * 0.12; b.push(t(at(G.brick(0.16, 0.08, 0.13, 0.015), Math.cos(a) * q, Math.sin(i * 7) * 0.03, Math.sin(a) * q, 0, i, 0), ['#fff3dc', '#f7c443', '#f4774e', '#8fa3ad'][i % 4])); } belt.add(mesh(b)); belt.rotation.set(0.35, 0, 0.3); g.add(belt); mv.push(t => { belt.rotation.y = t * 0.12; });
      const m = new T.Group(); m.add(new T.Mesh(at(t(G.ball(0.24, 2), '#e9e2d0'), 2.1, 0.9, 0), M.matte)); g.add(m); mv.push(t => { m.rotation.y = -t * 0.4; });
    },
    bio(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.1, '#3fa9a0', '#6cbf5f', -0.25), M.matte));
      g.add(mesh(spots(46, (a, b, i) => i % 9 === 4 || a > 62 ? null : i % 3 ? [t(on(G.cyl(0.03, 0.04, 0.2, 5), 1.62, a, b), '#8a5a3c'), t(on(G.cone(0.17, 0.42, 7), 1.87, a, b), i % 2 ? '#3f8f4f' : '#56a955')] : [t(on(G.cyl(0.03, 0.04, 0.24, 5), 1.64, a, b), '#8a5a3c'), t(on(G.ball(0.19, 1), 1.86, a, b), '#86cf63')]), 'matte'));
      const f = new T.Group(); f.add(mesh([t(at(G.cyl(0.05, 0.08, 1, 8), 0, 0.45, 0), '#3f8f4f'), ...Array.from({ length: 9 }, (_, i) => t(G.at(G.ball(0.2, 1), 0, 0, 0, 0, 0, 0, [1.25, 0.35, 0.7]).translate(0.31, 0, 0).rotateY(i * TAU / 9).translate(0, 1, 0), '#ef8fb0')), t(at(G.ball(0.21, 2), 0, 1.04, 0, 0, 0, 0, [1, 0.7, 1]), '#f7c443')])); f.position.set(0.6, 1.25, 0.3); g.add(f); mv.push(t => { f.rotation.set(Math.sin(t * 0.9) * 0.08 + 0.2, 0, -0.45); });
      const h = new T.Group(); h.add(mesh([t(G.heart(0.5), '#e2503f'), t(at(G.cyl(0.09, 0.11, 0.34, 10), -0.12, 0.45, 0, 0, 0, 0.25), '#f4774e'), t(at(G.cyl(0.08, 0.1, 0.3, 10), 0.16, 0.43, 0, 0, 0, -0.35), '#5f79d6')])); h.position.set(-0.45, 1.95, 0.2); g.add(h); mv.push(t => { const p = t % 1.1; h.scale.setScalar(1 + 0.13 * (Math.exp(-p * 9) + 0.6 * Math.exp(-Math.abs(p - 0.24) * 14))); h.rotation.y = Math.sin(t * 0.6) * 0.4; });
      const o = new T.Group(); o.add(mesh(Array.from({ length: 11 }, (_, i) => t(at(G.torus(0.12, 0.08, 14), 2.15 + Math.sin(i * 5) * 0.12, Math.sin(i * 3) * 0.3, 0, i, i * 2, 0).rotateY(i * TAU / 11), '#e2503f')))); o.rotation.z = -0.25; g.add(o); mv.push(t => { o.rotation.y = t * 0.25; });
    },
    enquete(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.05, '#a8453b', '#c65b47', 0.1), M.matte)); const win = [];
      g.add(mesh(spots(26, (a, b, i) => { if (i % 7 === 6) return [t(on(G.cyl(0.025, 0.04, 0.5, 6), 1.72, a, b), '#2c4254')]; const h = 0.34 + (i * 37 % 10) * 0.045, w = 0.3; win.push(t(on(G.box(0.08, 0.1, w + 0.02).translate(0.06, h * 0.55, 0), 1.48, a, b, i), '#ffe08a'), t(on(G.box(w + 0.02, 0.1, 0.08).translate(0, h * 0.8, 0.03), 1.48, a, b, i), '#ffe08a')); return [t(on(G.box(w, h, w).translate(0, h / 2, 0), 1.48, a, b, i), ['#fff3dc', '#efc7a0', '#8fa3ad', '#f4774e'][i % 4]), t(on(G.cone(0.28, 0.2, 4).rotateY(Math.PI / 4).translate(0, h + 0.1, 0), 1.48, a, b, i), i % 2 ? '#2c4254' : '#5a2430')]; })));
      spots(26, (a, b, i) => { if (i % 7 === 6) win.push(t(on(G.ball(0.08, 1), 2.0, a, b), '#ffe08a')); return null; }); g.add(mesh(win, 'glow'));
      const l = new T.Group(); l.add(mesh([t(G.torus(0.5, 0.08, 30), '#f7c443'), t(at(G.cyl(0.07, 0.09, 0.8, 10), 0, -0.95, 0), '#8a5a3c')])); l.add(new T.Mesh(t(G.at(G.cyl(0.48, 0.48, 0.05, 26), 0, 0, 0, Math.PI / 2), '#c5efff'), M.glass)); g.add(l); mv.push(t => { const a = t * 0.35; l.position.set(Math.sin(a) * 1.5, 1.75 + Math.sin(t * 0.8) * 0.15, Math.cos(a) * 1.5); l.rotation.set(0, a, -0.6); });
    },
    langue(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.06, '#d9638f', '#ef94b4', 0.05), M.matte)); const K = Object.keys(LET), C = ['#fff3dc', '#4aa3e0', '#f7c443', '#62b866', '#f4774e'];
      g.add(mesh(spots(22, (a, b, i) => a > 60 ? null : [t(on(lettre(K[i % 6], 0.44 + i % 3 * 0.07, 0.16), 1.5, a, b, 0), C[i % 5])])));
      const bulle = (c, e) => mesh([t(at(G.brick(1.1, 0.7, 0.2, 0.09), 0, -0.1, 0), c), t(at(G.cone(0.16, 0.34, 4), -0.26, -0.2, 0, Math.PI, 0, 0.35), c), ...[-0.26, 0, 0.26].map(x => t(at(G.ball(0.075, 1), x, 0.25, 0.11), e))]), p = [[bulle('#fff3dc', '#d9638f'), 0, 0.9], [bulle('#4aa3e0', '#fff3dc'), 2.4, 1.05], [bulle('#f7c443', '#5c2347'), 4.3, 0.7]];
      p.forEach(([m, a, e], i) => { m.scale.setScalar(e); g.add(m); mv.push(t => { const q = a + t * 0.22; m.position.set(Math.sin(q) * 2.05, 0.75 + Math.sin(t * 0.9 + i * 2) * 0.18 + i * 0.35, Math.cos(q) * 2.05); m.rotation.y = q; }); });
      const l = mesh([t(at(G.box(0.62, 0.07, 0.8), -0.32, 0, 0, 0, 0, 0.16), '#fff3dc'), t(at(G.box(0.62, 0.07, 0.8), 0.32, 0, 0, 0, 0, -0.16), '#fff3dc'), t(at(G.box(1.34, 0.05, 0.88), 0, -0.1, 0), '#4aa3e0')]); l.position.y = 1.95; l.rotation.x = 0.35; g.add(l); mv.push(t => { l.position.y = 1.95 + Math.sin(t * 1.1) * 0.07; });
    },
    nombre(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.05, '#7d55bd', '#a67fe0', 0.1), M.matte)); const C = ['#f7c443', '#4aa3e0', '#fff3dc', '#ef8fb0', '#62b866'];
      const F = [() => G.brick(0.38, 0.38, 0.38, 0.04), () => G.cone(0.24, 0.48, 4).translate(0, 0.24, 0), () => G.cyl(0.19, 0.19, 0.42, 18).translate(0, 0.21, 0), () => G.ball(0.23, 2).translate(0, 0.2, 0), () => G.torus(0.19, 0.075, 18).translate(0, 0.26, 0), () => new T.OctahedronGeometry(0.28).translate(0, 0.26, 0), () => G.cone(0.23, 0.48, 20).translate(0, 0.24, 0)];
      g.add(mesh(spots(30, (a, b, i) => a > 62 ? null : [t(on(F[i % 7](), 1.48, a, b, i), C[i % 5])])));
      const d = mesh([t(at(G.brick(0.8, 0.8, 0.8, 0.09), 0, -0.4, 0), '#fff3dc'), ...[[0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, 1, 0]].flatMap(([x, y, z], f) => [[0], [-1, 1], [-1, 0, 1], [-1, 1], [-1, 0, 1]][f].map(u => t(at(G.ball(0.08, 1), x * 0.4 + (x ? 0 : u * 0.2), y * 0.4 + (y ? 0 : u * 0.2), z * 0.4 + (z ? 0 : u * 0.2)), '#40265f')))]); d.position.y = 2.1; g.add(d); mv.push(t => { d.rotation.set(0.5 + Math.sin(t * 0.5) * 0.25, t * 0.6, 0.3); });
      const o = new T.Group(), sg = [[0, 1], [0], [0, 1], [0, 1]]; for (let i = 0; i < 8; i++) { const q = sg[i % 4].map(z => G.at(G.box(0.34, 0.1, 0.1), 0, 0, 0, 0, 0, z * Math.PI / 2 + (i % 4 === 2 ? Math.PI / 4 : 0))); o.add(mesh(q.map(z => t(z.translate(0, Math.sin(i * 2.3) * 0.25, 2.15).rotateY(i * TAU / 8), C[i % 5])))); } o.rotation.z = 0.28; g.add(o); mv.push(t => { o.rotation.y = -t * 0.2; });
    },
    temps(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.08, '#3f86c4', '#e0b25a', -0.15), M.matte)); const tour = (h, c) => [t(at(G.cyl(0.15, 0.17, h, 10), 0, h / 2, 0), c), ...[0, 1, 2, 3].map(i => t(G.box(0.08, 0.1, 0.07).translate(0.13, h + 0.04, 0).rotateY(i * TAU / 4), c))], pose = (l, a, b, k) => l.map(q => on(q, 1.5, a, b, k));
      g.add(mesh([...[[14, 8, 0.62], [-4, 34, 0.42], [22, 38, 0.34]].map(([a, b, e]) => t(on(G.cone(e, e * 1.15, 4).rotateY(Math.PI / 4).translate(0, e * 0.55, 0), 1.5, a, b), '#f2d68c')),
        ...pose([...tour(0.75, '#b9a5a0'), ...tour(0.55, '#a8918c').map(q => q.translate(0.42, 0, 0)), t(G.box(0.42, 0.34, 0.14).translate(0.21, 0.17, 0), '#c4b2ad'), t(G.cone(0.1, 0.2, 4).translate(0, 0.95, 0), '#e2503f')], 20, -62),
        ...pose([t(G.box(0.95, 0.09, 0.62).translate(0, 0.05, 0), '#fff3dc'), ...[-0.38, -0.13, 0.13, 0.38].flatMap(x => [-0.22, 0.22].map(z => t(G.cyl(0.05, 0.05, 0.42, 8).translate(x, 0.3, z), '#fff3dc'))), t(G.flat([[-0.52, 0.52], [0.52, 0.52], [0, 0.8]], 0.64), '#e6cfa4')], 12, 140),
        ...pose([t(G.cyl(0.06, 0.24, 1.15, 4).translate(0, 0.55, 0), '#8a5a3c'), t(G.box(0.3, 0.05, 0.3).translate(0, 0.34, 0), '#8a5a3c')], 34, 210), ...spots(20, (a, b, i) => a > 55 || i % 3 ? null : [t(on(G.cone(0.13, 0.34, 7), 1.7, a, b), '#4f9e57')])]));
      const c = new T.Group(); c.add(mesh([t(at(G.cyl(0.62, 0.62, 0.16, 34), 0, 0, 0, Math.PI / 2), '#fff3dc'), t(G.torus(0.62, 0.09, 34), '#e2503f'), ...Array.from({ length: 12 }, (_, i) => t(at(G.box(0.05, i % 3 ? 0.08 : 0.15, 0.05), Math.sin(i * TAU / 12) * 0.48, Math.cos(i * TAU / 12) * 0.48, 0.08, 0, 0, -i * TAU / 12), '#2c4254'))])); const ai = [0.3, 0.42].map((l, i) => { const m = new T.Mesh(t(G.box(0.07 - i * 0.02, l, 0.04).translate(0, l / 2, 0.11 + i * 0.03), '#2c4254'), M.plastic); c.add(m); return m; }); c.position.set(0, 2.15, 0); g.add(c); mv.push(t => { c.rotation.y = Math.sin(t * 0.4) * 0.5 - t * 0.14; ai[0].rotation.z = t * 0.5; ai[1].rotation.z = t * 6; });
      const v = new T.Group(), n = mesh([t(at(G.cyl(0.3, 0.16, 0.16, 12), 0, 0, 0, 0, 0, 0, [1.3, 1, 0.6]), '#8a5a3c'), t(G.cyl(0.02, 0.02, 0.62, 6).translate(0, 0.36, 0), '#8a5a3c'), t(G.flat([[0.03, 0.14], [0.36, 0.2], [0.03, 0.66]], 0.03), '#ffffff')]); n.position.set(0, 0, 2.15); n.rotation.y = 0; v.add(n); v.rotation.z = -0.18; g.add(v); mv.push(t => { v.rotation.y = t * 0.3; });
    },
  };
  Data.WORLDS.forEach((w, i) => { const g = new T.Group(), mv = [], a = i / N * TAU; MAKE[w.id](g, mv); g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.userData.i = i; ring.add(g); worlds.push({ g, mv }); });

  /* Station au milieu, en miniature */
  const mini = new T.Group(), built = Pieces.build(false); mini.add(Pieces.island(false), built.group); mini.scale.setScalar(0.18); mini.position.y = 2.9; scene.add(mini);

  /* ---------- Caméra ---------- mode 0 : carte, 1 : gros plan sur un monde, -1 : vue de loin (titre) */
  let angle = 0, goal = 0, hold = false, mode = -1, zoom = -1, tall = true, done = null, listen = null, index = 0;
  const eye = new T.Vector3(), look = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), ray = new T.Raycaster(), hit = new T.Sphere(), xy = new T.Vector2();
  const view = {
    scene, camera,
    resize(w, h) { tall = h > w; camera.fov = tall ? 50 : 36; },
    update(dt, t) {
      if (!hold) angle += (goal - angle) * Math.min(1, dt * 5); ring.rotation.y = angle; sky.rotate(angle * 0.35); zoom += (mode - zoom) * Math.min(1, dt * (mode ? 2.4 : 3));
      worlds.forEach(({ g, mv }, i) => { g.rotation.y = t * 0.14 + i - angle; g.position.y = Math.sin(t * 0.7 + i * 2) * 0.12; mv.forEach(f => f(t)); });
      mini.rotation.y = t * 0.12 + angle; built.update(dt, t);
      const far = tall ? [0, 7.6, 24, 0, 1.3, 0] : [0, 6, 23, 0, 1.2, 0], mid = tall ? [0, 5.2, 17.6, 0, -1.25, 3] : [0, 3.6, 16.6, 0, 0.6, 3], near = tall ? [0, 1.5, 14.2, 0, -0.75, 7] : [0, 1.3, 13.4, 0, -0.1, 7];
      const k = Math.abs(zoom), o = zoom > 0 ? near : far; eye.fromArray(mid).lerp(a.fromArray(o), k); look.fromArray(mid, 3).lerp(b.fromArray(o, 3), k);
      camera.position.copy(eye); camera.position.x += Math.sin(t * 0.3) * 0.15; camera.lookAt(look);
      if (done && Math.abs(mode - zoom) < 0.06) { const f = done; done = null; f(); }
    },
    down() { }, drag(dx) { if (mode) return; hold = true; angle += dx * 0.007; goal = angle; const s = pick(); if (s !== index) { index = s; if (listen) listen(index, true); } },
    up() { if (!hold) return; hold = false; snap(pick()); },
    tap(x, y) { if (mode) return; xy.set(x / Gl.w * 2 - 1, 1 - y / Gl.h * 2); ray.setFromCamera(xy, camera); let best = null, d = 1e9; worlds.forEach(({ g }, i) => { g.getWorldPosition(hit.center); hit.radius = 1.9; if (ray.ray.intersectsSphere(hit)) { const q = hit.center.distanceTo(camera.position); if (q < d) { d = q; best = i; } } }); hit.center.copy(mini.position); hit.radius = 1.9; if (ray.ray.intersectsSphere(hit) && hit.center.distanceTo(camera.position) < d) return Carte.onStation && Carte.onStation(); if (best !== null) { if (best === index && Carte.onWorld) Carte.onWorld(best); else Carte.go(best); } },
  };
  const pick = () => (((Math.round(-angle / TAU * N) % N) + N) % N);
  function snap(i) { const base = -i / N * TAU; goal = base + Math.round((angle - base) / TAU) * TAU; index = i; if (listen) listen(i); }
  const Carte = window.Carte = {
    view, get index() { return index; }, onChange(f) { listen = f; }, go(i) { Sound.fx('whoosh'); snap((i + N) % N); }, set(i) { snap(i); angle = goal; },
    land(i, f) { snap(i); mode = 1; done = f; Sound.fx('whoosh'); }, close(i) { snap(i); angle = goal; mode = zoom = 1; }, orbit() { mode = 0; }, far() { mode = -1; },
    sync(list) { built.set(list); },
  };
})();
