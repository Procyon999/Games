/* Le dessin : flacons de verre, liquides pailletés, atelier en bois et lumière.
   Aucune règle du jeu ici. Repère d'un flacon : 60 de large, 170 de haut.
   La lumière vient toujours d'en haut à gauche. */
(function (root) {
  'use strict';
  const CAP = root.Logic.CAP;

  const COLORS = [
    ['rouge', '#dc2438', '●'], ['bleu', '#2360dc', '■'], ['jaune', '#f6bd22', '▲'], ['vert', '#1f9c4a', '★'], ['orange', '#f5761a', '◆'],
    ['violet', '#7d3fd2', '✚'], ['rose', '#f56fbd', '○'], ['turquoise', '#22bfd6', '▼'], ['marron', '#7c4526', '□'], ['citron', '#b4e645', '◐'],
    ['blanc', '#efe9dc', '◇'], ['noir', '#1d1a2e', '◎'], ['lilas', '#c3a0f5', '♥'], ['menthe', '#a9efcf', '♣'], ['gris perle', '#8d93a3', '♠']
  ];
  const DARK_MARK = [2, 4, 6, 7, 9, 10, 12, 13]; // couleurs claires : symbole foncé

  const wood = new Image();
  const onReady = cb => { if (!wood.complete || !wood.naturalWidth) wood.addEventListener('load', cb); };
  wood.src = 'img/wood.webp';

  /* ---------- Couleurs et hasard reproductible ---------- */
  const shades = {};
  // f > 0 éclaircit, f < 0 assombrit ; a = opacité
  function tone(hex, f, a) {
    const key = hex + f + '/' + a;
    if (!shades[key]) {
      const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).map(x => Math.round(f > 0 ? x + (255 - x) * f : x * (1 + f)));
      shades[key] = `rgba(${v},${a == null ? 1 : a})`;
    }
    return shades[key];
  }
  const rnd = seed => root.Logic.rng(seed);
  function sheet(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function linear(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
  function radial(c, x, y, r, stops) { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }

  /* ---------- Forme du flacon et hauteur des liquides ---------- */
  /* Trois formes, même goulot et même encombrement : normale, ballon rond ('b', pour mélanger)
     et conique (numéro de couleur : le flacon à étiquette). */
  const FW = 60, FH = 170, LIP = 6;
  const OUT = ('M20 8 L20 25 C20 38 4 38 4 56 L4 152 C4 163 14 167 30 167 C46 167 56 163 56 152 L56 56 C56 38 40 38 40 25 L40 8 Z');
  const INN = ('M22.500 8 L22.500 26 C22.500 40 7 40 7 57 L7 151 C7 159 16 162 30 162 C44 162 53 159 53 151 L53 57 C53 40 37.500 40 37.500 26 L37.500 8 Z');
  function shape(out, inn, full, doses) { // full : hauteur du liquide quand le flacon est plein
    const c = sheet(1, 1).getContext('2d'), samples = [], S = { out: new Path2D(out), inn: new Path2D(inn), samples, cache: {}, pourAngle: [] };
    for (let y = 8; y < 163; y += 2) for (let x = 3; x < 58; x += 2) if (c.isPointInPath(S.inn, x, y)) samples.push([x, y]);
    S.perDose = samples.filter(q => q[1] >= full).length / doses;
    for (let i = 0; i <= 40; i++) { // angle à partir duquel un volume atteint le bord du goulot
      let th = 0.2;
      while (th < 1.9 && levelAt(heights(th, S), i / 10, S) > 40 * Math.sin(th) + LIP * Math.cos(th)) th += 0.02;
      S.pourAngle.push(th);
    }
    return S;
  }
  /* Hauteurs du liquide quand le flacon penche : on trie les points du flacon
     par altitude, le volume v occupe donc les plus bas. Le liquide reste horizontal. */
  function heights(th, S) {
    const { cache, samples } = S;
    const key = Math.round(th * 100);
    if (!cache[key]) { const s = Math.sin(key / 100), k = Math.cos(key / 100); cache[key] = Float32Array.from(samples, q => q[0] * s + q[1] * k).sort().reverse(); }
    return cache[key];
  }
  const levelAt = (h, v, S) => h[Math.max(0, Math.min(h.length - 1, Math.round(v * S.perDose)))];
  const NORMAL = shape(OUT, INN, 54, CAP);
  const BALL = shape('M20 8 L20 107.8 A28 28 0 1 0 40 107.8 L40 8 Z', 'M22.500 8 L22.500 110.2 A25 25 0 1 0 37.500 110.2 L37.500 8 Z', 114, 2);
  const CONE = shape('M20 8 L20 34 C20 44 17 48 15 54 L4.500 146 C2 160 8 167 16 167 L44 167 C52 167 58 160 55.500 146 L45 54 C43 48 40 44 40 34 L40 8 Z',
    'M22.500 8 L22.500 34 C22.500 45 20 49 18 55 L7.500 147 C6 157 10 162 17 162 L43 162 C50 162 54 157 52.500 147 L42 55 C40 49 37.500 45 37.500 34 L37.500 8 Z', 56, CAP);
  const shapeOf = kind => kind == null ? NORMAL : kind === 'b' ? BALL : CONE;
  const angleFor = (v, { pourAngle }) => { const x = Math.max(0, Math.min(40, v * 10)), i = Math.floor(x); return pourAngle[i] + ((pourAngle[i + 1] || pourAngle[i]) - pourAngle[i]) * (x - i); };
  // Bords gauche et droit de la surface du liquide (repère horizontal centré sur le goulot)
  function chord(th, s, y, { samples }) {
    const S = Math.sin(th), C = Math.cos(th), o = 40 * C - LIP * S; let a = 1e9, b = -1e9;
    for (const q of samples) if (Math.abs(q[0] * S + q[1] * C - y) < 2.2) { const x = q[0] * C - q[1] * S - o; if (x < a) a = x; if (x > b) b = x; }
    return a > b ? null : s > 0 ? [a, b] : [-b, -a];
  }

  /* ---------- Paillettes et étincelles ---------- */
  const TILE = 3, tiles = [];
  function glitter(i) {
    if (tiles[i]) return tiles[i];
    const cv = sheet(FW * TILE, FH * TILE), c = cv.getContext('2d'), R = rnd(50 + i);
    c.scale(TILE, TILE);
    for (let n = 0; n < 9; n++) { // voiles nacrés
      const x = 8 + R() * 44, y = 50 + R() * 112, r = 9 + R() * 14;
      c.save(); c.translate(x, y); c.rotate(-0.5 + R() * 0.5); c.scale(1.5, 0.55);
      c.fillStyle = radial(c, 0, 0, r, [[0, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
    }
    for (let n = 0; n < 260; n++) {
      const big = R() > 0.965, r = big ? 0.45 + R() * 0.35 : 0.18 + R() * 0.34, x = 7 + R() * 46, y = 40 + R() * 124;
      if (big) { c.fillStyle = radial(c, x, y, r * 3.5, [[0, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(x - 5, y - 5, 10, 10); }
      c.fillStyle = `rgba(255,${245 + R() * 10 | 0},${215 + R() * 40 | 0},${0.35 + R() * 0.6})`;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    return tiles[i] = cv;
  }
  function glint(c, x, y, r, a) {
    c.save(); c.translate(x, y); c.globalAlpha *= a == null ? 1 : a;
    c.fillStyle = radial(c, 0, 0, r * 0.8, [[0, 'rgba(255,240,190,.75)'], [1, 'rgba(255,220,130,0)']]); c.fillRect(-r, -r, 2 * r, 2 * r);
    c.fillStyle = '#fffdf0'; c.beginPath();
    for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.1 : r, t = i * Math.PI / 4; c.lineTo(Math.cos(t) * q, Math.sin(t) * q); }
    c.fill(); c.restore();
  }

  /* ---------- Flacon ----------
     lx, ly : position à l'écran du bord du goulot ; th : inclinaison ; s : côté.
     segs : bandes [couleur, volume, cachée]. o : { glow, cork, symbols, kind } (kind : voir mix.js) */
  function flask(c, k, lx, ly, th, s, segs, o) {
    o = o || {};
    const lipX = s > 0 ? 40 : 20, S = shapeOf(o.kind), OUT = S.out, INN = S.inn, plain = S === NORMAL;
    c.save(); c.translate(lx, ly); c.scale(k, k); c.rotate(th * s); c.translate(-lipX, -LIP);
    const level = () => { c.translate(lipX, LIP); c.rotate(-th * s); };
    const upright = () => { c.rotate(th * s); c.translate(-lipX, -LIP); };

    // paroi du fond
    c.fillStyle = linear(c, 4, 0, 56, 0, [[0, 'rgba(255,248,225,.3)'], [0.16, 'rgba(255,248,225,.1)'], [0.5, 'rgba(255,248,225,.05)'], [0.84, 'rgba(255,248,225,.13)'], [1, 'rgba(255,248,225,.32)']]);
    c.fill(OUT);
    if (S === CONE) { c.fillStyle = tone(COLORS[o.kind][1], 0.15, 0.24); c.fill(OUT); } // verre teinté de la couleur demandée
    if (plain) c.fillStyle = radial(c, 32, 158, 24, [[0, 'rgba(255,250,235,.22)'], [1, 'rgba(255,250,235,0)']]), c.fillRect(6, 134, 48, 29);

    if (segs.length) {
      const H = heights(th, S), lipY = 40 * Math.sin(th) + LIP * Math.cos(th), ys = [];
      let v = 0;
      segs.forEach(g => { const y0 = levelAt(H, v, S); v += g[1]; ys.push([y0 - lipY, levelAt(H, v, S) - lipY]); });
      const top = ys[ys.length - 1][1], ch = chord(th, s, top + lipY, S), ry = ch ? Math.min(4.2, (ch[1] - ch[0]) * 0.08) : 0;
      const topCol = segs[segs.length - 1][2] ? '#4a4440' : COLORS[segs[segs.length - 1][0]][1];
      const wave = (y, a) => { // limite ondulée entre deux couleurs
        const l = ch ? Math.min(ch[0], -lipX * 0.9) - 6 : -60, r = ch ? Math.max(ch[1], 54 - lipX) + 6 : 60, w = r - l;
        c.moveTo(l, y - a * 0.4); c.bezierCurveTo(l + w * 0.3, y + a * 1.5, l + w * 0.55, y + a * 1.3, l + w * 0.72, y + a * 0.2); c.quadraticCurveTo(l + w * 0.86, y - a * 0.7, r, y - a * 0.5);
        return [l, r];
      };
      c.save(); c.clip(INN); level();
      c.save(); c.beginPath(); c.rect(-300, top, 600, 600); c.clip();
      for (let i = segs.length - 1; i >= 0; i--) {
        const [y0, y1] = ys[i], hid = segs[i][2], col = hid ? '#4a4440' : COLORS[segs[i][0]][1];
        c.fillStyle = linear(c, 0, y1, 0, Math.max(y0, y1 + 1) + 2, hid ? [[0, '#5d554f'], [1, '#383330']] : [[0, tone(col, 0.2)], [0.35, col], [1, tone(col, -0.24)]]);
        if (i === segs.length - 1) c.fillRect(-300, y1, 600, 600);
        else {
          c.beginPath(); const [, r] = wave(y1, 2.6); c.lineTo(r + 200, y1); c.lineTo(r + 200, y1 + 600); c.lineTo(-300, y1 + 600); c.lineTo(-300, y1); c.fill();
          // lueur pailletée à la jonction
          for (const [w, a] of [[5, 0.1], [2.6, 0.16], [0.8, 0.4]]) { c.beginPath(); wave(y1 + 0.6, 2.6); c.strokeStyle = hid ? `rgba(255,240,215,${a * 0.5})` : tone(col, 0.65, a); c.lineWidth = w; c.stroke(); }
        }
      }
      upright();
      // volume : paillettes, bords sombres, lumière traversante
      const hidden = segs.filter(g => g[2]).length, g0 = glitter((segs[0][0] * 3 + segs.length) % 5);
      if (hidden < segs.length) { // pas de paillettes sur les couches mystère
        c.save(); level(); c.beginPath(); c.rect(-300, top, 600, (hidden ? ys[hidden - 1][1] : 300) - top); c.clip(); upright();
        c.globalAlpha = 0.95; c.drawImage(g0, 0, 0, FW, FH); c.restore();
      }
      c.fillStyle = linear(c, 7, 0, 53, 0, [[0, 'rgba(20,5,0,.42)'], [0.13, 'rgba(20,5,0,.1)'], [0.3, 'rgba(255,255,255,.16)'], [0.5, 'rgba(255,255,255,0)'], [0.82, 'rgba(20,5,0,.06)'], [1, 'rgba(20,5,0,.4)']]);
      c.fillRect(0, 0, FW, FH);
      c.save(); c.globalCompositeOperation = 'lighter'; c.translate(37, 128); c.rotate(-0.5); c.scale(0.55, 1.2);
      c.fillStyle = radial(c, 0, 0, 30, [[0, 'rgba(255,235,190,.26)'], [1, 'rgba(255,235,190,0)']]); c.fillRect(-32, -32, 64, 64); c.restore();
      level();
      c.restore();
      // symboles et couches mystère
      if (th < 0.05) {
        let u = 0;
        c.font = '800 18px Vollkorn, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        segs.forEach(g => {
          const mark = g[2] ? '?' : o.symbols && S !== CONE ? COLORS[g[0]][2] : '';
          if (mark && g[1] > 0.6) {
            const dark = !g[2] && DARK_MARK.includes(g[0]);
            for (let d = 0, m = Math.max(1, Math.round(g[1])); d < m; d++) {
              const y = (levelAt(H, u + d, S) + levelAt(H, u + d + 1, S)) / 2 - lipY + 2.5;
              c.fillStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.45)'; c.fillText(mark, 30 - lipX, y + 0.8);
              c.fillStyle = g[2] ? '#f0d9a8' : dark ? 'rgba(45,22,5,.78)' : 'rgba(255,255,255,.92)'; c.fillText(mark, 30 - lipX, y);
              if (g[2] && d) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-60, levelAt(H, u + d, S) - lipY, 120, 1); }
            }
          }
          u += g[1];
        });
      }
      // surface du liquide
      if (ch && ry > 0.4) {
        const x = (ch[0] + ch[1]) / 2, rx = (ch[1] - ch[0]) / 2 + 1.4;
        c.beginPath(); c.ellipse(x, top, rx, ry, 0, 0, 7);
        c.fillStyle = linear(c, x - rx, 0, x + rx, 0, [[0, tone(topCol, -0.1)], [0.35, tone(topCol, 0.42)], [1, tone(topCol, 0.08)]]); c.fill();
        c.strokeStyle = tone(topCol, 0.7, 0.85); c.lineWidth = 0.9; c.stroke();
      }
      c.restore();
    }

    // paroi avant : contours, socle épais, reflets
    if (o.glow) { c.save(); c.shadowColor = '#ffc94a'; c.shadowBlur = 12 * k * (o.dpr || 1); c.strokeStyle = '#ffd977'; c.lineWidth = 3.6; c.stroke(OUT); c.stroke(OUT); c.restore(); }
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = 'rgba(40,24,12,.35)'; c.lineWidth = 3.2; c.stroke(OUT);
    c.strokeStyle = o.glow ? '#ffe9b0' : linear(c, 4, 0, 56, 0, [[0, 'rgba(255,253,244,.95)'], [0.5, 'rgba(226,230,222,.7)'], [1, 'rgba(240,240,230,.85)']]); c.lineWidth = 1.7; c.stroke(OUT);
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 0.7; c.stroke(INN);
    if (plain) {
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(30, 156, 21, 6.5, 0, 0.35, 2.6); c.stroke();
    c.fillStyle = linear(c, 0, 58, 0, 150, [[0, 'rgba(255,255,255,.8)'], [0.4, 'rgba(255,255,255,.42)'], [1, 'rgba(255,255,255,.08)']]);
    c.beginPath(); c.roundRect(10, 58, 4.6, 88, 2.3); c.fill();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.roundRect(16.5, 62, 1.4, 60, 0.7); c.fill();
    c.fillStyle = linear(c, 0, 66, 0, 150, [[0, 'rgba(255,255,255,.05)'], [0.6, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,.1)']]);
    c.beginPath(); c.roundRect(48.2, 66, 2.2, 82, 1.1); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(11, 51); c.quadraticCurveTo(14, 44, 21, 39); c.stroke();
    } else if (S === BALL) ballShine(c); else label(c, COLORS[o.kind], o.symbols, DARK_MARK.includes(o.kind));
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(24.5, 13); c.lineTo(24.5, 27); c.stroke();

    if (o.cork != null) cork(c, o.cork);
    // bague du goulot
    c.fillStyle = linear(c, 17, 0, 43, 0, [[0, 'rgba(255,255,250,.75)'], [0.3, 'rgba(255,255,250,.35)'], [0.7, 'rgba(230,232,225,.3)'], [1, 'rgba(255,255,250,.65)']]);
    c.beginPath(); c.moveTo(17, 5.5); c.quadraticCurveTo(15.5, 9, 18.5, 11); c.quadraticCurveTo(30, 15.5, 41.5, 11); c.quadraticCurveTo(44.5, 9, 43, 5.5);
    if (o.cork == null) c.ellipse(30, 5.5, 13, 3.7, 0, 0, Math.PI, true); else c.ellipse(30, 5.5, 13, 3.7, 0, 0, Math.PI);
    c.fill();
    c.strokeStyle = o.glow ? '#ffe08a' : 'rgba(255,255,250,.9)'; c.lineWidth = 1.2; c.stroke();
    c.lineWidth = 1.3; c.beginPath(); c.ellipse(30, 5.5, 13, 3.7, 0, o.cork == null ? 0 : 0.05, o.cork == null ? 7 : Math.PI - 0.05); c.stroke();
    if (o.cork === 1) { glint(c, 44, 5, 8); glint(c, 11, 62, 6, 0.9); glint(c, 47, 146, 5, 0.8); }
    c.restore();
  }

  // Reflets du ballon et son anneau de laiton
  function ballShine(c) {
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3.4; c.beginPath(); c.arc(30, 134, 21.5, 3.25, 4.25); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(30, 134, 22, -0.3, 0.9); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(24.5, 34); c.lineTo(24.5, 100); c.stroke();
    const brass = [[0, '#7a4615'], [0.25, '#ffe7a6'], [0.6, '#c98c36'], [1, '#6b3f12']];
    c.fillStyle = linear(c, 12, 0, 48, 0, brass); c.beginPath(); c.moveTo(15, 156); c.quadraticCurveTo(30, 164, 45, 156); c.lineTo(48, 166); c.quadraticCurveTo(30, 172, 12, 166); c.fill();
    c.strokeStyle = 'rgba(60,30,5,.7)'; c.lineWidth = 0.8; c.stroke();
    c.fillStyle = linear(c, 17, 0, 43, 0, brass); c.beginPath(); c.roundRect(18, 100, 24, 6, 2.5); c.fill(); c.stroke();
  }
  // Étiquette de parchemin : une goutte de la couleur demandée
  function label(c, col, symbols, dark) {
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(19.5, 64); c.lineTo(15, 98); c.stroke();
    c.fillStyle = 'rgba(30,12,0,.35)'; c.beginPath(); c.roundRect(14, 103, 34, 40, 3); c.fill();
    c.fillStyle = linear(c, 13, 101, 47, 141, [[0, '#fdf1d0'], [0.6, '#f0d9a9'], [1, '#d6b273']]); c.beginPath(); c.roundRect(13, 101, 34, 40, 3); c.fill();
    c.strokeStyle = '#8a5a26'; c.lineWidth = 1.1; c.stroke(); c.strokeStyle = 'rgba(138,90,38,.5)'; c.lineWidth = 0.7; c.strokeRect(15.5, 103.5, 29, 35);
    c.beginPath(); c.moveTo(30, 105.5); c.bezierCurveTo(33, 112, 41, 118, 41, 126); c.arc(30, 126, 11, 0, Math.PI); c.bezierCurveTo(19, 118, 27, 112, 30, 105.5);
    c.fillStyle = linear(c, 20, 108, 40, 138, [[0, tone(col[1], 0.25)], [0.45, col[1]], [1, tone(col[1], -0.25)]]); c.fill(); c.strokeStyle = 'rgba(58,31,11,.85)'; c.lineWidth = 1.2; c.stroke();
    if (symbols) { c.font = '800 15px Vollkorn, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = dark ? 'rgba(45,22,5,.85)' : '#fff'; c.fillText(col[2], 30, 127.5); }
    else { c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(25.5, 123, 2, 4, 0.4, 0, 7); c.fill(); }
  }

  function cork(c, t) {
    c.save(); c.translate(0, -26 * (1 - t)); c.globalAlpha = t;
    const body = [[0, '#7a4a22'], [0.25, '#d39a5c'], [0.6, '#b97d42'], [1, '#6f421d']];
    c.fillStyle = linear(c, 22, 0, 38, 0, body); c.globalAlpha = 0.75 * t; c.fillRect(22, 4, 16, 14); c.globalAlpha = t;
    c.fillStyle = linear(c, 19, 0, 41, 0, body); c.beginPath(); c.moveTo(18.5, -9); c.lineTo(20.5, 6); c.quadraticCurveTo(30, 10, 39.5, 6); c.lineTo(41.5, -9); c.fill();
    c.fillStyle = '#e0ad70'; c.beginPath(); c.ellipse(30, -9, 11.5, 3.6, 0, 0, 7); c.fill(); c.strokeStyle = '#8a5629'; c.lineWidth = 0.7; c.stroke();
    const R = rnd(9); c.fillStyle = 'rgba(80,42,14,.55)';
    for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(21 + R() * 18, -11 + R() * 17, 0.4 + R() * 0.8, 0.3 + R() * 0.4, R() * 3, 0, 7); c.fill(); }
    c.restore();
  }

  // Filet de liquide, de (x0, y0) jusqu'à la surface (x, y)
  function stream(c, k, x0, y0, x, y, color, now) {
    const col = COLORS[color][1], w = Math.sin(now / 70) * 0.8 * k;
    const path = d => { c.beginPath(); c.moveTo(x0 + d, y0); c.quadraticCurveTo(x + d, y0 + 2 * k, x + d, y0 + 16 * k); c.bezierCurveTo(x + d + w, y0 + (y - y0) * 0.4, x + d - w, y0 + (y - y0) * 0.7, x + d, y); c.stroke(); };
    c.save(); c.lineCap = 'round';
    c.strokeStyle = tone(col, -0.3); c.lineWidth = 6.6 * k; path(0);
    c.strokeStyle = tone(col, 0.08); c.lineWidth = 5 * k; path(0);
    c.strokeStyle = tone(col, 0.65, 0.85); c.lineWidth = 1.4 * k; path(-1.3 * k);
    c.strokeStyle = tone(col, 0.8, 0.8); c.lineWidth = 1 * k;
    for (const r of [6, 11]) { c.beginPath(); c.ellipse(x, y, (r + Math.sin(now / 60) * 1.2) * k, r * 0.2 * k, 0, 0, 7); c.stroke(); }
    const R = rnd(Math.floor(now / 70));
    for (let i = 0; i < 6; i++) { c.fillStyle = tone(col, 0.45); c.beginPath(); c.arc(x + (R() - 0.5) * 26 * k, y - R() * 11 * k, (0.6 + R()) * k, 0, 7); c.fill(); }
    for (let i = 0; i < 3; i++) glint(c, x + (R() - 0.5) * 34 * k, y0 + R() * (y - y0) * 0.6, (2 + R() * 4) * k, 0.8);
    c.restore();
  }

  /* Ombre et tache de lumière colorée au pied d'un flacon. (x, y) : centre du socle.
     Les couches mystère ne donnent aucune couleur, pour ne pas trahir l'énigme. */
  function caustic(c, k, x, y, segs, long) {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = radial(c, 0, 0, 1, [[0, 'rgba(15,5,0,.6)'], [1, 'rgba(15,5,0,0)']]);
    c.save(); c.scale(36, 8); c.fillStyle = radial(c, 0, 0, 1, [[0, 'rgba(15,5,0,.75)'], [0.6, 'rgba(15,5,0,.45)'], [1, 'rgba(15,5,0,0)']]); c.fillRect(-1, -1, 2, 2); c.restore();
    c.transform(1, 0, 0.75, 1, 0, 0);
    const len = long ? 78 : 26;
    c.fillStyle = linear(c, 0, 0, 0, len, [[0, 'rgba(18,7,0,.5)'], [1, 'rgba(18,7,0,0)']]);
    c.beginPath(); c.moveTo(-25, 0); c.lineTo(25, 0); c.lineTo(20, len); c.lineTo(-20, len); c.fill();
    const seen = segs.filter(g => !g[2]).slice(0, 3);
    seen.forEach((g, i) => {
      const col = COLORS[g[0]][1], cy = long ? 14 + i * 19 : 5 + i * 4;
      c.save(); c.translate((i % 2 ? 5 : -3), cy); c.rotate(-0.15); c.scale(long ? 21 : 22, long ? 15 : 7);
      c.fillStyle = radial(c, 0, 0, 1, [[0, tone(col, 0.6, 0.95)], [0.25, tone(col, 0.25, 0.75)], [0.6, tone(col, 0.1, 0.35)], [1, tone(col, 0, 0)]]); c.fillRect(-1, -1, 2, 2); c.restore();
    });
    c.restore();
  }

  /* ---------- Bois et décor ---------- */
  // Planche : morceau de texture étiré, puis ombre ou lumière par-dessus
  function plank(c, x, y, w, h, seed, shade, vertical) {
    if (w <= 0 || h <= 0) return;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#7a4a26'; c.fillRect(x, y, w, h);
    if (wood.naturalWidth) {
      const R = rnd(seed), sh = 90 + R() * 60, sy = R() * (512 - sh), sw = 520, sx = R() * (1024 - sw);
      if (vertical) { c.save(); c.translate(x + w, y); c.rotate(Math.PI / 2); c.drawImage(wood, sx, sy, sw, sh, 0, 0, h, w); c.restore(); }
      else c.drawImage(wood, sx, sy, sw, sh, x, y, w, h);
    }
    if (shade) { c.fillStyle = shade; c.fillRect(x, y, w, h); }
    c.restore();
  }

  // Mur et rayons : peints en petit puis agrandis. Chaque rayon est un empilement, pour des bords doux
  function wall(c, w, h, tint) {
    const W = 320, H = Math.max(24, Math.round(W * h / w)), cv = sheet(W, H), d = cv.getContext('2d');
    d.fillStyle = linear(d, 0, 0, W, H * 0.8, [[0, '#8f7c50'], [0.38, '#544631'], [0.75, '#2b231b'], [1, '#1b1511']]); d.fillRect(0, 0, W, H);
    if (tint) { d.globalAlpha = 0.42; d.fillStyle = linear(d, 0, 0, W, H, [[0, tint[0]], [1, tint[1]]]); d.fillRect(0, 0, W, H); d.globalAlpha = 1; }
    d.globalCompositeOperation = 'lighter';
    d.fillStyle = radial(d, 0, 0, W * 0.95, [[0, 'rgba(255,222,150,.5)'], [0.4, 'rgba(255,205,120,.17)'], [1, 'rgba(255,200,110,0)']]); d.fillRect(0, 0, W, H);
    for (const [a, sp, al] of [[0.2, 0.07, 0.16], [0.42, 0.1, 0.24], [0.66, 0.05, 0.16], [0.86, 0.11, 0.22], [1.12, 0.07, 0.14]]) {
      const L = Math.hypot(W, H) * 1.1;
      d.fillStyle = radial(d, -4, -6, L, [[0, `rgba(255,232,170,${al * 0.085})`], [0.55, `rgba(255,220,150,${al * 0.06})`], [1, 'rgba(255,220,150,0)']]);
      for (let m = 1.5; m > 0.1; m -= 0.1) { d.beginPath(); d.moveTo(-4, -6); d.lineTo(-4 + Math.cos(a - sp * m) * L, -6 + Math.sin(a - sp * m) * L); d.lineTo(-4 + Math.cos(a + sp * m) * L, -6 + Math.sin(a + sp * m) * L); d.fill(); }
    }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    // deux réductions de moitié : elles effacent la trame des dégradés avant l'agrandissement
    let small = cv;
    for (let i = 0; i < 2; i++) { const n = sheet(small.width / 2, small.height / 2), e = n.getContext('2d'); e.imageSmoothingEnabled = true; e.drawImage(small, 0, 0, n.width, n.height); small = n; }
    c.drawImage(small, 0, 0, w, h);
    const R = rnd(3); // poussières dans la lumière
    for (let i = 0; i < 70; i++) { const x = Math.pow(R(), 1.4) * w, y = R() * h, r = 0.5 + R() * 1.4; c.fillStyle = `rgba(255,238,190,${0.12 + R() * 0.4})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  }

  /* Décor plein écran. o : { tint, table (y du fond de la table), front (y du bord avant),
     shelves : [{ x, w, y }], k } */
  function backdrop(cv, o) {
    const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1), c = cv.getContext('2d');
    cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    wall(c, w, h, o.tint);
    if (o.table == null) return;
    const k = o.k || 1, { table, front } = o;

    // montants du râtelier
    const sh = o.shelves || [];
    if (sh.length) {
      const a = sh[0], pw = 13 * k, y0 = a.y - 74 * k;
      for (const x of [Math.max(-pw * 0.3, a.x - pw * 0.4), Math.min(w - pw * 0.7, a.x + a.w - pw * 0.6)]) {
        c.fillStyle = 'rgba(10,4,0,.35)'; c.fillRect(x + 5 * k, y0 + 6 * k, pw, table - y0);
        plank(c, x, y0, pw, table - y0 + 14 * k, 31 + Math.round(x > w / 2), linear(c, x, 0, x + pw, 0, [[0, 'rgba(255,215,150,.28)'], [0.25, 'rgba(60,30,10,.05)'], [1, 'rgba(25,8,0,.6)']]), true);
        c.fillStyle = 'rgba(255,220,160,.35)'; c.fillRect(x, y0, pw, 1.5 * k);
      }
    }

    // table : planches de plus en plus larges vers l'avant
    const D = front - table; let y = table;
    for (const [i, f] of [0.13, 0.3, 0.56, 1].entries()) {
      const y1 = table + D * f;
      plank(c, -20, y, w + 40, y1 - y, 11 + i * 5, null);
      c.fillStyle = 'rgba(25,9,0,.65)'; c.fillRect(0, y1 - 1.6, w, 1.6); c.fillStyle = 'rgba(255,214,150,.2)'; c.fillRect(0, y1, w, 1);
      y = y1;
    }
    c.fillStyle = linear(c, 0, table, 0, front, [[0, 'rgba(20,8,0,.62)'], [0.3, 'rgba(20,8,0,.22)'], [1, 'rgba(20,8,0,.1)']]); c.fillRect(0, table, w, D);
    c.fillStyle = linear(c, 0, 0, w, 0, [[0, 'rgba(255,205,120,.2)'], [0.45, 'rgba(255,190,100,.04)'], [1, 'rgba(15,5,0,.5)']]); c.fillRect(0, table, w, D);
    c.save(); c.beginPath(); c.rect(0, table, w, D); c.clip(); c.globalCompositeOperation = 'lighter'; // traînées de soleil
    for (let i = 0; i < 6; i++) { const x = w * (-0.25 + i * 0.22), z = w * 0.055; c.fillStyle = 'rgba(255,190,100,.13)'; c.beginPath(); c.moveTo(x, table); c.lineTo(x + z, table); c.lineTo(x + z * 1.7 + D * 0.9, front); c.lineTo(x + D * 0.9, front); c.fill(); }
    c.restore();
    // chant avant de la table
    plank(c, -10, front, w + 20, h - front, 77, linear(c, 0, front, 0, Math.max(h, front + 1), [[0, 'rgba(30,11,2,.45)'], [1, 'rgba(20,7,0,.82)']]));
    c.fillStyle = 'rgba(255,216,150,.55)'; c.fillRect(0, front - 1.5, w, 1.8);
    c.fillStyle = linear(c, 0, front, 0, front + 9, [[0, 'rgba(12,3,0,.6)'], [1, 'rgba(12,3,0,0)']]); c.fillRect(0, front + 0.5, w, 9);

    // tablettes
    sh.forEach((r, i) => {
      const t = r.y - 11 * k, m = r.y + 7 * k, b = r.y + 18 * k;
      c.fillStyle = linear(c, 0, b, 0, b + 22 * k, [[0, 'rgba(8,3,0,.55)'], [1, 'rgba(8,3,0,0)']]); c.fillRect(r.x + 3 * k, b, r.w - 4 * k, 22 * k);
      plank(c, r.x, t, r.w, m - t, 41 + i * 3, linear(c, r.x, 0, r.x + r.w, 0, [[0, 'rgba(255,214,140,.22)'], [1, 'rgba(20,7,0,.4)']]));
      plank(c, r.x, m, r.w, b - m, 61 + i * 3, linear(c, 0, m, 0, b, [[0, 'rgba(40,16,4,.25)'], [1, 'rgba(20,7,0,.68)']]));
      c.fillStyle = 'rgba(255,220,160,.6)'; c.fillRect(r.x, m - 0.8, r.w, 1.5);
      c.fillStyle = 'rgba(255,220,160,.2)'; c.fillRect(r.x, t, r.w, 1);
    });
  }

  root.Art = { COLORS, DARK_MARK, FW, FH, LIP, angleFor: (v, kind) => angleFor(v, shapeOf(kind)),
    surface: (v, kind) => levelAt(heights(0, shapeOf(kind)), v, shapeOf(kind)), // hauteur de v doses, flacon droit
    flask, stream, caustic, glint, backdrop, sheet, onReady };
})(this);
