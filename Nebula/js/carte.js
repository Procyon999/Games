/* La carte : cinq petits mondes qui tournent autour de la station de la joueuse. */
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

  const MAKE = {
    espace(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.06, '#3f86c4', '#8fc9ee', 0.1), M.matte));
      g.add(mesh(spots(13, (a, b, i) => [t(on(G.at(G.torus(0.14 + i % 3 * 0.07, 0.045, 14), 0, 0, 0, Math.PI / 2), 1.5, a, b), '#b9dff5')])));
      const r = mesh([on(G.merge([t(at(G.cyl(0.17, 0.2, 0.6), 0, 0.5, 0), '#fff3dc'), t(at(G.cone(0.17, 0.32, 14), 0, 0.96, 0), '#e2503f'), t(at(G.ball(0.09, 1), 0, 0.6, 0.15), '#2c4254'), ...[0, 2.1, 4.2].map(a => t(G.box(0.05, 0.3, 0.22).translate(0, 0.25, 0.24).rotateY(a), '#e2503f'))]), 1.5, 52, 12)]); g.add(r);
      const belt = new T.Group(), b = []; for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, q = 2.15 + (i % 3) * 0.13; b.push(t(at(G.brick(0.16, 0.08, 0.13, 0.015), Math.cos(a) * q, Math.sin(i * 7) * 0.03, Math.sin(a) * q, 0, i, 0), ['#fff3dc', '#f7c443', '#f4774e', '#8fa3ad'][i % 4])); } belt.add(mesh(b)); belt.rotation.set(0.35, 0, 0.3); g.add(belt); mv.push(t => { belt.rotation.y = t * 0.12; });
      const m = new T.Group(); m.add(new T.Mesh(at(t(G.ball(0.24, 2), '#e9e2d0'), 2.2, 0.9, 0), M.matte)); g.add(m); mv.push(t => { m.rotation.y = -t * 0.4; });
    },
    plantes(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.1, '#3fa9a0', '#6cbf5f', -0.25), M.matte));
      g.add(mesh(spots(46, (a, b, i) => i % 9 === 4 ? null : i % 3 ? [t(on(G.cyl(0.03, 0.04, 0.2, 5), 1.62, a, b), '#8a5a3c'), t(on(G.cone(0.17, 0.42, 7), 1.87, a, b), i % 2 ? '#3f8f4f' : '#56a955')] : [t(on(G.cyl(0.03, 0.04, 0.24, 5), 1.64, a, b), '#8a5a3c'), t(on(G.ball(0.19, 1), 1.86, a, b), '#86cf63')]), 'matte'));
      const f = new T.Group(); f.add(mesh([t(at(G.cyl(0.05, 0.08, 1.1, 8), 0, 0.5, 0), '#3f8f4f'), ...Array.from({ length: 9 }, (_, i) => t(G.at(G.ball(0.24, 1), 0, 0, 0, 0, 0, 0, [1.25, 0.35, 0.7]).translate(0.36, 0, 0).rotateY(i * TAU / 9).translate(0, 1.1, 0), '#ef8fb0')), t(at(G.ball(0.25, 2), 0, 1.15, 0, 0, 0, 0, [1, 0.7, 1]), '#f7c443')])); f.position.set(0.25, 1.4, 0.3); f.rotation.z = -0.15; g.add(f); mv.push(t => { f.rotation.x = Math.sin(t * 0.9) * 0.08 + 0.2; });
      const c = new T.Group(); c.add(mesh([0, 2.2, 4.1].flatMap(a => [0, 0.2, -0.2].map((x, i) => t(at(G.ball(0.19 - i * 0.04, 1), x, 0, 2.2, 0, 0, 0, [1.3, 0.7, 0.8]).rotateY(a).translate(0, Math.sin(a * 3) * 0.6, 0), '#ffffff'))), 'matte')); g.add(c); mv.push(t => { c.rotation.y = t * 0.16; });
    },
    corps(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.07, '#9a6bd0', '#bb92e6', 0.1), M.matte)); const v = [];
      for (let k = 0; k < 7; k++) { const pts = []; for (let i = 0; i < 14; i++) { const a = (80 - i * 12) * Math.PI / 180, b = k * TAU / 7 + Math.sin(i * 0.9 + k) * 0.35; pts.push(new T.Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)).multiplyScalar(1.6)); } v.push(t(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.055, 6), k % 2 ? '#e2503f' : '#5f79d6')); } g.add(mesh(v));
      const h = new T.Group(); h.add(mesh([t(G.heart(0.62), '#e2503f'), t(at(G.cyl(0.11, 0.13, 0.4, 10), -0.14, 0.55, 0, 0, 0, 0.25), '#f4774e'), t(at(G.cyl(0.1, 0.12, 0.36, 10), 0.2, 0.52, 0, 0, 0, -0.35), '#5f79d6')])); h.position.set(0, 2.05, 0.2); g.add(h); mv.push(t => { const p = t % 1.1; h.scale.setScalar(1 + 0.13 * (Math.exp(-p * 9) + 0.6 * Math.exp(-Math.abs(p - 0.24) * 14))); h.rotation.y = Math.sin(t * 0.6) * 0.4; });
      const o = new T.Group(); o.add(mesh(Array.from({ length: 11 }, (_, i) => t(at(G.torus(0.13, 0.085, 14), 2.15 + Math.sin(i * 5) * 0.15, Math.sin(i * 3) * 0.35, 0, i, i * 2, 0).rotateY(i * TAU / 11), '#e2503f')))); o.rotation.z = -0.25; g.add(o); mv.push(t => { o.rotation.y = t * 0.25; });
    },
    enquete(g, mv) {
      g.add(new T.Mesh(ground(1.5, 0.05, '#a8453b', '#c65b47', 0.1), M.matte)); const win = [];
      g.add(mesh(spots(26, (a, b, i) => { if (i % 7 === 6) return [t(on(G.cyl(0.025, 0.04, 0.5, 6), 1.72, a, b), '#2c4254')]; const h = 0.34 + (i * 37 % 10) * 0.045, w = 0.3; win.push(t(on(G.box(0.08, 0.1, w + 0.02).translate(0.06, h * 0.55, 0), 1.48, a, b, i), '#ffe08a'), t(on(G.box(w + 0.02, 0.1, 0.08).translate(0, h * 0.8, 0.03), 1.48, a, b, i), '#ffe08a')); return [t(on(G.box(w, h, w).translate(0, h / 2, 0), 1.48, a, b, i), ['#fff3dc', '#efc7a0', '#8fa3ad', '#f4774e'][i % 4]), t(on(G.cone(0.28, 0.2, 4).rotateY(Math.PI / 4).translate(0, h + 0.1, 0), 1.48, a, b, i), i % 2 ? '#2c4254' : '#5a2430')]; })));
      spots(26, (a, b, i) => { if (i % 7 === 6) win.push(t(on(G.ball(0.08, 1), 2.0, a, b), '#ffe08a')); return null; }); g.add(mesh(win, 'glow'));
      const l = new T.Group(); l.add(mesh([t(G.torus(0.5, 0.08, 30), '#f7c443'), t(at(G.cyl(0.07, 0.09, 0.8, 10), 0, -0.95, 0), '#8a5a3c')])); l.add(new T.Mesh(t(G.at(G.cyl(0.48, 0.48, 0.05, 26), 0, 0, 0, Math.PI / 2), '#c5efff'), M.glass)); g.add(l); mv.push(t => { const a = t * 0.35; l.position.set(Math.sin(a) * 1.5, 1.75 + Math.sin(t * 0.8) * 0.15, Math.cos(a) * 1.5); l.rotation.set(0, a, -0.6); });
    },
    invention(g, mv) {
      g.add(new T.Mesh(ground(1.45, 0.05, '#d99a26', '#f2bf4f', 0.1), M.matte));
      [[42, 20, 0.62, 12, '#e2503f', 1], [8, -42, 0.72, 14, '#2a9d94', -1], [-22, 28, 0.66, 13, '#fff3dc', 1], [20, 130, 0.7, 14, '#e2503f', -1], [-10, 200, 0.7, 14, '#2a9d94', 1], [-50, -60, 0.5, 10, '#4aa3e0', 1]].forEach(([a, b, r, n, c, s]) => {
        const k = new T.Group(), w = new T.Mesh(G.merge([t(G.gear(r, 0.16, n), c), t(at(G.cyl(0.14, 0.14, 0.3, 12), 0, 0, 0, Math.PI / 2), '#5b3d17'), ...[0, 1, 2].map(i => t(at(G.cyl(0.07, 0.07, 0.18, 10), Math.cos(i * 2.1) * r * 0.5, Math.sin(i * 2.1) * r * 0.5, 0, Math.PI / 2), '#5b3d17'))]), M.plastic); const o = new T.Object3D(), A = a * Math.PI / 180, B = b * Math.PI / 180; k.position.set(Math.cos(A) * Math.sin(B), Math.sin(A), Math.cos(A) * Math.cos(B)).multiplyScalar(1.56); k.lookAt(k.position.clone().multiplyScalar(2)); k.add(w); g.add(k); mv.push(t => { w.rotation.z = t * 0.5 * s * 0.62 / r; }); });
      const s = [t(at(G.cyl(0.15, 0.2, 0.8, 12), -0.2, 1.75, 0), '#8a5a3c'), t(at(G.torus(0.16, 0.04, 14), -0.2, 2.12, 0, Math.PI / 2), '#2c4254'), t(at(G.cyl(0.04, 0.05, 0.9, 8), 0.4, 1.8, 0), '#2c4254')]; g.add(mesh(s));
      const p = new T.Group(); p.add(mesh([0, 1, 2].map(i => t(at(G.box(0.55, 0.04, 0.16), 0.3, 0, 0, 0.35).rotateY(i * 2.094), '#4aa3e0')))); p.position.set(0.4, 2.28, 0); g.add(p); mv.push(t => { p.rotation.y = t * 5; });
      const pu = [0, 1, 2].map(() => { const m = new T.Mesh(t(G.ball(0.15, 1), '#fff3dc'), M.matte); g.add(m); return m; }); mv.push(t => pu.forEach((m, i) => { const q = (t * 0.3 + i / 3) % 1; m.position.set(-0.2 + Math.sin(q * 5 + i) * 0.1, 2.25 + q * 0.9, 0); m.scale.setScalar(Math.sin(q * Math.PI) * 1.1 + 0.01); }));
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
