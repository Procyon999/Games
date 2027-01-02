/* Monde bleu, mission 2 : la Lune et les planètes. Jeu 1 : les phases de la Lune. Jeu 2 : ranger les planètes. Défi : phases cachées et éclipses. */
(function () {
  'use strict';
  const TAU = Math.PI * 2, DEG = Math.PI / 180, ecart = (a, b) => ((a - b + 540) % 360 + 360) % 360 - 180;

  /* ---------- Jeu 1 : le manège de la Lune ---------- e : angle entre la Lune et le Soleil, vu de la Terre. 0 nouvelle lune, 180 pleine lune */
  const LUNES = [
    { e: 180, n: 'Pleine lune', txt: 'Fais tourner la <b>Lune</b> autour de la Terre avec ton doigt. Il faut la voir toute ronde !' },
    { e: 90, n: 'Premier quartier', txt: 'Maintenant une moitié de Lune, éclairée <b>à droite</b>.' },
    { e: 270, n: 'Dernier quartier', txt: 'L’autre moitié ! Regarde bien de quel côté vient la lumière.' },
    { e: 45, n: 'Premier croissant', txt: 'Un fin croissant, comme on en voit le soir après le coucher du soleil.' },
  ];
  const CACHE = [
    { e: 135, n: 'Lune bossue', txt: 'Cette fois, la vue est cachée tant que tu tiens la Lune. <b>Imagine</b>, puis lâche !' },
    { e: 315, n: 'Dernier croissant', txt: 'Un fin croissant éclairé à gauche. Où faut-il mettre la Lune ?' },
    { e: 0, n: 'Éclipse de Soleil', sol: 1, txt: 'Il fait nuit en plein jour ! La Lune cache le Soleil. Où est-elle ?' },
    { e: 180, n: 'Éclipse de Lune', rouge: 1, txt: 'La Lune est toute rouge : elle traverse l’<b>ombre de la Terre</b>. Trouve sa place.' },
  ];
  const juge = (L, e) => { const d = Math.abs(ecart(e, L.e)); return d <= (L.sol || L.rouge ? 11 : 14) ? 'ok' : !L.sol && !L.rouge && Math.abs(ecart(e, -L.e)) <= 20 ? 'cote' : (1 - Math.cos(e * DEG)) < (1 - Math.cos(L.e * DEG)) ? 'plus' : 'moins'; };
  function lune(root, api, opts) {
    const o = Art.toile(root), set = opts.hard ? CACHE : LUNES, W = 100, H = 130, cx = 50, cy = 88, R = 29; let k = 0, L, e = 25, held = false, done = false, fin = 0, essai = false, aide = false, but = null;
    const load = i => { k = i; L = set[i]; done = essai = aide = false; but = null; if (i) e = (e + 60) % 360; if (juge(L, e) === 'ok') e += 90; api.part(i, set.length); api.say(L.txt); };
    const disque = (x, px, py, r, ang, l) => {
      x.save(); x.translate(px, py); if (l && l.sol) { const g = x.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 1.7); g.addColorStop(0, '#ffe9a8'); g.addColorStop(1, 'rgba(255,209,102,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * 1.7, 0, TAU); x.fill(); x.fillStyle = '#0b1420'; x.beginPath(); x.arc(0, 0, r * 0.92, 0, TAU); x.fill(); x.restore(); return; }
      x.fillStyle = '#2a3a52'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); ang = ((ang % 360) + 360) % 360; if (ang > 180) { x.scale(-1, 1); ang = 360 - ang; } const c = Math.cos(ang * DEG); x.fillStyle = l && l.rouge ? '#c4553a' : '#fff3d0'; x.beginPath(); x.arc(0, 0, r, -TAU / 4, TAU / 4); x.ellipse(0, 0, Math.abs(c) * r, r, 0, TAU / 4, -TAU / 4, c > 0); x.fill();
      x.fillStyle = 'rgba(120,100,70,.16)'; [[-0.3, -0.3, 0.22], [0.25, 0.2, 0.28], [-0.2, 0.45, 0.14], [0.4, -0.4, 0.13]].forEach(q => { x.beginPath(); x.arc(q[0] * r, q[1] * r, q[2] * r, 0, TAU); x.fill(); }); x.restore();
    };
    const pos = p => { e = (Math.atan2(p.y - cy, cx - p.x) / DEG + 360) % 360; };
    function check() { essai = true; const j = juge(L, e); if (j === 'ok') { done = true; but = L.e; fin = 2.2; Sound.fx('good'); api.say(L.sol ? 'Pile entre les deux ! Son ombre tombe sur la Terre.' : L.rouge ? 'Oui ! La Terre est juste entre le Soleil et la Lune.' : ['C’est elle ! On voit toute sa moitié éclairée.', 'Parfait. C’est le <b>premier quartier</b>.', 'Bravo, c’est le <b>dernier quartier</b>.', 'Quel joli croissant !'][k], 'joie'); return; } Sound.fx('soft'); api.say(j === 'cote' ? 'La forme est bonne, mais la lumière est du <b>mauvais côté</b>. Et si tu allais en face ?' : L.sol ? 'Pour cacher le Soleil, il faut se mettre juste devant…' : L.rouge ? 'L’ombre de la Terre part à l’opposé du Soleil. Suis-la.' : j === 'plus' ? 'Il faut voir un <b>plus grand</b> morceau éclairé.' : 'On voit trop de lumière. Il en faut <b>moins</b>.', 'pense'); }
    o.c.onpointerdown = ev => { if (done) return; const p = o.at(ev); if (p.y < 44) return; held = true; o.c.setPointerCapture(ev.pointerId); pos(p); }; o.c.onpointermove = ev => { if (held && !done) pos(o.at(ev)); }; o.c.onpointerup = ev => { if (!held) return; held = false; pos(o.at(ev)); check(); }; o.c.onpointercancel = () => { held = false; };
    const stop = Art.boucle((dt, t) => {
      o.rep(W, H); const { x } = o; if (!o.w || !L) return; if (but !== null) e += ecart(but, e) * Math.min(1, dt * 6);
      x.textAlign = 'center'; x.font = '700 4.6px Andika'; x.fillStyle = '#ffd166'; x.fillText(L.n, 27, 42.5); x.fillStyle = '#cfe3f2'; x.fillText('Vu de la Terre', 74, 42.5);
      x.strokeStyle = '#ffd166'; x.lineWidth = 0.8; x.setLineDash([2, 2]); x.beginPath(); x.arc(27, 19, 17, 0, TAU); x.stroke(); x.setLineDash([]); disque(x, 27, 19, 13.5, L.e, L);
      const cache = opts.hard && (held || !essai); if (cache) { x.fillStyle = '#1d3550'; x.beginPath(); x.arc(74, 19, 13.5, 0, TAU); x.fill(); x.fillStyle = '#8fb4d0'; x.font = '400 15px Lilita'; x.fillText('?', 74, 24.5); } else disque(x, 74, 19, 13.5, e, done && (L.sol || L.rouge) ? L : null);
      // vue de dessus : Soleil à gauche, Terre au centre
      const g = x.createRadialGradient(-12, cy, 6, -12, cy, 40); g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.45, '#ffd166'); g.addColorStop(0.5, 'rgba(255,209,102,.3)'); g.addColorStop(1, 'rgba(255,209,102,0)'); x.fillStyle = g; x.beginPath(); x.arc(-12, cy, 40, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(255,209,102,.4)'; x.lineWidth = 0.8; for (let i = -2; i <= 2; i++) { const a = (t * 9 + i * 3.3 + 20) % 14; x.beginPath(); for (let q = 12 + a; q < 96; q += 14) { if (Math.abs(i) < 2 && q > 42 && Math.abs(i * 12) < 9) continue; x.moveTo(q, cy + i * 12); x.lineTo(q + 6, cy + i * 12); } x.stroke(); }
      x.fillStyle = 'rgba(4,10,20,.5)'; x.beginPath(); x.moveTo(cx, cy - 8.5); x.lineTo(100, cy - 6.5); x.lineTo(100, cy + 6.5); x.lineTo(cx, cy + 8.5); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.setLineDash([1.5, 2.5]); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.stroke(); x.setLineDash([]); const boule = (px, py, r, c, s) => { x.fillStyle = s; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(px, py, r, TAU / 4, -TAU / 4); x.fill(); };
      const mx = cx - Math.cos(e * DEG) * R, my = cy + Math.sin(e * DEG) * R; x.strokeStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(mx, my); x.stroke(); boule(cx, cy, 8.5, '#4a93d4', '#1f4468'); x.fillStyle = 'rgba(98,184,102,.85)'; x.beginPath(); x.ellipse(cx - 3, cy - 2, 3, 2, 0.5, 0, TAU); x.ellipse(cx + 2.5, cy + 3, 2.6, 1.7, -0.4, 0, TAU); x.fill();
      if (aide) { const a = L.e * DEG, q = 1 + Math.sin(t * 5) * 0.1; x.strokeStyle = '#ffd166'; x.lineWidth = 1; x.beginPath(); x.arc(cx - Math.cos(a) * R, cy + Math.sin(a) * R, 8.5 * q, 0, TAU); x.stroke(); }
      if (!held && !done && !essai) { x.strokeStyle = `rgba(255,255,255,${0.5 + Math.sin(t * 4) * 0.3})`; x.lineWidth = 0.8; x.beginPath(); x.arc(mx, my, 8, 0, TAU); x.stroke(); } boule(mx, my, held ? 6.6 : 5.6, L.rouge && done ? '#c4553a' : '#fff3d0', L.rouge && done ? '#7a2f20' : '#3a4a62');
      if (fin > 0) { fin -= dt; if (fin <= 0) { if (k + 1 < set.length) load(k + 1); else api.win(); } }
    });
    load(0);
    return { stop, hint(n) { if (done) return 'C’est gagné, regarde !'; if (n === 1) return 'Le Soleil éclaire toujours le côté <b>gauche</b> de la Lune, ici. Demande-toi ce qu’on en voit depuis la Terre.'; if (n === 2) return L.sol ? 'Une éclipse de Soleil : Soleil, Lune, Terre, dans cet ordre, bien alignés.' : Math.abs(ecart(L.e, 180)) < 60 ? 'Cherche du côté opposé au Soleil : de là, on voit presque toute la partie éclairée.' : Math.abs(ecart(L.e, 0)) < 60 ? 'Cherche du côté du Soleil : on ne voit presque que sa partie sombre.' : 'Cherche à mi-chemin : ni du côté du Soleil, ni à l’opposé.'; aide = true; return 'J’ai dessiné un cercle là où il faut la poser.'; }, solve() { if (done) return; e = L.e; check(); }, etat: () => ({ k, e, done }) };
  }

  /* ---------- Jeu 2 : le grand rangement ---------- o : rang depuis le Soleil */
  const PL = [
    { n: 'Mercure', o: 1, r: 4, c: '#b9b2a8', d: 'Je suis la <b>plus proche</b> du Soleil, et la plus petite. Mon année ne dure que 88 jours !' }, { n: 'Vénus', o: 2, r: 5.6, c: '#efc98a', d: 'Mes nuages épais gardent la chaleur : 460 degrés ! Mes voisines sont <b>Mercure et la Terre</b>.' },
    { n: 'Terre', o: 3, r: 5.9, c: '#4aa3e0', d: 'J’ai de l’eau liquide, et toi ! Je suis entre <b>Vénus et Mars</b>.' }, { n: 'Mars', o: 4, r: 4.7, c: '#e2603f', d: 'Je suis rouge de rouille, et il fait <b>plus froid chez moi que sur Terre</b>.' },
    { n: 'Jupiter', o: 5, r: 10, c: '#e0b088', d: 'Je suis la <b>plus grosse</b> de toutes. On me croise juste après Mars.' }, { n: 'Saturne', o: 6, r: 8, c: '#f0d590', d: 'Mes anneaux sont faits de glace et de cailloux. Mes voisines : <b>Jupiter et Uranus</b>.' },
    { n: 'Uranus', o: 7, r: 6.6, c: '#9fe0e6', d: 'Je tourne couchée sur le côté. Je suis entre <b>Saturne et Neptune</b>.' }, { n: 'Neptune', o: 8, r: 6.4, c: '#4a6fd8', d: 'Chez moi, le Soleil n’est qu’un tout petit point. Je suis la <b>plus lointaine</b> : 165 ans pour faire un tour !' },
  ];
  const planete = (p, r) => `${p.n === 'Saturne' ? `<ellipse rx="${r * 1.7}" ry="${r * 0.42}" fill="none" stroke="#fff3dc" stroke-width="1.600" transform="rotate(-14)"/>` : ''}<circle r="${r}" fill="${p.c}"/>${p.n === 'Terre' ? `<path d="M-3-2q2-3 4-1t-1 3-3-2zM1 2q2-1 3 0t-2 2z" fill="#62b866"/>` : p.n === 'Jupiter' ? `<path d="M-9.400-3.500H9.400M-9.800 2H9.800" stroke="#b97f58" stroke-width="1.800"/><ellipse cx="4" cy="5" rx="2.400" ry="1.500" fill="#c9502f"/>` : ''}<path d="M0 ${-r}a${r} ${r} 0 0 1 0 ${2 * r}a${r * 1.3} ${r * 1.3} 0 0 0 0-${2 * r}z" fill="#000" opacity=".22"/>${p.n === 'Saturne' ? `<path d="M${-r * 1.66} 3.300A${r * 1.7} ${r * 0.42} -14 0 0 ${r * 1.64}-3.500" fill="none" stroke="#fff3dc" stroke-width="1.600"/>` : ''}`;
  function planetes(root, api) {
    root.innerHTML = '<svg viewBox="0 0 100 130" class="jeu-svg"></svg>'; const svg = root.firstChild; let k = 0, set, place, fixe, won = false, tm = 0, libre = [];
    const SL = [[33, 27], [65, 42], [34, 60], [68, 77]], tray = i => [14 + i * 24, 106], ORD = [[2, 0, 3, 1], [1, 3, 0, 2]];
    const load = i => { k = i; set = PL.slice(i * 4, i * 4 + 4); place = [-1, -1, -1, -1]; fixe = [0, 0, 0, 0]; won = false; api.part(i, 2); api.say(i ? 'Après Mars, voici les quatre <b>géantes</b>. Range-les aussi, de la plus proche à la plus lointaine.' : 'Touche une planète pour l’écouter, puis glisse-la sur son chemin autour du Soleil.'); draw(); };
    const draw = () => { svg.innerHTML = `<circle cx="50" cy="-22" r="40" fill="#ffd166" opacity=".16"/><circle cx="50" cy="-22" r="32" fill="#ffd166"/><text x="50" y="5.500" class="lab" style="fill:#7a4a00">Soleil</text>${SL.map(([x, y], i) => { const r = Math.hypot(x - 50, y + 22); return `<circle cx="50" cy="-22" r="${r}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".7"/><circle cx="${x}" cy="${y}" r="7" fill="#0b2036" stroke="${fixe[i] ? '#8fe08a' : '#ffd166'}" stroke-width=".8" stroke-dasharray="${fixe[i] ? '' : '2 1.600'}"/><text x="${x < 50 ? x - 15 : x + 15}" y="${y + 2}" class="lab" style="fill:#fff">${fixe[i] ? set[i].n : i + 1 + k * 4}</text>`; }).join('')}<rect x="1" y="92" width="98" height="35" rx="6" fill="#0b2036"/>${ORD[k].map((p, t) => { const s = place.indexOf(p), q = s < 0 ? tray(t) : SL[s]; return `<g class="pion${s >= 0 && fixe[s] ? ' fixe' : ''}" data-k="${p}" transform="translate(${q[0]} ${q[1]})"><circle r="12" fill="transparent"/>${planete(set[p], set[p].r)}${s < 0 ? `<text y="17" class="lab" style="fill:#cfe3f2">${set[p].n}</text>` : ''}</g>`; }).join('')}`; };
    Art.glisser(svg, '.pion', { prend(g) { const p = +g.dataset.k, s = place.indexOf(p); if (won || (s >= 0 && fixe[s])) return false; Sound.fx('clic'); api.say(`« ${set[p].d} »`); if (s >= 0) place[s] = -1; }, pose(g, p) { const j = +g.dataset.k; let b = -1, d = 15; if (p) SL.forEach((q, i) => { const r = Math.hypot(q[0] - p.x, q[1] - p.y); if (r < d && !fixe[i]) { d = r; b = i; } }); if (b >= 0) { place[b] = j; Sound.fx('brick'); } draw(); if (place.every(q => q >= 0)) check(); } });
    function check() { const n = place.filter((p, i) => p === i).length; if (n === 4) { won = true; fixe = [1, 1, 1, 1]; draw(); Sound.fx('good'); api.say(k ? 'Les huit planètes sont à leur place. Quel système !' : 'Mercure, Vénus, Terre, Mars : toutes en roche, toutes près du Soleil.', 'joie'); tm = setTimeout(() => k ? api.win() : load(1), 2800); return; } place.forEach((p, i) => { if (p === i) fixe[i] = 1; else place[i] = -1; }); Sound.fx('soft'); api.say(n === 1 ? 'Une planète est à la bonne place, je la garde. Réécoute les autres !' : n ? `${n} planètes sont à la bonne place, je les garde. Réécoute les autres !` : 'Aucune n’est à sa place. Réécoute bien ce qu’elles disent de leurs voisines.', 'pense'); setTimeout(draw, 350); }
    load(0);
    return { stop() { clearTimeout(tm); }, hint(n) { if (won) return 'C’est gagné, regarde !'; const i = fixe.indexOf(0); if (n === 1) return 'Touche chaque planète. Commence par celle qui donne un <b>gros indice</b> : la plus proche, ou la plus lointaine.'; if (n === 2) return `Celle qui va sur le chemin ${i + 1 + k * 4}, c’est <b>${set[i].n}</b>.`; const s = place.indexOf(i); if (s >= 0) place[s] = -1; place[i] = i; fixe[i] = 1; draw(); if (place.every(q => q >= 0)) check(); return `J’ai posé ${set[i].n}. À toi pour les autres !`; }, solve() { if (won) return; place = [0, 1, 2, 3]; check(); } };
  }

  const mission = {
    title: 'Le bal du ciel', teinte: ['#4aa3e0', '#12365c'], format: 'Observer et ranger', pitch: 'Pourquoi la Lune change-t-elle de forme ? Et où vont les huit planètes ?',
    steps: [
      { t: 'dit', l: [['oh', 'Capitaine ! Hier, la Lune était ronde. Ce soir, il en manque un bout !'], ['oups', 'Quelqu’un l’a mangée ? Pourtant, je n’ai trouvé aucune miette.'], ['joie', 'Viens, on va se mettre <b>au-dessus</b> de la Terre pour comprendre.']] },
      { t: 'concept', id: 'phases', draw: 'phases', title: 'La Lune n’a pas de lampe', text: 'La Lune ne brille pas toute seule : le Soleil l’éclaire. Il en éclaire toujours <b>une moitié</b>. Mais depuis la Terre, on voit un plus ou moins grand morceau de cette moitié.' },
      { t: 'jeu', f: lune, name: 'Le manège de la Lune' },
      { t: 'fait', id: 'mois', draw: 'mois', title: 'La Lune a inventé les mois', text: 'D’une pleine lune à la suivante, il se passe environ <b>29 jours et demi</b>. C’est presque un mois, et ce n’est pas un hasard : les premiers calendriers suivaient la Lune !', plus: 'La Lune nous montre toujours le même côté, car elle tourne sur elle-même exactement au même rythme qu’autour de nous. Personne n’avait vu l’autre côté avant 1959, quand une sonde l’a photographié.' },
      { t: 'dit', l: [['oups', 'J’ai voulu faire le ménage dans mes cartes du ciel… et j’ai mélangé toutes les planètes.'], ['', 'Elles se souviennent de leurs voisines. Écoute-les bien !']] },
      { t: 'concept', id: 'systeme', draw: 'systeme', title: 'Huit planètes, deux familles', text: 'Huit planètes tournent autour du Soleil. Les quatre plus proches sont <b>petites et en roche</b>. Les quatre autres sont des <b>géantes</b>, faites surtout de gaz et de glaces. Plus on s’éloigne, plus il fait froid.' },
      { t: 'jeu', f: planetes, name: 'Le grand rangement' },
      { t: 'fait', id: 'annee', draw: 'annee', title: 'Quel âge aurais-tu sur Mercure ?', text: 'Une année, c’est le temps qu’il faut à une planète pour faire <b>un tour du Soleil</b>. Sur Mercure, elle dure 88 jours. Un enfant de 10 ans y aurait déjà fêté 41 anniversaires !', plus: 'Sur Neptune, c’est l’inverse : une année dure 165 ans. On a découvert cette planète en 1846, et elle n’a fini son premier tour depuis ce jour-là qu’en 2011. Personne n’y fêterait son premier anniversaire !' },
    ],
    bonus: { f: lune, opts: { hard: true }, name: 'Lune cachée', text: 'Trouver la place de la Lune sans la voir, et provoquer deux éclipses.', concept: { id: 'eclipse', draw: 'eclipse', title: 'Trois boules bien alignées', text: 'Quand la Lune passe juste entre le Soleil et nous, elle le cache : c’est une <b>éclipse de Soleil</b>. Quand c’est la Terre qui est au milieu, son ombre tombe sur la Lune : c’est une <b>éclipse de Lune</b>. Cela n’arrive pas chaque mois, car le chemin de la Lune est un peu penché.' } },
    real: { title: 'La Lune dans ta chambre', draw: 'vraiLampe', text: 'Dans une pièce sombre, allume une seule lampe : c’est le Soleil. Tiens une balle claire à bout de bras, un peu au-dessus de ta tête : c’est la Lune. Ta tête est la Terre. Tourne lentement sur toi-même en regardant la balle. Que vois-tu ?', answer: 'La partie éclairée grandit, devient toute ronde quand la lampe est dans ton dos, puis rétrécit. Tu viens de faire un mois entier !' },
    asks: [
      ['Pourquoi Pluton n’est plus une planète ?', 'On a découvert d’autres petits mondes qui lui ressemblent, dans la même région. En 2006, les astronomes ont créé une nouvelle famille pour eux : les planètes naines. Pluton n’a pas changé, c’est notre classement qui a changé !'],
      ['Y a-t-il du bruit dans l’espace ?', 'Non. Le son a besoin d’air, d’eau ou d’une matière pour voyager. Dans le vide, une énorme explosion serait totalement silencieuse. Les films trichent !'],
      ['Pourquoi les étoiles disparaissent-elles le jour ?', 'Elles sont toujours là ! Mais l’air éclairé par le Soleil devient si lumineux qu’il les cache. Sur la Lune, où il n’y a pas d’air, le ciel reste noir même en plein jour.'],
    ],
    quiz: [
      ['phases', 'D’où vient la lumière de la Lune ?', ['Du Soleil', 'D’un feu à l’intérieur', 'Des étoiles'], 'La Lune est une boule de roche sombre. Elle renvoie la lumière du Soleil.'],
      ['phases', 'Dans le manège, où était la Lune quand on la voyait toute ronde ?', ['À l’opposé du Soleil', 'Juste devant le Soleil', 'Cachée derrière le Soleil'], 'De là, on voit toute la moitié éclairée.'],
      ['mois', 'Combien de temps sépare deux pleines lunes ?', ['Environ 29 jours', 'Une semaine', 'Un an'], 'C’est presque un mois : nos calendriers viennent de là.'],
      ['systeme', 'Comment sont les quatre planètes les plus proches du Soleil ?', ['Petites et en roche', 'Géantes et en gaz', 'Toutes couvertes de glace'], 'Mercure, Vénus, la Terre et Mars sont les planètes de roche.'],
      ['systeme', 'Quelle planète se trouve entre Vénus et Mars ?', ['La Terre', 'Jupiter', 'Mercure'], 'Nous sommes la troisième planète en partant du Soleil.'],
      ['annee', 'Qu’est-ce qu’une année, pour une planète ?', ['Un tour du Soleil', 'Un tour sur elle-même', 'Douze pleines lunes'], 'Un tour sur elle-même, c’est un jour. Un tour du Soleil, c’est une année.'],
      ['eclipse', 'Pendant une éclipse de Soleil, qui est au milieu ?', ['La Lune', 'La Terre', 'Le Soleil'], 'La Lune passe devant le Soleil et nous le cache.'],
    ],
  };
  if (typeof module !== 'undefined') module.exports = { LUNES, CACHE, juge, PL, mission }; else Mondes.add('techno', mission);
})();
