/* Monde bleu : la gravité. Jeu 1 : mettre une boule en orbite. Jeu 2 : guider une sonde avec l'attraction des planètes. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;

  /* ---------- Jeu 1 : le canon de Newton ---------- Terre de rayon 1, canon à 1,35. Vitesse 1 = orbite ronde. */
  const H = 1.35;
  function shot(v, n) { // renvoie le trajet et ce qui lui arrive : sol, orbite ou loin
    const p = [], GM = 1, V = v * Math.sqrt(GM / H); let x = 0, y = H, vx = V, vy = 0, turn = 0, a = Math.PI / 2; const dt = 0.01;
    for (let i = 0; i < (n || 30000); i++) { const r = Math.hypot(x, y), k = -GM / (r * r * r); vx += x * k * dt; vy += y * k * dt; x += vx * dt; y += vy * dt; if (i % 3 === 0) p.push([x, y]); const q = Math.hypot(x, y); if (q < 1) return { p, end: 'sol' }; if (q > 5.2) return { p, end: 'loin' }; const b = Math.atan2(y, x); let d = a - b; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; turn += d; a = b; if (turn >= TAU) return { p, end: 'orbite' }; }
    return { p, end: 'loin' };
  }
  const canvas = r => Art.toile(r), loop = f => Art.boucle(f);
  const stars = Array.from({ length: 90 }, (_, i) => [(i * 0.618) % 1, (i * 0.377 + 0.1) % 1, 0.5 + (i % 4) * 0.35]);
  const sky = (x, w, h, t) => { stars.forEach((s, i) => { x.globalAlpha = 0.35 + 0.3 * Math.sin(t * 1.3 + i); x.fillStyle = '#fff'; x.fillRect(s[0] * w, s[1] * h, s[2] * 1.5, s[2] * 1.5); }); x.globalAlpha = 1; };
  function ball(x, cx, cy, r, c1, c2, blobs) { x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip(); x.fillStyle = c1; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.fillStyle = c2; (blobs || [[-0.4, -0.3, 0.45], [0.35, 0.1, 0.4], [-0.1, 0.65, 0.35]]).forEach(b => { x.beginPath(); x.ellipse(cx + b[0] * r, cy + b[1] * r, b[2] * r, b[2] * r * 0.7, b[0] * 2, 0, TAU); x.fill(); }); x.fillStyle = 'rgba(8,20,40,.28)'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.arc(cx - r * 0.28, cy - r * 0.28, r * 1.02, 0, TAU, true); x.fill(); x.restore(); }

  function canon(root, api) {
    const o = canvas(root), ui = document.createElement('div'); ui.className = 'manette';
    ui.innerHTML = '<label class="jauge"><span>Force du tir</span><input type="range" min="40" max="160" value="60" aria-label="Force du tir"></label><button class="btn main">Tirer</button>'; root.appendChild(ui);
    const inp = ui.querySelector('input'), go = ui.querySelector('button'), trails = []; let cur = null, tries = 0, won = false, aid = false;
    const SAY = { sol: ['soft', 'Elle est retombée. Mais regarde où elle a atterri…'], loin: ['oups', 'Oups ! Trop fort : elle est partie, on ne la revoit plus.'] };
    go.onclick = () => { if (cur || won) return; const v = inp.value / 100; cur = { v, s: shot(v), k: 0 }; go.disabled = true; Sound.fx('launch'); tries++; };
    const stop = loop((dt, t) => {
      o.fit(); const { x, w, h } = o; if (!w) return; sky(x, w, h, t); const R = Math.min(w, h) * 0.235, cx = w / 2, cy = h * 0.53, P = q => [cx + q[0] * R, cy - q[1] * R];
      if (aid) { x.strokeStyle = 'rgba(255,209,102,.5)'; x.setLineDash([4, 7]); x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, R * H, 0, TAU); x.stroke(); x.setLineDash([]); }
      trails.forEach((l, i) => { x.strokeStyle = l.c; x.globalAlpha = 0.35 + 0.5 * (i + 1) / trails.length; x.lineWidth = 2.5; x.beginPath(); l.p.forEach((q, j) => { const [a, b] = P(q); j ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); x.globalAlpha = 1; });
      // montagne et canon
      x.fillStyle = '#7d6a5c'; x.beginPath(); x.moveTo(cx - R * 0.3, cy - R * 0.93); x.lineTo(cx - R * 0.05, cy - R * 1.28); x.lineTo(cx + R * 0.07, cy - R * 1.28); x.lineTo(cx + R * 0.32, cy - R * 0.93); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx - R * 0.12, cy - R * 1.18); x.lineTo(cx - R * 0.05, cy - R * 1.28); x.lineTo(cx + R * 0.07, cy - R * 1.28); x.lineTo(cx + R * 0.14, cy - R * 1.18); x.lineTo(cx + R * 0.03, cy - R * 1.22); x.fill();
      ball(x, cx, cy, R, '#3f86c4', '#62b866'); x.fillStyle = '#f4774e'; x.fillRect(cx - R * 0.12, cy - R * 1.385, R * 0.26, R * 0.085); x.fillStyle = '#26404f'; x.beginPath(); x.arc(cx - R * 0.06, cy - R * 1.29, R * 0.055, 0, TAU); x.fill();
      if (cur) {
        cur.k = Math.min(cur.s.p.length - 1, cur.k + dt * 95); const n = cur.k | 0, q = P(cur.s.p[n]); x.strokeStyle = '#ffd166'; x.lineWidth = 3; x.beginPath(); for (let j = 0; j <= n; j++) { const [a, b] = P(cur.s.p[j]); j ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke(); x.fillStyle = '#fff6e3'; x.beginPath(); x.arc(q[0], q[1], R * 0.06, 0, TAU); x.fill();
        if (n >= cur.s.p.length - 1 && !won) {
          const e = cur.s.end; if (e === 'orbite') { won = true; cur.k = 0; cur.s.loop = true; Sound.fx('good'); api.say('Elle fait tout le tour ! Et personne ne la pousse.', 'joie'); setTimeout(api.win, 2600); }
          else { trails.push({ p: cur.s.p, c: e === 'sol' ? '#ff9d7a' : '#9fd4ff' }); if (trails.length > 5) trails.shift(); Sound.fx(e === 'sol' ? 'thud' : 'whoosh'); api.say(e === 'sol' && cur.v < 0.75 && tries > 1 ? 'Encore tombée. Compare avec ton tir d’avant : plus c’est fort, plus elle tombe… ?' : SAY[e][1], e === 'sol' ? '' : 'oups'); cur = null; go.disabled = false; }
        } else if (won && n >= cur.s.p.length - 1) cur.k = 0;
      }
    });
    api.say('Ce canon est perché sur une montagne géante. Trouve la force qui fait faire <b>le tour de la Terre</b> à la boule.');
    return { stop, hint(n) { if (n === 1) return 'Essaie un tir faible, puis un tir fort. Chaque trace reste dessinée : tu peux les comparer.'; if (n === 2) { aid = true; return 'J’ai dessiné en pointillés le chemin idéal. Si la boule tombe dedans, il faut plus de force. Si elle sort, il en faut moins.'; } inp.value = 100; return 'J’ai réglé le canon sur la bonne force. À toi de tirer !'; }, solve() { inp.value = 100; go.onclick(); } };
  }

  /* ---------- Jeu 2 : la fronde spatiale ---------- terrain de 100 x 130, masses g, sonde lancée de s vers but */
  const LV = [
    { s: [18, 108], but: [82, 22, 10], pl: [{ x: 50, y: 62, r: 11, g: 900, c: ['#f4774e', '#e2503f'] }], txt: 'Tire la sonde en arrière, comme un lance-pierre, puis lâche. La planète va <b>courber</b> sa route.' },
    { s: [50, 116], but: [50, 16, 10], pl: [{ x: 50, y: 62, r: 15, g: 1100, c: ['#a679dd', '#8c5cc9'] }], txt: 'La planète est pile au milieu. Impossible d’aller tout droit !' },
    { s: [14, 114], but: [16, 20, 9], pl: [{ x: 36, y: 66, r: 11, g: 900, c: ['#62b866', '#4f9e57'] }, { x: 78, y: 38, r: 9, g: 800, c: ['#4aa3e0', '#8fc9ee'] }], txt: 'Deux planètes, deux attractions. Regarde laquelle tire le plus fort.' },
  ];
  const HARD = [
    { s: [14, 116], but: [86, 114, 9], pl: [{ x: 50, y: 70, r: 12, g: 2500, c: ['#f7c443', '#efb335'] }], wall: [[50, 92, 50, 160]], txt: 'Un mur d’astéroïdes ! Passe <b>par-dessus</b>, et laisse la planète te faire redescendre.' },
    { s: [14, 116], but: [86, 112, 8], pl: [{ x: 37, y: 60, r: 9, g: 1335, c: ['#e2503f', '#c93b35'] }, { x: 61, y: 63, r: 9, g: 1520, c: ['#2a9d94', '#3fa9a0'] }], wall: [[50, 70, 50, 160]], txt: 'Dernière mission : deux planètes, et un mur encore plus haut.' },
  ];
  const MAXV = 46;
  function fly(lv, ang, pow, rec) {
    let x = lv.s[0], y = lv.s[1], vx = Math.cos(ang) * pow * MAXV, vy = Math.sin(ang) * pow * MAXV; const dt = 1 / 60;
    for (let i = 0; i < 900; i++) {
      for (const p of lv.pl) { const dx = p.x - x, dy = p.y - y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2); if (d < p.r + 1.5) return 'crash'; const k = p.g * 9 / (d2 * d); vx += dx * k * dt; vy += dy * k * dt; }
      const ox = x; const oy = y; x += vx * dt; y += vy * dt; if (rec) rec.push([x, y]);
      if (lv.wall) for (const [a, b, c, e] of lv.wall) { if (b === e ? (oy - b) * (y - b) <= 0 && x > a - 2 && x < c + 2 : (ox - a) * (x - a) <= 0 && y > b - 2 && y < e + 2) return 'mur'; }
      if (Math.hypot(x - lv.but[0], y - lv.but[1]) < lv.but[2]) return 'but'; if (x < -25 || x > 125 || y < -25 || y > 155) return 'perdu';
    }
    return 'perdu';
  }
  function solve(lv) { let best = null, run = 0; for (const pow of [0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95]) { run = 0; for (let i = 0; i <= 360; i++) { const a = i / 360 * TAU; if (fly(lv, a, pow) === 'but') { run++; if (!best || run > best.n) best = { a: a - (run - 1) / 2 / 360 * TAU, pow, n: run }; } else run = 0; } } return best; }

  function sonde(root, api, opts) {
    const o = canvas(root), set = opts.hard ? HARD : LV; let k = 0, lv, aim = null, f = null, trails = [], view = 30, ghost = null, done = false, fin = 0;
    const load = i => { k = i; lv = set[i]; trails = []; ghost = null; f = null; aim = null; done = false; view = opts.hard ? 26 : 34; api.part(i, set.length); api.say(lv.txt); };
    const geo = () => { const s = Math.min(o.w / 100, o.h / 130); return { s, ox: (o.w - 100 * s) / 2, oy: (o.h - 130 * s) / 2 }; };
    const pull = e => { const b = o.c.getBoundingClientRect(), g = geo(), dx = lv.s[0] - (e.clientX - b.left - g.ox) / g.s, dy = lv.s[1] - (e.clientY - b.top - g.oy) / g.s; return { a: Math.atan2(dy, dx), p: Math.min(1, Math.hypot(dx, dy) / 30), d: Math.hypot(dx, dy) }; };
    let held = false, off = null;
    o.c.onpointerdown = e => { if (f || done) return; o.c.setPointerCapture(e.pointerId); const p = pull(e); off = p.d > 22 ? [e.clientX, e.clientY] : null; held = true; aim = null; };
    // on peut tirer depuis n'importe où : si le doigt part loin de la sonde, seul le déplacement compte
    o.c.onpointermove = e => { if (!held) return; if (off) { const s = geo().s, dx = (off[0] - e.clientX) / s, dy = (off[1] - e.clientY) / s; aim = { a: Math.atan2(dy, dx), p: Math.min(1, Math.hypot(dx, dy) / 30) }; } else aim = pull(e); };
    o.c.onpointerup = o.c.onpointercancel = e => { if (!held) return; held = false; if (!aim || aim.p < 0.15 || e.type === 'pointercancel') { aim = null; return; } fire(aim.a, aim.p); };
    function fire(a, p) { const rec = []; const end = fly(lv, a, p, rec); f = { rec, end, i: 0 }; aim = null; Sound.fx('launch'); }
    const MSG = { crash: 'Boum ! L’attraction l’a avalée. Passe un peu plus loin, ou plus vite.', perdu: 'Perdue dans l’espace. Passe un peu plus près de la planète pour tourner plus.', mur: 'Aïe, les astéroïdes ! Il faut les contourner.' };
    const line = (x, pts, g) => { x.beginPath(); pts.forEach((q, j) => { const a = g.ox + q[0] * g.s, b = g.oy + q[1] * g.s; j ? x.lineTo(a, b) : x.moveTo(a, b); }); x.stroke(); };
    const stop = loop((dt, t) => {
      o.fit(); const { x, w, h } = o; if (!w) return; const g = geo(), X = a => g.ox + a * g.s, Y = a => g.oy + a * g.s; sky(x, w, h, t);
      lv.pl.forEach(p => { for (let i = 3; i > 0; i--) { x.globalAlpha = 0.1; x.fillStyle = p.c[0]; x.beginPath(); x.arc(X(p.x), Y(p.y), (p.r + i * 6 + Math.sin(t * 1.5 + i) * 0.8) * g.s, 0, TAU); x.fill(); } x.globalAlpha = 1; ball(x, X(p.x), Y(p.y), p.r * g.s, p.c[0], p.c[1]); });
      (lv.wall || []).forEach(([a, b, c, e]) => { const n = Math.round(Math.hypot(c - a, e - b) / 5); for (let i = 0; i <= n; i++) { x.fillStyle = i % 2 ? '#8a7a72' : '#a39186'; x.beginPath(); x.arc(X(a + (c - a) * i / n), Y(b + (e - b) * i / n + Math.sin(i * 5) * 0.6), (2.6 + (i * 7 % 3) * 0.4) * g.s, 0, TAU); x.fill(); } });
      const pu = 1 + Math.sin(t * 3) * 0.06; x.strokeStyle = '#ffd166'; x.lineWidth = 3; x.setLineDash([7, 6]); x.lineDashOffset = -t * 14; x.beginPath(); x.arc(X(lv.but[0]), Y(lv.but[1]), lv.but[2] * g.s * pu, 0, TAU); x.stroke(); x.setLineDash([]); x.globalAlpha = 0.25; x.fillStyle = '#ffd166'; x.fill(); x.globalAlpha = 1;
      x.lineWidth = 2; trails.forEach((l, i) => { x.strokeStyle = `rgba(255,157,122,${0.25 + 0.45 * (i + 1) / trails.length})`; line(x, l, g); }); if (ghost) { x.strokeStyle = 'rgba(255,209,102,.75)'; x.setLineDash([3, 8]); line(x, ghost, g); x.setLineDash([]); }
      let px = lv.s[0], py = lv.s[1], dir = -Math.PI / 2;
      if (aim) { const r = []; fly(lv, aim.a, aim.p, r); dir = aim.a; x.fillStyle = '#fff'; r.slice(0, view).forEach((q, i) => { if (i % 4 === 3) { x.globalAlpha = 1 - i / view * 0.7; x.beginPath(); x.arc(X(q[0]), Y(q[1]), 2.6, 0, TAU); x.fill(); } }); x.globalAlpha = 1; px -= Math.cos(aim.a) * aim.p * 9; py -= Math.sin(aim.a) * aim.p * 9; x.strokeStyle = '#f4774e'; x.lineWidth = 3; x.beginPath(); x.moveTo(X(px), Y(py)); x.lineTo(X(lv.s[0]), Y(lv.s[1])); x.stroke(); }
      if (f) { f.i = Math.min(f.rec.length - 1, f.i + dt * 75); const i = f.i | 0, q = f.rec[i], r = f.rec[Math.max(0, i - 1)]; [px, py] = q; if (i) dir = Math.atan2(q[1] - r[1], q[0] - r[0]); x.strokeStyle = '#ffd166'; x.lineWidth = 2.5; line(x, f.rec.slice(Math.max(0, i - 70), i + 1), g);
        if (i >= f.rec.length - 1 && !done) { if (f.end === 'but') { done = true; fin = 1.5; Sound.fx('good'); api.say(['En plein dans l’anneau !', 'Magnifique virage !', 'Quel pilotage, capitaine !'][k % 3], 'joie'); } else { trails.push(f.rec); if (trails.length > 3) trails.shift(); Sound.fx(f.end === 'perdu' ? 'whoosh' : 'thud'); api.say(MSG[f.end], 'oups'); f = null; [px, py] = lv.s; } } }
      x.save(); x.translate(X(px), Y(py)); x.rotate(dir + Math.PI / 2); const u = g.s * 1.1; x.fillStyle = '#4aa3e0'; x.fillRect(-7 * u, -1.5 * u, 5 * u, 3 * u); x.fillRect(2 * u, -1.5 * u, 5 * u, 3 * u); x.fillStyle = '#fff6e3'; x.beginPath(); x.moveTo(0, -5 * u); x.lineTo(2.6 * u, -1 * u); x.lineTo(2.2 * u, 3.4 * u); x.lineTo(-2.2 * u, 3.4 * u); x.lineTo(-2.6 * u, -1 * u); x.fill(); x.fillStyle = '#e2503f'; x.beginPath(); x.arc(0, 0, 1.2 * u, 0, TAU); x.fill(); x.restore();
      if (!aim && !f && !trails.length && k === 0) { const q = (t * 0.6) % 1; x.globalAlpha = 1 - q; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(X(lv.s[0] - q * 13), Y(lv.s[1] + q * 13), 13, 0, TAU); x.stroke(); x.globalAlpha = 1; }
      if (done && fin > 0) { fin -= dt; if (fin <= 0) { if (k + 1 < set.length) load(k + 1); else api.win(); } }
    });
    load(0);
    return { stop, reset: null, hint(n) { if (done) return 'C’est gagné, regarde !'; if (n === 1) return 'Plus tu tires loin, plus la sonde va vite. Une sonde lente se laisse davantage attirer.'; if (n === 2) { view = 95; return 'J’ai allongé les points blancs : tu vois plus loin où ira la sonde.'; } const s = solve(lv); ghost = []; fly(lv, s.a, s.pow, ghost); view = 130; return 'Voilà une route possible, en pointillés jaunes. Essaie de la suivre !'; }, solve() { if (f || done) return; const s = solve(lv); fire(s.a, s.pow); } };
  }

  const mission = {
    title: 'La Lune qui tombe', teinte: ['#4aa3e0', '#12365c'], format: 'Viser et observer', pitch: 'Tire au canon jusqu’à l’orbite, puis pilote une sonde entre les planètes.',
    steps: [
      { t: 'dit', l: [['pense', 'Capitaine, j’ai une question qui me fait griller un fusible.'], ['oh', 'La Lune est énorme. Elle est lourde. Et <b>rien</b> ne la tient. Pourquoi elle ne nous tombe pas dessus ?'], ['joie', 'Pour comprendre, on va tirer des boules de canon. Très, très fort.']] },
      { t: 'concept', id: 'gravite', draw: 'gravite', title: 'La gravité attire tout', text: 'Lâche une balle : elle tombe. La Terre attire tout vers son centre, c’est la <b>gravité</b>. Si tu lances la balle sur le côté, elle fait deux choses en même temps : elle <b>avance</b> et elle <b>tombe</b>.' },
      { t: 'jeu', f: canon, name: 'Le canon géant' },
      { t: 'fait', id: 'lune', photo: 'iss', alt: 'La Station spatiale internationale au-dessus de la Terre', title: 'La Lune tombe tout le temps !', text: 'Elle tombe vers la Terre, mais elle avance si vite sur le côté qu’elle la <b>rate</b> à chaque fois. C’est ça, être en orbite.', plus: 'La Station spatiale internationale tombe aussi, à 28 000 km/h. Elle fait 16 fois le tour de la Terre par jour. À bord, les astronautes tombent avec elle : voilà pourquoi ils flottent !' },
      { t: 'dit', l: [['', 'Donc une planète peut <b>courber</b> le chemin de ce qui passe à côté.'], ['joie', 'Les vraies sondes s’en servent pour tourner, sans presque dépenser de carburant. À toi de piloter !']] },
      { t: 'concept', id: 'fronde', draw: 'fronde', title: 'Les planètes courbent la route', text: 'Chaque planète attire ce qui passe près d’elle. Plus elle est <b>massive</b>, plus elle tire fort. Plus on passe <b>près</b>, plus le chemin se courbe.' },
      { t: 'jeu', f: sonde, name: 'La fronde spatiale' },
    ],
    bonus: { f: sonde, opts: { hard: true }, name: 'Par l’autre côté', text: 'Deux trajets tordus, avec des murs d’astéroïdes.', concept: { id: 'vitesse', draw: 'vitesse', title: 'Rapide ou lente ?', text: 'Une sonde <b>rapide</b> file presque tout droit : la planète n’a pas le temps de la dévier. Une sonde <b>lente</b> tourne beaucoup plus. Pour réussir un grand virage, il faut donc choisir la direction <b>et</b> la vitesse.' } },
    real: { title: 'La Lune et le petit pois', draw: 'vraiPois', text: 'Imagine que la Terre est un petit pois. La Lune est alors une tête d’épingle. À quelle distance faut-il la poser ? Fais ton pari avec un vrai petit pois… puis mesure.', answer: 'À 21 cm ! Presque tout le monde la pose beaucoup trop près. Il y a la place d’aligner 30 Terres entre les deux.' },
    asks: [
      ['Et si la Lune s’arrêtait d’avancer ?', 'Elle tomberait tout droit vers la Terre. Il lui faudrait presque 5 jours pour arriver. Heureusement, rien dans l’espace ne la freine : elle tourne depuis plus de 4 milliards d’années.'],
      ['Pourquoi on ne sent pas la Terre bouger ?', 'La Terre file autour du Soleil à environ 107 000 km/h ! Mais elle ne freine pas et n’accélère pas d’un coup, et tout bouge avec nous. C’est comme dans un train très doux : si tu fermes les yeux, tu te crois à l’arrêt.'],
      ['Un trou noir avale-t-il tout ?', 'Non, il n’aspire pas comme un aspirateur. De loin, on peut tourner autour comme autour d’une étoile. Mais si on s’approche trop, même la lumière ne va pas assez vite pour ressortir.'],
    ],
    quiz: [
      ['gravite', 'Que fait la gravité de la Terre ?', ['Elle attire tout vers son centre', 'Elle pousse tout vers le ciel', 'Elle fait souffler le vent'], 'C’est pour cela qu’un objet lâché tombe.'],
      ['gravite', 'Avec le canon, que se passait-il si le tir était trop faible ?', ['La boule retombait sur la Terre', 'La boule partait dans l’espace', 'La boule s’arrêtait en l’air'], 'Elle avançait, mais elle tombait avant d’avoir fait le tour.'],
      ['lune', 'Pourquoi la Lune ne nous tombe-t-elle pas dessus ?', ['Elle avance si vite qu’elle rate la Terre', 'Un fil invisible la retient', 'Elle est trop légère'], 'Elle tombe tout le temps, mais toujours à côté : c’est une orbite.'],
      ['lune', 'Pourquoi les astronautes flottent-ils dans la Station ?', ['Ils tombent en même temps qu’elle', 'Il n’y a plus du tout de gravité', 'Leur combinaison est gonflée'], 'La gravité est encore très forte là-haut. Mais la Station et eux tombent ensemble.'],
      ['fronde', 'Quand le chemin d’une sonde se courbe-t-il le plus ?', ['En passant près d’une planète massive', 'En passant loin d’une petite planète', 'Quand il fait nuit'], 'Plus c’est massif et plus c’est près, plus ça attire.'],
      ['vitesse', 'Deux sondes passent au même endroit. Laquelle tourne le plus ?', ['La plus lente', 'La plus rapide', 'Les deux pareil'], 'La planète a plus de temps pour l’attirer.'],
    ],
  };
  if (typeof module !== 'undefined') module.exports = { shot, fly, solve, LV, HARD, mission }; else Mondes.add('techno', mission);
})();
