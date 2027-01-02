/* Monde vert : les plantes. Jeu 1 : soigner trois plantes en lisant leurs signes. Jeu 2 : amener la lumière avec des miroirs. */
(function () {
  'use strict';
  const rng = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;

  /* ---------- Jeu 1 : la serre ---------- eau et lum : 1 peu, 2 moyen, 3 beaucoup */
  const PL = [
    { id: 'cactus', name: 'Cactus', eau: 1, lum: 3, say: 'Je viens du désert. Je garde l’eau dans mon gros ventre.' },
    { id: 'fougere', name: 'Fougère', eau: 3, lum: 1, say: 'Je pousse au pied des grands arbres, là où c’est sombre et humide.' },
    { id: 'tournesol', name: 'Tournesol', eau: 2, lum: 3, say: 'J’adore le soleil ! Et je bois normalement, ni trop, ni trop peu.' },
  ];
  const signe = (p, s) => s.eau > p.eau ? 'noye' : s.eau < p.eau ? 'sec' : s.lum > p.lum ? 'brule' : s.lum < p.lum ? 'pale' : 'ok';
  const SIGNE = { noye: 'Mes racines se noient…', sec: 'Je me dessèche…', brule: 'Ouille, un coup de soleil !', pale: 'Je suis toute pâle, je cherche la lumière…', ok: 'Je me sens trop bien !' };
  const TEINTE = { noye: ['#b9b04a', '#98903a'], sec: ['#b08a4e', '#8f6d3a'], brule: ['#8fae55', '#a5683a'], pale: ['#cfe0a0', '#b4c982'], ok: ['#5cb85f', '#3f8f4f'], debut: ['#8fae6a', '#74924f'] };
  function plante(id, st) {
    const [a, b] = TEINTE[st], ok = st === 'ok', droop = st === 'noye' || st === 'sec' ? 1 : 0, s = ok ? 1.12 : st === 'pale' ? 1.02 : 0.9; let g = '';
    if (id === 'cactus') g = `<path d="M38 128V${74 + droop * 8}a12 12 0 0 1 24 0V128z" fill="${a}"/><path d="M38 104h-8a8 8 0 0 1-8-8v-${droop ? 4 : 12}" fill="none" stroke="${a}" stroke-width="11" stroke-linecap="round"/><path d="M62 96h8a8 8 0 0 0 8-8v-${droop ? 2 : 14}" fill="none" stroke="${a}" stroke-width="11" stroke-linecap="round"/><path d="M45 78v46M55 78v46" stroke="${b}" stroke-width="2.500" stroke-dasharray="3 5"/>${ok ? '<g fill="#ef8fb0"><circle cx="44" cy="60" r="6"/><circle cx="56" cy="60" r="6"/><circle cx="50" cy="54" r="6"/></g><circle cx="50" cy="59" r="4" fill="#f7c443"/>' : ''}`;
    if (id === 'fougere') { for (let i = -3; i <= 3; i++) { const A = i * (droop ? 31 : 21), L = 58 - Math.abs(i) * 4; let l = ''; for (let k = 1; k < 7; k++) { const y = 128 - k * L / 6.5, r = 11 - k * 1.3; l += `<ellipse cx="${50 - r * 0.8}" cy="${y}" rx="${r}" ry="3.600" transform="rotate(24 ${50 - r * 0.8} ${y})"/><ellipse cx="${50 + r * 0.8}" cy="${y}" rx="${r}" ry="3.600" transform="rotate(-24 ${50 + r * 0.8} ${y})"/>`; } g += `<g transform="rotate(${A} 50 128)" fill="${i % 2 ? a : b}"><path d="M50 128V${128 - L}" stroke="${b}" stroke-width="2.500"/>${l}</g>`; } }
    if (id === 'tournesol') { const y = ok ? 44 : 66, x = droop ? 68 : 50; g = `<path d="M50 128Q50 ${y + 20} ${x} ${y}" fill="none" stroke="${b}" stroke-width="5.500"/><path d="M50 108q-22-${droop ? -2 : 16}-28-${droop ? -12 : 4} 14 16 28 8zM50 98q22-${droop ? -2 : 16} 28-${droop ? -12 : 4}-14 16-28 8z" fill="${a}"/><g transform="translate(${x} ${y})${droop ? ' rotate(50)' : ''}">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="0" cy="-${ok ? 17 : 13}" rx="5" ry="${ok ? 10 : 7}" fill="${ok ? '#f7c443' : st === 'sec' || st === 'noye' ? '#c9a04a' : '#e9cf72'}" transform="rotate(${i * 30})"/>`).join('')}<circle r="${ok ? 12 : 10}" fill="#7a4d2c"/></g>`; }
    const face = ok ? '<path d="M38 148q4-5 8 0M54 148q4-5 8 0" /><path d="M43 155q7 7 14 0"/>' : st === 'debut' ? '<path d="M42 146v3M58 146v3M44 157h12"/>' : '<path d="M42 146v3M58 146v3"/><path d="M43 159q7-7 14 0"/>';
    return `<svg viewBox="0 0 100 176" class="pot ${st}"><g transform="translate(50 128) scale(${s}) translate(-50 -128)">${g}${st === 'brule' ? '<g fill="#a5683a"><circle cx="45" cy="92" r="4"/><circle cx="57" cy="106" r="3.500"/><circle cx="52" cy="80" r="3"/></g>' : ''}</g><path d="M22 126h56v12H22z" fill="#e88a5f"/><path d="M26 138h48l-7 34H33z" fill="#d9704a"/><g fill="none" stroke="#4d2419" stroke-width="3" stroke-linecap="round">${face}</g></svg>`;
  }
  function serre(root, api) {
    const st = PL.map(() => ({ eau: 2, lum: 2, v: 'debut' })); let busy = false, tries = 0; st[0].eau = 3; st[1].lum = 3; st[2].eau = 1;
    root.classList.add('serre'); root.innerHTML = `<div class="vitres" aria-hidden="true"></div><div class="jour" aria-hidden="true"></div><div class="pots"></div><button class="btn main">Attendre une semaine</button>`;
    const box = root.querySelector('.pots'), go = root.querySelector('.btn');
    const dots = (n, ic) => [1, 2, 3].map(i => `<span class="${i <= n ? 'on' : ''}">${Art.ico(ic)}</span>`).join('');
    const MOT = ['', 'un peu', 'moyen', 'beaucoup'];
    const draw = () => { box.innerHTML = PL.map((p, i) => `<div class="plant"><div class="avis ${st[i].v}">${st[i].v === 'debut' ? p.say : SIGNE[st[i].v]}</div>${plante(p.id, st[i].v)}<b>${p.name}</b><button class="dose eau" data-i="${i}" data-k="eau" aria-label="Eau pour ${p.name} : ${MOT[st[i].eau]}">${dots(st[i].eau, 'drop')}</button><button class="dose lum" data-i="${i}" data-k="lum" aria-label="Lumière pour ${p.name} : ${MOT[st[i].lum]}">${dots(st[i].lum, 'sun')}</button></div>`).join(''); };
    box.onclick = e => { const b = e.target.closest('.dose'); if (!b || busy) return; const s = st[b.dataset.i], k = b.dataset.k; s[k] = s[k] % 3 + 1; Sound.fx(k === 'eau' ? 'water' : 'tap'); b.innerHTML = dots(s[k], k === 'eau' ? 'drop' : 'sun'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/:.*/, ': ' + MOT[s[k]])); };
    go.onclick = () => {
      if (busy) return; busy = true; go.disabled = true; root.classList.add('temps'); Sound.fx('whoosh');
      setTimeout(() => { root.classList.remove('temps'); tries++; PL.forEach((p, i) => { st[i].v = signe(p, st[i]); }); draw(); const n = st.filter(s => s.v === 'ok').length; Sound.fx(n ? 'good' : 'soft'); if (n === 3) { api.say('Toutes les trois sont en pleine forme ! Tu as su lire leurs signes.', 'joie'); setTimeout(api.win, 2300); return; } api.say(n ? `${n === 1 ? 'Une plante va' : 'Deux plantes vont'} bien ! Lis ce que disent les autres, et change <b>une seule chose</b> à la fois.` : 'Regarde-les bien : leurs feuilles racontent ce qui ne va pas.', n ? '' : 'pense'); busy = false; go.disabled = false; }, 1500);
    };
    draw(); api.say('Ces trois plantes font la tête. Touche les gouttes et les soleils pour régler, puis attends une semaine.');
    return { stop() { }, hint(n) { const i = st.findIndex((s, j) => signe(PL[j], s) !== 'ok'); if (i < 0) return 'Tout est bien réglé. Laisse passer une semaine !'; const p = PL[i]; if (n === 1) return 'Pense à l’endroit d’où vient chaque plante. Est-ce qu’il y pleut ? Est-ce qu’il y fait sombre ?'; if (n === 2) return st[i].eau !== p.eau ? `${p.name} : il faudrait ${st[i].eau > p.eau ? 'moins' : 'plus'} d’<b>eau</b>.` : `${p.name} : il faudrait ${st[i].lum > p.lum ? 'moins' : 'plus'} de <b>lumière</b>.`; st[i].eau = p.eau; st[i].lum = p.lum; draw(); return `J’ai réglé une plante pour toi : ${p.name}. À toi pour la suite !`; }, solve() { PL.forEach((p, i) => { st[i].eau = p.eau; st[i].lum = p.lum; }); go.onclick(); } };
  }

  /* ---------- Jeu 2 : les miroirs ---------- m : 0 = / et 1 = \ */
  const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // est, sud, ouest, nord
  const bounce = (d, m) => m ? [1, 0, 3, 2][d] : [3, 2, 1, 0][d];
  function make(seed, W, H, nm, nf, decoy, rocks) {
    const r = rng(seed), R = n => Math.floor(r() * n);
    for (let a = 0; a < 4000; a++) {
      const g = Array.from({ length: H }, () => Array(W).fill(null)), used = new Set(), x0 = R(W); let x = x0, y = -1, d = 1, ok = true; const free = [], sol = {};
      for (let k = 0; k <= nm && ok; k++) {
        const n = 1 + R(k === nm ? 2 : Math.max(W, H) - 2); for (let i = 0; i < n; i++) { x += DIR[d][0]; y += DIR[d][1]; if (x < 0 || y < 0 || x >= W || y >= H || used.has(x + y * W)) { ok = false; break; } used.add(x + y * W); if (i < n - 1) free.push([x, y]); } if (!ok) break;
        if (k === nm) { g[y][x] = { f: 1 }; break; } const m = R(2); g[y][x] = { m }; sol[x + y * W] = m; d = bounce(d, m);
      }
      if (!ok || free.length < nf - 1) continue; for (let i = 1; i < nf; i++) { const [a1, b1] = free.splice(R(free.length), 1)[0]; g[b1][a1] = { f: 1 }; }
      const off = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!used.has(i + j * W)) off.push([i, j]); if (off.length < decoy + rocks) continue;
      for (let i = 0; i < decoy + rocks; i++) { const [p, q] = off.splice(R(off.length), 1)[0]; g[q][p] = i < decoy ? { m: R(2) } : { r: 1 }; }
      const keys = Object.keys(sol); keys.forEach((k, i) => { const c = g[k / W | 0][k % W]; if (i === 0 || r() < 0.65) c.m = 1 - c.m; }); const L = { g, W, H, x0, sol }; if (!trace(L).ok) return L;
    }
  }
  function trace(L) { let x = L.x0, y = -1, d = 1; const p = [[x, y]], lit = new Set(); let n = 0; for (let i = 0; i < 90; i++) { x += DIR[d][0]; y += DIR[d][1]; const c = L.g[y] && L.g[y][x]; if (c === undefined) { p.push([x - DIR[d][0] * 0.5, y - DIR[d][1] * 0.5]); break; } if (c && c.r) { p.push([x - DIR[d][0] * 0.4, y - DIR[d][1] * 0.4]); break; } p.push([x, y]); if (c && c.f) lit.add(x + y * L.W); if (c && c.m !== undefined) d = bounce(d, c.m); } L.g.forEach(r => r.forEach(c => { if (c && c.f) n++; })); return { p, lit, ok: lit.size === n }; }
  const NIV = [[11, 5, 5, 2, 1, 1, 2], [23, 5, 6, 4, 2, 2, 2], [37, 6, 6, 5, 2, 3, 3]], DUR = [[58, 6, 7, 7, 3, 4, 3], [91, 7, 7, 9, 4, 4, 3]];
  function miroirs(root, api, opts) {
    const set = opts.hard ? DUR : NIV; let k = 0, L, done = false, timer = 0; root.classList.add('grotte'); const box = document.createElement('div'); box.className = 'plateau'; root.appendChild(box);
    const S = 50, fleur = on => on ? `<g class="eclot">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-11" rx="7" ry="10" fill="#ef8fb0" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#f7c443"/></g>` : '<path d="M0 17V2" stroke="#4f9e57" stroke-width="4"/><path d="M-7 2q0-15 7-15t7 15q-7 6-14 0z" fill="#8a6f86"/>';
    function draw() {
      const t = trace(L), P = t.p.map(q => `${q[0] * S + 25} ${q[1] * S + 25}`).join('L'); let s = '';
      L.g.forEach((r, y) => r.forEach((c, x) => { s += `<rect x="${x * S + 2}" y="${y * S + 2}" width="46" height="46" rx="9" fill="${(x + y) % 2 ? '#27523f' : '#2c5b46'}"/>`; if (c && c.r) s += `<path d="M${x * S + 8} ${y * S + 41}l5-22 12-10 14 7 4 25z" fill="#77817a"/><path d="M${x * S + 13} ${y * S + 19}l12-10 14 7-13 6z" fill="#95a098"/>`; }));
      s += `<path class="rayon large" d="M${P}"/><path class="rayon" d="M${P}"/>`;
      L.g.forEach((r, y) => r.forEach((c, x) => { if (!c || c.r) return; const q = `translate(${x * S + 25} ${y * S + 25})`; if (c.f) s += `<g transform="${q}">${fleur(t.lit.has(x + y * L.W))}</g>`; else s += `<g class="mir" data-x="${x}" data-y="${y}" role="button" aria-label="Miroir" transform="${q}"><rect x="-25" y="-25" width="50" height="50" fill="transparent"/><circle r="21" fill="#173b2c"/><g style="transform:rotate(${c.m ? 45 : -45}deg)" class="lame"><rect x="-19" y="-4.500" width="38" height="9" rx="4.500" fill="#d8f2f7" stroke="#7fb4c4" stroke-width="2"/></g></g>`; }));
      box.innerHTML = `<svg viewBox="-4 -40 ${L.W * S + 8} ${L.H * S + 44}"><g transform="translate(${L.x0 * S + 25} -22)"><circle r="13" fill="#ffd166"/><g stroke="#ffd166" stroke-width="4" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0-18v-5" transform="rotate(${a})"/>`).join('')}</g></g>${s}</svg>`;
      if (t.ok && !done) { done = true; Sound.fx('good'); api.say(k + 1 < set.length ? 'Ouverte ! La lumière fait tout le chemin.' : 'Le jardin se réveille, tout entier !', 'joie'); timer = setTimeout(() => { if (k + 1 < set.length) load(k + 1); else api.win(); }, 1700); }
    }
    box.addEventListener('click', e => { const m = e.target.closest('.mir'); if (!m || done) return; const c = L.g[m.dataset.y][m.dataset.x]; c.m = 1 - c.m; Sound.fx('clic'); draw(); });
    function load(i) { k = i; done = false; L = make(...set[i]); api.part(i, set.length); api.say(['La grotte est toute noire. Touche les <b>miroirs</b> pour les tourner et guider le soleil jusqu’à la fleur.', 'Deux fleurs, un seul rayon : il doit passer par les deux.', 'Attention : certains miroirs ne servent à rien !'][opts.hard ? 2 : i]); draw(); }
    const wrong = () => Object.keys(L.sol).map(Number).filter(q => L.g[q / L.W | 0][q % L.W].m !== L.sol[q]);
    load(0);
    return { stop() { clearTimeout(timer); }, hint(n) { if (done) return 'C’est gagné, regarde !'; if (n === 1) return 'Pars du soleil et suis le rayon avec ton doigt. Le premier miroir qui l’envoie dans un mur est à tourner.'; const w = wrong(); if (n === 2) return w.length > 1 ? `Il reste ${w.length} miroirs à tourner. On peut aussi partir de la <b>fleur</b> et remonter vers le soleil.` : 'Il ne reste qu’un seul miroir à tourner !'; if (w.length) { const q = w[0]; L.g[q / L.W | 0][q % L.W].m = L.sol[q]; Sound.fx('clic'); draw(); } return 'Hop, j’ai tourné un miroir pour toi.'; }, solve() { if (done) return; wrong().forEach(q => { L.g[q / L.W | 0][q % L.W].m = L.sol[q]; }); draw(); } };
  }

  const mission = {
    title: 'La serre qui fait la tête', teinte: ['#62b866', '#1b4a38'], format: 'Expérimenter', pitch: 'Soigne trois plantes grognons, puis guide la lumière au fond d’une grotte.',
    steps: [
      { t: 'dit', l: [['oups', 'J’ai voulu m’occuper des plantes du labo. J’ai donné la même chose à toutes… et elles boudent.'], ['pense', 'Je crois que chacune a ses goûts. Mais une plante, ça ne parle pas. Enfin… pas avec des mots.']] },
      { t: 'concept', id: 'besoins', draw: 'besoins', title: 'Chaque plante a ses goûts', text: 'Une plante a besoin d’<b>eau</b> et de <b>lumière</b>, mais pas toujours autant. Tout dépend de l’endroit d’où elle vient. Une plante ne parle pas : ce sont ses feuilles qui racontent ce qui ne va pas.' },
      { t: 'jeu', f: serre, name: 'Trois plantes grognons' },
      { t: 'fait', id: 'saule', draw: 'saule', title: 'Un arbre est surtout fait d’air !', text: 'Il y a 400 ans, un savant a planté un petit saule dans un pot. Cinq ans plus tard, l’arbre avait pris <b>74 kilos</b>… et la terre n’avait presque rien perdu !', plus: 'Où a-t-il trouvé sa matière ? Dans l’eau et dans l’air. Avec la lumière du soleil, les feuilles transforment l’eau et un gaz de l’air en sucre, puis en bois. Ça s’appelle la photosynthèse.' },
      { t: 'dit', l: [['', 'Sans lumière, pas de repas pour les plantes.'], ['oh', 'Justement, j’ai trouvé des fleurs endormies au fond d’une grotte ! Il faut leur apporter du soleil.']] },
      { t: 'concept', id: 'lumiere', draw: 'lumiere', title: 'La lumière va tout droit', text: 'La lumière voyage toujours <b>en ligne droite</b>. Quand elle touche un miroir, elle rebondit, comme une balle contre un mur. Si tu penches le miroir autrement, elle part dans une autre direction.' },
      { t: 'jeu', f: miroirs, name: 'La grotte aux miroirs' },
      { t: 'fait', id: 'dionee', photo: 'dionee', alt: 'Une dionée attrape-mouche ouverte, avec ses petits poils', title: 'Une plante qui compte jusqu’à deux', text: 'La dionée attrape des insectes. Vois-tu les petits poils au milieu du piège ? Si on en touche un, rien ne se passe. Si on en touche <b>deux fois</b> en vingt secondes environ, clac !', plus: 'Ça lui évite de se fermer pour une goutte de pluie. Elle mange des insectes parce qu’elle pousse dans une terre très pauvre.' },
    ],
    bonus: { f: miroirs, opts: { hard: true }, name: 'Le grand jardin endormi', text: 'Deux grandes grottes, avec trois puis quatre fleurs.', concept: { id: 'detour', draw: 'detour', title: 'Prendre le chemin à l’envers', text: 'La lumière peut rebondir sur beaucoup de miroirs à la suite. Quand le chemin est long, les savants ont une astuce : partir <b>de l’arrivée</b> et remonter vers le départ. Les deux bouts finissent par se rejoindre !' } },
    real: { title: 'La graine dans le placard', draw: 'vraiGraines', text: 'Mets quelques lentilles sur du coton mouillé, dans deux petits verres. Pose l’un près d’une fenêtre, l’autre dans un placard tout noir. Laquelle sera la plus grande dans une semaine ? Fais ton pari !', answer: 'Souvent, c’est celle du placard ! Elle s’étire à toute vitesse pour chercher la lumière. Mais elle est pâle et toute molle. Celle de la fenêtre est plus petite, verte et solide.' },
    asks: [
      ['Une plante peut-elle vivre sans terre ?', 'Oui ! Il lui faut de l’eau, des sels minéraux, de l’air et de la lumière. Des astronautes ont déjà mangé de la salade cultivée sans terre de jardin, dans la Station spatiale.'],
      ['Pourquoi les feuilles sont vertes ?', 'La lumière du soleil contient toutes les couleurs. La feuille utilise surtout le rouge et le bleu pour se nourrir. Le vert lui sert moins : elle en renvoie une partie, et c’est lui que tu vois.'],
      ['Quel est le plus vieil arbre du monde ?', 'Un pin de Californie surnommé Mathusalem a plus de 4 800 ans. Il poussait déjà quand les Égyptiens ont construit la grande pyramide ! L’endroit exact est gardé secret pour le protéger.'],
    ],
    quiz: [
      ['besoins', 'Pourquoi ne faut-il pas arroser un cactus autant qu’une fougère ?', ['Ses racines se noieraient', 'Il deviendrait bleu', 'Il pousserait trop vite'], 'Il vient du désert et garde l’eau dans son gros ventre.'],
      ['besoins', 'Dans la serre, que manquait-il à une plante toute pâle ?', ['De la lumière', 'De l’eau', 'De la musique'], 'Sans assez de lumière, les feuilles perdent leur beau vert.'],
      ['saule', 'D’où vient surtout la matière d’un arbre ?', ['De l’eau et de l’air', 'De la terre', 'Des vers de terre'], 'Le petit saule a pris 74 kilos, et la terre presque rien perdu !'],
      ['saule', 'Comment s’appelle la « cuisine » des feuilles avec la lumière ?', ['La photosynthèse', 'La photographie', 'La gravité'], 'Elles transforment l’eau et un gaz de l’air en sucre.'],
      ['lumiere', 'Comment voyage la lumière ?', ['En ligne droite', 'En zigzag', 'En rond'], 'C’est pour cela qu’il fallait des miroirs pour tourner dans la grotte.'],
      ['dionee', 'Combien de fois faut-il toucher les poils de la dionée pour que le piège se ferme ?', ['Deux fois', 'Une fois', 'Dix fois'], 'Elle évite ainsi de se fermer pour une goutte de pluie.'],
      ['detour', 'Quelle astuce aide à trouver un long chemin ?', ['Partir de l’arrivée', 'Aller plus vite', 'Fermer les yeux'], 'On remonte vers le départ, et les deux bouts se rejoignent.'],
    ],
  };
  if (typeof module !== 'undefined') module.exports = { make, trace, NIV, DUR, PL, signe, mission }; else Mondes.add('bio', mission);
})();
