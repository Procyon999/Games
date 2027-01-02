/* Construction libre de la station. Le doigt tourne autour, un appui pose une pièce contre la face touchée. */
(function () {
  'use strict';
  const MAXH = 16, LIMIT = 700;
  if (!Gl.ok) { window.Station = { ok: false, LIMIT }; return; }
  const T = THREE, { P, SIZE, foot } = Pieces;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, 0.1, 200); Gl.sky(scene); Gl.lights(scene, true);
  const built = Pieces.build(true); scene.add(Pieces.island(true), built.group);
  let list = [], cells = new Map(), az = 0.7, el = 0.5, dist = 20, goalD = 20, top = 0, mid = 0, tool = { id: 'b2', r: 0, c: 4, mode: 'pose' }, past = [], spin = 0, idle = 0;
  const key = (x, y, z) => x + 32 * (z + 32 * y);
  function index() { cells = new Map(); top = 0; list.forEach(b => { const p = P[b[0]]; if (!p) return; const [w, d] = foot(b[0], b[4]); for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) for (let y = 0; y < p.h; y++) cells.set(key(b[1] + x, b[2] + y, b[3] + z), b); top = Math.max(top, b[2] + p.h); }); }
  const free = (id, x, y, z, r) => { const [w, d] = foot(id, r), h = P[id].h; if (x < 0 || z < 0 || y < 0 || x + w > SIZE || z + d > SIZE || y + h > MAXH) return false; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) for (let k = 0; k < h; k++) if (cells.has(key(x + i, y + k, z + j))) return false; return true; };
  // avance de case en case le long du regard jusqu'à toucher une pièce ou le sol
  const ray = new T.Raycaster(), xy = new T.Vector2();
  function aim(px, py) {
    xy.set(px / Gl.w * 2 - 1, 1 - py / Gl.h * 2); ray.setFromCamera(xy, camera); const o = ray.ray.origin, d = ray.ray.direction, h = SIZE / 2; let prev = null;
    for (let s = 0; s < 90; s += 0.04) { const x = Math.floor(o.x + d.x * s + h), y = Math.floor(o.y + d.y * s), z = Math.floor(o.z + d.z * s + h), c = [x, y, z]; if (prev && prev[0] === x && prev[1] === y && prev[2] === z) continue; if (y < 0) return x >= 0 && z >= 0 && x < SIZE && z < SIZE && d.y < 0 ? { b: null, at: prev ? [x, 0, z] : c } : null; const b = cells.get(key(x, y, z)); if (x >= 0 && z >= 0 && x < SIZE && z < SIZE && b) return { b, at: prev || c }; prev = c; }
    return null;
  }
  const keep = () => { past.push(JSON.stringify(list)); if (past.length > 60) past.shift(); };
  const refresh = pop => { index(); built.set(list, pop); Station.onChange(list); };
  const view = {
    scene, camera, resize(w, h) { camera.fov = h > w ? 46 : 34; },
    update(dt, t) {
      idle += dt; if (spin) az += spin * dt; mid += (Math.min(top * 0.42, 6) - mid) * Math.min(1, dt * 3); dist += (goalD - dist) * Math.min(1, dt * 8); built.update(dt, t);
      const q = dist * (Gl.h > Gl.w ? 1.25 : 1.1), low = Gl.h > Gl.w ? q * 0.1 : q * 0.07; camera.position.set(Math.sin(az) * Math.cos(el) * q, mid + Math.sin(el) * q, Math.cos(az) * Math.cos(el) * q); camera.lookAt(0, mid - (Station.photo ? 0 : low), 0);
    },
    drag(dx, dy) { spin = 0; az -= dx * 0.008; el = Math.max(0.06, Math.min(1.45, el + dy * 0.006)); }, pinch(k) { goalD = Math.max(7, Math.min(34, goalD * k)); },
    tap(px, py) {
      const a = aim(px, py); if (!a) return; if (tool.mode === 'gomme') { if (!a.b) return; keep(); list = list.filter(b => b !== a.b); Sound.fx('unbrick'); return refresh(); }
      if (tool.mode === 'peint') { if (!a.b || !P[a.b[0]].main || a.b[5] === tool.c) return; keep(); a.b[5] = tool.c; Sound.fx('tap'); return refresh(); }
      if (!Station.reste(tool.id)) return Station.vide(tool.id);
      if (list.length >= LIMIT) return Station.say('La station est pleine ! Enlève quelques pièces.');
      const [w, d] = foot(tool.id, tool.r), [x, y, z] = a.at; // glisse la pièce pour qu'elle couvre la case visée sans rien traverser
      const tries = []; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) tries.push([x - i, z - j]); const spot = tries.find(q => free(tool.id, q[0], y, q[1], tool.r));
      if (!spot) { Sound.fx('soft'); return Station.say(y + P[tool.id].h > MAXH ? 'C’est le plus haut possible !' : 'Ça ne rentre pas ici. Essaie à côté, ou tourne la pièce.'); }
      keep(); const b = [tool.id, spot[0], y, spot[1], tool.r, tool.c]; list.push(b); Sound.fx('brick'); refresh(b);
    },
  };
  const Station = window.Station = {
    ok: true, LIMIT, view, tool, onChange() { }, say() { }, reste: () => 1, vide() { }, // reste(id) : combien il en reste à poser
    photo: false,
    load(l) { list = l; past = []; index(); built.set(list); }, undo() { if (!past.length) return false; list = JSON.parse(past.pop()); Sound.fx('unbrick'); refresh(); return true; },
    clear() { keep(); list = []; refresh(); },
    shot(f) { Station.photo = true; view.update(0, performance.now() / 1000); camera.updateMatrixWorld(); Gl.r.render(scene, camera); Gl.r.domElement.toBlob(b => f(b), 'image/png'); Station.photo = false; },
    // pour les tests : où se trouve une case à l'écran
    project(x, y, z) { const v = new T.Vector3(x - SIZE / 2 + 0.5, y, z - SIZE / 2 + 0.5).project(camera); return [(v.x + 1) / 2 * Gl.w, (1 - v.y) / 2 * Gl.h]; },
  };
})();
