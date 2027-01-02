/* Monde rouge : l'enquête. Jeu 1 : lampe spéciale. Jeu 2 : trouver le coupable. Jeu 3 : code secret. Défi : qui ment ?
   L'affaire est tirée au sort à chaque partie : rejouer donne un autre coupable. */
(function () {
  'use strict';
  const R = n => Math.floor(Math.random() * n), pick = a => a[R(a.length)], mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NAMES = ['Zibou', 'Plok', 'Nuki', 'Glup', 'Farfa', 'Tiko', 'Bozz', 'Mimo', 'Kwak', 'Ronfl', 'Pixou', 'Dagda'], COL = ['#62b866', '#f7c443', '#4aa3e0', '#ef8fb0', '#a679dd', '#f4774e', '#2a9d94', '#c9d46a', '#8fc9ee'], MOT = ['uni', 'pois', 'rayures'];

  /* Habitants : e yeux, p pieds, m motif, a antennes, c couleur */
  let uid = 0;
  function alien(q, mood) {
    const id = 'al' + uid++, ex = { 1: [50], 2: [39, 61], 3: [31, 50, 69] }[q.e], er = { 1: 15, 2: 11, 3: 9 }[q.e], fx = { 2: [38, 62], 3: [30, 50, 70], 4: [25, 42, 58, 75] }[q.p];
    const pat = q.m === 1 ? '<circle cx="30" cy="76" r="6"/><circle cx="48" cy="84" r="5"/><circle cx="68" cy="74" r="6.500"/><circle cx="24" cy="56" r="4"/><circle cx="76" cy="54" r="4.500"/><circle cx="58" cy="94" r="4"/>' : q.m === 2 ? '<path d="M10 70h80v6H10zM10 83h80v6H10zM10 30h80v5H10z"/>' : '';
    return `<svg viewBox="0 0 100 118" class="alien"><defs><clipPath id="${id}"><path d="M18 96V58a32 36 0 0 1 64 0v38a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8z"/></clipPath></defs>
      ${(q.a === 1 ? [0] : q.a === 2 ? [-1, 1] : []).map(s => `<path d="M${50 + s * 12} 26Q${50 + s * 14} 14 ${50 + s * 20} 8" stroke="${q.c}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${50 + s * 20}" cy="8" r="6.500" fill="#fff3dc"/>`).join('')}
      ${fx.map(x => `<ellipse cx="${x}" cy="109" rx="8" ry="7" fill="#26404f"/>`).join('')}<g clip-path="url(#${id})"><rect width="100" height="118" fill="${q.c}"/><g fill="#1b2b38" opacity=".38">${pat}</g><path d="M18 20h10v90H18z" fill="#fff" opacity=".16"/></g>
      ${ex.map(x => `<circle cx="${x}" cy="52" r="${er}" fill="#fff"/><circle cx="${x + 1}" cy="53" r="${er * 0.5}" fill="#123"/><circle cx="${x + 3}" cy="50" r="${er * 0.18}" fill="#fff"/>`).join('')}<path d="${mood === 'oups' ? 'M42 76q8-7 16 0' : 'M41 72q9 8 18 0'}" fill="none" stroke="#123" stroke-width="3.500" stroke-linecap="round"/></svg>`;
  }

  /* ---------- Une affaire ---------- 9 suspects ; trois indices en laissent 2 ou 3, le témoignage n'en laisse qu'un */
  const TEMOIN = [['Il a <b>plus d’antennes que d’yeux</b>.', q => q.a > q.e], ['Il a <b>autant d’antennes que d’yeux</b>.', q => q.a === q.e], ['Il a <b>moins d’antennes que d’yeux</b>.', q => q.a < q.e], ['Il n’a <b>aucune antenne</b>.', q => q.a === 0], ['Ses pieds et ses antennes font <b>5 en tout</b>.', q => q.p + q.a === 5], ['Ses pieds et ses antennes font <b>4 en tout</b>.', q => q.p + q.a === 4]];
  function affaire() {
    for (;;) {
      const pool = []; for (let e = 1; e < 4; e++) for (let p = 2; p < 5; p++) for (let m = 0; m < 3; m++) for (let a = 0; a < 3; a++) pool.push({ e, p, m, a });
      const k = pick(pool), same = mix(pool.filter(q => q !== k && q.e === k.e && q.p === k.p && q.m === k.m)), near = mix(pool.filter(q => [q.e === k.e, q.p === k.p, q.m === k.m].filter(Boolean).length === 2)), far = mix(pool.filter(q => [q.e === k.e, q.p === k.p, q.m === k.m].filter(Boolean).length === 1));
      const list = [k, ...same.slice(0, 1 + R(2)), ...near.slice(0, 4)]; list.push(...far.slice(0, 9 - list.length)); if (list.length < 9) continue;
      const left = list.filter(q => q.e === k.e && q.p === k.p && q.m === k.m), t = mix(TEMOIN).find(t => t[1](k) && left.filter(t[1]).length === 1); if (!t) continue;
      if (![q => q.e === k.e, q => q.p === k.p, q => q.m === k.m].every(f => list.some(q => !f(q)))) continue;
      const n = mix(NAMES), c = mix(COL), all = mix(list).map((q, i) => Object.assign({}, q, { n: n[i], c: c[i], k: q === k })); return { all, k: all.find(q => q.k), t };
    }
  }
  let cas = null;
  const PAT = { 0: '', 1: '<g fill="#1b2b38" opacity=".55"><circle cx="-6" cy="-3" r="2.600"/><circle cx="5" cy="-5" r="2.600"/><circle cx="1" cy="5" r="2.600"/><circle cx="10" cy="4" r="2.600"/></g>', 2: '<path d="M-14-6h30v3.500h-30zM-14 2h30v3.500h-30z" fill="#1b2b38" opacity=".55"/>' };
  const INDICE = {
    pas: k => `<g>${{ 2: [-8, 8], 3: [-14, 0, 14], 4: [-21, -7, 7, 21] }[k.p].map(x => `<ellipse cx="${x}" cy="0" rx="5" ry="8"/>`).join('')}</g>`,
    lunettes: k => `<g fill="none" stroke-width="3">${{ 1: [0], 2: [-10, 10], 3: [-19, 0, 19] }[k.e].map(x => `<circle cx="${x}" r="8.500"/>`).join('')}<path d="M${{ 1: -9, 2: -19, 3: -28 }[k.e]} 0l-7-6M${{ 1: 9, 2: 19, 3: 28 }[k.e]} 0l7-6"/></g>`,
    tissu: k => `<path d="M-15-10l8 2 7-3 9 3 8-2-2 9 3 9-9 2-8-2-9 3-7-3 2-9z"/>${PAT[k.m]}`,
    doigt: () => '<g fill="none" stroke-width="2"><ellipse rx="12" ry="15"/><ellipse rx="8" ry="11"/><ellipse rx="4.500" ry="7"/><path d="M0-3v7"/></g>',
  };
  const DIT = { pas: k => `Des traces : le voleur a <b>${k.p} pieds</b>.`, lunettes: k => `Des lunettes perdues : il a <b>${k.e} ${k.e > 1 ? 'yeux' : 'œil'}</b>.`, tissu: k => `Un bout de peau qui a mué : elle est <b>${['toute unie', 'à pois', 'à rayures'][k.m]}</b>.`, doigt: () => 'Une empreinte de doigt ! Je la garde, j’ai quelque chose à te raconter là-dessus.' };

  /* ---------- Jeu 1 : la lampe ---------- */
  function lampe(root, api) {
    cas = affaire(); const k = cas.k, W = 300, H = 380, lieux = mix([[62, 338], [236, 344], [232, 92], [60, 176], [150, 268], [246, 214]]), ids = ['pas', 'lunettes', 'tissu', 'doigt'], ou = ids.map((n, i) => ({ n, x: lieux[i][0], y: lieux[i][1], r: R(40) - 20, ok: false })); let x = 150, y = 190, big = 54, on = true, done = false;
    root.classList.add('nuit');
    root.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="scene"><defs><radialGradient id="lg"><stop offset="0" stop-color="#fff"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="lm"><rect width="${W}" height="${H}" fill="#000"/><circle class="rond" r="${big}" fill="url(#lg)"/></mask></defs>
      <g id="piece"><rect width="300" height="300" fill="#6b3f4c"/><path d="M0 300h300v80H0z" fill="#4a2c38"/><g stroke="#3b222d" stroke-width="2">${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${i * 50} 300l${(i - 3) * 26} 80"/>`).join('')}<path d="M0 334h300"/></g><rect x="28" y="36" width="92" height="84" rx="8" fill="#22384c"/><circle cx="92" cy="62" r="13" fill="#ffe9c2"/><path d="M74 36v84M28 78h92" stroke="#8a5a3c" stroke-width="6"/><rect x="28" y="36" width="92" height="84" rx="8" fill="none" stroke="#8a5a3c" stroke-width="8"/>
      <path d="M170 60h116v8H170zM170 126h116v8H170z" fill="#8a5a3c"/><g><rect x="182" y="34" width="18" height="26" rx="4" fill="#62b866"/><rect x="206" y="40" width="22" height="20" rx="4" fill="#f4774e"/><circle cx="252" cy="48" r="12" fill="#8fa3ad"/><rect x="266" y="98" width="14" height="28" rx="4" fill="#f7c443"/><path d="M180 126l6-22h20l6 22z" fill="#4aa3e0"/></g>
      <path d="M78 240h146v10H78zM92 250h12v76H92zM198 250h12v76h-12z" fill="#a06b45"/><path d="M104 240q46-26 94 0z" fill="#fff3dc"/><ellipse cx="151" cy="240" rx="54" ry="6" fill="#dfe7ea"/><path d="M128 232q22-20 46 0z" fill="#ef8fb0"/><path d="M152 216q10 2 9 11-5-4-9-1-6-2-10 1 1-9 10-11z" fill="#6b3f4c"/><rect x="18" y="206" width="44" height="94" rx="6" fill="#2a9d94"/><path d="M18 240h44M18 270h44" stroke="#1f7a73" stroke-width="3"/><path d="M232 252h54v48h-54z" fill="#c9853f"/><path d="M232 268h54M259 252v48" stroke="#96602a" stroke-width="4"/></g>
      <rect width="${W}" height="${H}" fill="#0c0f24" opacity=".86"/><g mask="url(#lm)"><use href="#piece"/><rect width="${W}" height="${H}" fill="#6a3bd1" opacity=".42"/><g class="traces">${ou.map(o => `<g class="trace" data-n="${o.n}" transform="translate(${o.x} ${o.y}) rotate(${o.r})">${INDICE[o.n](k)}<circle r="30" fill="transparent" stroke="none"/></g>`).join('')}</g></g><circle class="rond bord" r="${big}" fill="none"/></svg><div class="carnet"></div>`;
    const svg = root.querySelector('svg'), ronds = root.querySelectorAll('.rond'), car = root.querySelector('.carnet');
    const move = () => ronds.forEach(c => { c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', big); }), at = e => { const m = svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
    const notes = () => { car.innerHTML = ids.map((n, i) => `<span class="${ou[i].ok ? 'on' : ''}"><svg viewBox="-32 -20 64 40">${ou[i].ok ? INDICE[n](k) : '<text text-anchor="middle" y="8" font-size="24">?</text>'}</svg></span>`).join(''); };
    const near = (px, py) => ou.find(o => !o.ok && Math.hypot(o.x - px, o.y - py) < 30);
    function take(o) { o.ok = true; root.querySelector(`[data-n=${o.n}]`).classList.add('pris'); Sound.fx('good'); notes(); api.say(DIT[o.n](k), 'oh'); if (ou.every(q => q.ok)) { done = true; setTimeout(() => on && api.say('Tous les indices sont là. Beau coup d’œil !', 'joie'), 2200); setTimeout(() => on && api.win(), 4600); } }
    let sx, sy, held = false; svg.addEventListener('pointerdown', e => { held = true; svg.setPointerCapture(e.pointerId); [x, y] = at(e); sx = e.clientX; sy = e.clientY; move(); }); svg.addEventListener('pointermove', e => { if (!held) return; [x, y] = at(e); move(); });
    svg.addEventListener('pointerup', e => { held = false; if (done) return; const p = at(e), o = near(...p); if (o && Math.hypot(e.clientX - sx, e.clientY - sy) < 12) take(o); else if (o) api.say('Il y a quelque chose, là ! <b>Touche-le</b> pour le ramasser.', 'oh'); });
    move(); notes(); api.say('On a volé la comète en sucre ! Promène ma lampe spéciale, et touche les <b>4 indices</b> invisibles.');
    return { stop() { on = false; }, hint(n) { const o = ou.find(q => !q.ok); if (!o) return 'Tu as tout trouvé !'; if (n === 1) return 'Balaie la pièce lentement, de haut en bas, sans oublier le sol.'; if (n === 2) { big = 84; move(); return 'J’ai agrandi la lumière de ma lampe.'; } x = o.x; y = o.y; move(); return 'Regarde, juste ici…'; }, solve() { ou.filter(o => !o.ok).forEach(take); } };
  }

  /* ---------- Jeu 2 : les suspects ---------- */
  function suspects(root, api) {
    if (!cas) cas = affaire(); const k = cas.k, rules = [[INDICE.pas(k), `${k.p} pieds`, q => q.p === k.p], [INDICE.lunettes(k), `${k.e} ${k.e > 1 ? 'yeux' : 'œil'}`, q => q.e === k.e], [INDICE.tissu(k), ['peau unie', 'à pois', 'à rayures'][k.m], q => q.m === k.m]], off = new Set(); let over = false;
    root.classList.add('suspects'); root.innerHTML = `<div class="preuves">${rules.map(r => `<div><svg viewBox="-34 -20 68 40">${r[0]}</svg><b>${r[1]}</b></div>`).join('')}</div><p class="temoin">${Art.ico('speaker')}<span>Un témoin : « ${cas.t[0]} »</span></p><div class="rang"></div><button class="btn main" disabled>Accuser</button>`;
    const box = root.querySelector('.rang'), go = root.querySelector('.btn');
    box.innerHTML = cas.all.map((q, i) => `<button data-i="${i}" aria-pressed="false">${alien(q)}<b>${q.n}</b></button>`).join('');
    const upd = () => { box.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('off', off.has(i)); b.setAttribute('aria-pressed', off.has(i)); }); const l = 9 - off.size; go.disabled = l !== 1; go.textContent = l === 1 ? `Accuser ${cas.all.find((q, i) => !off.has(i)).n}` : `Encore ${l} suspects`; };
    const bad = q => rules.find(r => !r[2](q)) || (!cas.t[1](q) ? [0, 'le témoignage'] : null);
    box.onclick = e => { const b = e.target.closest('button'); if (!b || over) return; const i = +b.dataset.i; if (off.has(i)) off.delete(i); else if (off.size < 8) off.add(i); Sound.fx('tap'); upd(); };
    go.onclick = () => { const i = cas.all.findIndex((q, j) => !off.has(j)), q = cas.all[i]; if (q.k) { over = true; go.disabled = true; Sound.fx('good'); box.children[i].classList.add('pris'); box.children[i].innerHTML = alien(q, 'oups') + `<b>${q.n}</b>`; api.say(`« Bon, d’accord, c’est moi… J’ai juste voulu <b>goûter</b> ! » ${q.n} a caché le reste.`, 'joie'); setTimeout(api.win, 3600); } else { Sound.fx('soft'); api.say(`Hmm, ${q.n} ne va pas avec cet indice : <b>${bad(q)[1]}</b>. Le coupable est parmi ceux que tu as écartés.`, 'pense'); off.clear(); cas.all.forEach((z, j) => { if (rules[0][2](z) === false) off.add(j); }); off.add(i); upd(); } };
    upd(); api.say('Touche ceux qui <b>ne peuvent pas</b> être coupables. Quand il n’en reste qu’un, accuse-le !');
    return { stop() { }, hint(n) { if (over) return 'C’est gagné !'; if (n === 1) return 'Prends un seul indice à la fois. D’abord les pieds : écarte tous ceux qui n’en ont pas le bon nombre.'; if (n === 2) { cas.all.forEach((q, i) => { if (!rules[0][2](q) || !rules[1][2](q)) off.add(i); else off.delete(i); }); upd(); return 'J’ai trié avec les pieds et les yeux. Regarde maintenant le motif de leur peau, puis le témoignage.'; } cas.all.forEach((q, i) => { if (rules.some(r => !r[2](q))) off.add(i); else off.delete(i); }); upd(); return 'Il ne reste que ceux qui vont avec les trois indices. Le témoignage va les départager.'; }, solve() { cas.all.forEach((q, i) => { if (q.k) off.delete(i); else off.add(i); }); upd(); go.onclick(); } };
  }

  /* ---------- Jeu 3 : la roue de César ---------- */
  const ENIG = [
    { m: 'J AI DES DENTS MAIS JE NE MORDS PAS', s: 3, q: ['Un peigne', 'Un crocodile', 'Une brosse à dents'], txt: 'Le voleur a laissé un message codé. Tourne la roue pour décaler toutes les lettres, jusqu’à lire une vraie phrase.', ok: 'Un peigne, bien sûr ! Et sous le peigne, il y a… un deuxième message.' },
    { m: 'PLUS JE SECHE PLUS JE SUIS MOUILLEE', s: 11, q: ['La pluie', 'Une serviette', 'Un poisson'], txt: 'Encore un code, avec un autre décalage !', ok: 'La serviette ! La comète en sucre était cachée dessous. Il en manque une toute petite bouchée.' },
  ];
  const dec = (c, k) => c === ' ' ? ' ' : String.fromCharCode((c.charCodeAt(0) - 65 + k + 260) % 26 + 65);
  function code(root, api) {
    let k = 0, turn = 0, on = true, ready = false, pos = 0; root.classList.add('code');
    root.innerHTML = '<div class="message"></div><div class="roue"></div><div class="row fl"><button class="btn" data-d="-1" aria-label="Tourner à gauche">◀</button><button class="btn" data-d="1" aria-label="Tourner à droite">▶</button></div><div class="reponses" hidden></div>';
    const msg = root.querySelector('.message'), ro = root.querySelector('.roue'), rep = root.querySelector('.reponses'), fl = root.querySelector('.fl'); const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    ro.innerHTML = `<svg viewBox="-110 -110 220 220"><circle r="106" fill="#8a5a3c"/><circle r="100" fill="#fff3dc"/>${ABC.map((c, i) => `<text transform="rotate(${i * 360 / 26}) translate(0 -84)" text-anchor="middle" y="5">${c}</text>`).join('')}<g class="int"><circle r="74" fill="#e06a52"/>${ABC.map((c, i) => `<text class="in" transform="rotate(${i * 360 / 26}) translate(0 -58)" text-anchor="middle" y="5">${c}</text>`).join('')}<circle r="42" fill="#5a2430"/><circle r="8" fill="#f7c443"/></g></svg>`;
    const int = ro.querySelector('.int');
    function draw() { const e = ENIG[k], t = ((turn % 26) + 26) % 26, enc = [...e.m].map(c => dec(c, e.s)).join(''), cl = [...enc].map(c => dec(c, -t)).join(''); int.style.transform = `rotate(${turn * 360 / 26}deg)`; ready = t === e.s; msg.innerHTML = `<p class="brut">${enc}</p><p class="clair${ready ? ' ok' : ''}">${cl}</p>`; if (ready && rep.hidden) { Sound.fx('good'); rep.hidden = false; fl.hidden = true; rep.innerHTML = e.q.map((q, i) => `<button class="btn" data-i="${i}">${q}</button>`).join(''); api.say('Tu l’as décodé ! C’est une devinette. Qui suis-je ?', 'oh'); } }
    const load = i => { k = i; turn = 0; rep.hidden = true; fl.hidden = false; api.part(i, 2); api.say(ENIG[i].txt); draw(); };
    const go = d => { if (ready) return; turn += d; Sound.fx('clic'); draw(); }; fl.onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.d); };
    let a0 = null; const ang = e => { const b = ro.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); }; ro.onpointerdown = e => { a0 = ang(e); pos = 0; ro.setPointerCapture(e.pointerId); }; ro.onpointermove = e => { if (a0 === null || ready) return; let d = ang(e) - a0; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; a0 = ang(e); pos += d * 26 / 6.2832; while (pos >= 1) { pos--; go(1); } while (pos <= -1) { pos++; go(-1); } }; ro.onpointerup = ro.onpointercancel = () => { a0 = null; };
    rep.onclick = e => { const b = e.target.closest('button'), q = ENIG[k]; if (!b) return; const good = +b.dataset.i === (k ? 1 : 0); if (!good) { b.disabled = true; Sound.fx('soft'); api.say('Pas tout à fait. Relis la phrase lentement, chaque mot compte.', 'pense'); return; } rep.querySelectorAll('button').forEach(z => { z.disabled = z !== b; }); Sound.fx('good'); api.say(q.ok, 'joie'); setTimeout(() => { if (!on) return; ready = false; if (k) api.win(); else load(1); }, 3200); };
    load(0);
    return { stop() { on = false; }, hint(n) { if (n === 1) return 'Regarde les tout petits mots. En français, un mot de deux lettres, c’est souvent JE, NE, LE, DE…'; if (n === 2) return `La lettre <b>${dec('E', ENIG[k].s)}</b> revient souvent. En français, la lettre la plus fréquente est le E.`; turn = ENIG[k].s; draw(); return 'J’ai mis la roue au bon endroit. À toi de trouver la réponse !'; }, solve() { if (!ready) { turn = ENIG[k].s; draw(); } rep.children[k ? 1 : 0].click(); } };
  }

  /* ---------- Défi : qui ment ? ---------- */
  const truth = (s, c, T, i) => s[0] === 'pasmoi' ? c !== i : s[0] === 'cest' ? c === s[1] : s[0] === 'pas' ? c !== s[1] : !T[s[1]];
  function worlds(st, liars) { const n = st.length, out = []; for (let c = 0; c < n; c++) for (let b = 0; b < 1 << n; b++) { const T = st.map((_, i) => !(b >> i & 1)); if (T.filter(t => !t).length === liars && st.every((s, i) => truth(s, c, T, i) === T[i])) out.push({ c, T }); } return out; }
  function menteurs(n, liars) { for (;;) { const st = Array.from({ length: n }, (_, i) => { const o = mix([...Array(n).keys()].filter(j => j !== i))[0]; return pick([['pasmoi'], ['cest', o], ['pas', o], ['ment', o]]); }); if (new Set(st.map(String)).size < n || st.filter(s => s[0] === 'pasmoi').length > 1) continue; const w = worlds(st, liars); if (w.length === 1) return { st, w: w[0], liars }; } }
  function qui(root, api) {
    const LV = [[3, 1, '<b>Un seul</b> des trois ment. Qui a mangé le biscuit ? Touche-le.'], [4, 1, 'Ils sont quatre, et <b>un seul</b> ment.'], [4, 3, 'Attention, cette fois <b>un seul dit la vérité</b> !']]; let k = 0, z, who, on = true, sup = null, over = false; root.classList.add('menteurs');
    const ph = s => ({ pasmoi: 'Ce n’est pas moi !', cest: `C’est ${who[s[1]] && who[s[1]].n} !`, pas: `Ce n’est pas ${who[s[1]] && who[s[1]].n}.`, ment: `${who[s[1]] && who[s[1]].n} ment !` })[s[0]];
    function draw(mark) { root.innerHTML = `<p class="temoin">${Art.ico('ask')}<span>${LV[k][2]}</span></p><div class="bavards">${who.map((q, i) => `<button data-i="${i}">${alien(q)}<span><b>${q.n}</b>« ${ph(z.st[i])} »${mark ? `<em class="${mark[i] ? 'v' : 'f'}">${mark[i] ? 'vrai' : 'faux'}</em>` : ''}</span></button>`).join('')}</div>`; }
    function load(i) { k = i; over = false; z = menteurs(LV[i][0], LV[i][1]); const n = mix(NAMES), c = mix(COL); who = z.st.map((_, j) => ({ n: n[j], c: c[j], e: 1 + R(3), p: 2 + R(3), m: R(3), a: R(3) })); api.part(i, 3); api.say('Astuce : imagine que c’est l’un d’eux, puis regarde qui dirait faux.'); draw(); }
    const marks = c => { const s = z.st.map((q, i) => q[0] === 'ment' ? null : truth(q, c, [], i)); for (let r = 0; r < 5; r++) z.st.forEach((q, i) => { if (q[0] === 'ment' && s[q[1]] !== null) s[i] = !s[q[1]]; }); return s.map(v => v === null ? true : v); };
    root.addEventListener('click', e => { const b = e.target.closest('.bavards button'); if (!b || over) return; const i = +b.dataset.i; if (i === z.w.c) { over = true; draw(z.w.T); root.querySelectorAll('.bavards button')[i].classList.add('pris'); Sound.fx('good'); api.say(`Oui, c’était ${who[i].n} ! Regarde, tout colle.`, 'joie'); sup = setTimeout(() => { if (!on) return; if (k < 2) load(k + 1); else api.win(); }, 3000); } else { const m = marks(i), f = m.filter(v => !v).length; draw(m); Sound.fx('soft'); api.say(`Si c’était ${who[i].n}, il y aurait <b>${f} phrase${f > 1 ? 's' : ''} fausse${f > 1 ? 's' : ''}</b>. Il en faut ${z.liars}${f === z.liars ? ', mais ceux-là ne se contredisent pas comme il faut' : ''}. Essaie quelqu’un d’autre !`, 'pense'); } });
    load(0);
    return { stop() { on = false; clearTimeout(sup); }, hint(n) { const g = who[z.w.c], o = who.findIndex((_, i) => i !== z.w.c); if (n === 1) return 'Choisis un suspect et fais comme si c’était lui. Compte ensuite les phrases fausses.'; if (n === 2) return `Ce n’est pas ${who[o].n}. Tu peux l’oublier.`; return `Regarde bien du côté de ${g.n}…`; }, solve() { const b = root.querySelectorAll('.bavards button')[z.w.c]; if (b) b.click(); } };
  }

  const mission = {
    title: 'La comète en sucre', chaine: 'L’enquête de la comète', format: 'Observer et déduire', pitch: 'Cherche des indices invisibles, trouve le coupable, et casse son code secret.',
    steps: [
      { t: 'dit', l: [['oups', 'Catastrophe ! J’avais préparé une comète en sucre pour fêter ton arrivée. Quelqu’un l’a croquée.'], ['pense', 'Il y a neuf habitants ici, et aucun n’a l’air coupable. Mais on laisse <b>toujours</b> une trace.'], ['', 'Prends ma lampe spéciale, détective.']] },
      { t: 'concept', id: 'trace', draw: 'trace', title: 'On laisse toujours une trace', text: 'Un cheveu, une empreinte, un peu de poussière : en passant quelque part, on laisse <b>toujours</b> un petit quelque chose. Certaines traces sont invisibles. La police scientifique les fait briller avec des poudres et des lampes spéciales.' },
      { t: 'jeu', f: lampe, name: 'La lampe spéciale' },
      { t: 'fait', id: 'koala', photo: 'koala', alt: 'Un koala accroché à un tronc', title: 'Le koala pourrait tromper la police', text: 'Ses empreintes de doigts ressemblent tellement aux nôtres que, même au microscope, on peut <b>les confondre</b> !', plus: 'Les petites lignes de tes doigts t’aident à sentir et à tenir les choses. Tu les avais déjà avant de naître, et personne n’a exactement les mêmes.' },
      { t: 'concept', id: 'elimine', draw: 'elimine', title: 'Trouver en éliminant', text: 'Un indice dit rarement <b>qui</b> est le coupable. Mais il dit très bien qui <b>ne l’est pas</b> ! Prends les indices un par un, et écarte ceux qui ne vont pas. À la fin, il ne reste qu’une seule personne.' },
      { t: 'jeu', f: suspects, name: 'Neuf suspects' },
      { t: 'dit', l: [['oh', 'Le coupable a avoué, mais il a caché la comète. Et il nous laisse un <b>message secret</b>.'], ['', 'C’est un code vieux de 2 000 ans. Jules César s’en servait : il décalait toutes les lettres de l’alphabet.']] },
      { t: 'concept', id: 'cesar', draw: 'cesar', title: 'Un alphabet qui glisse', text: 'Dans le code de César, on décale toutes les lettres du <b>même nombre</b>. Avec un décalage de 3, A devient D, B devient E… Pour lire le message, il suffit de décaler dans l’autre sens.' },
      { t: 'jeu', f: code, name: 'Le code de César' },
      { t: 'fait', id: 'chiffre', draw: 'chiffre', title: 'Tes messages sont des secrets', text: 'Quand on envoie un message avec un téléphone, il est souvent <b>codé</b> pendant le voyage. Si quelqu’un l’attrape en route, il ne voit que du charabia !', plus: 'Le code de César est facile à casser : il n’y a que 25 décalages à essayer. Les codes d’aujourd’hui utilisent des nombres gigantesques. Même un ordinateur très puissant mettrait plus longtemps que l’âge de l’Univers pour tout essayer !' },
    ],
    bonus: { f: qui, name: 'Qui ment ?', text: 'Trois interrogatoires, et des menteurs dans le lot.', concept: { id: 'hypothese', draw: 'hypothese', title: 'Et si c’était lui ?', text: 'Pour savoir si une idée est juste, fais <b>comme si</b> elle l’était, et regarde ce que ça donne. Si tu arrives à quelque chose d’impossible, l’idée est fausse : tu peux la jeter ! Une idée à tester s’appelle une <b>hypothèse</b>.' } },
    real: { title: 'Ta propre roue secrète', draw: 'vraiRoue', text: 'Découpe deux ronds en carton, un grand et un petit. Écris l’alphabet autour de chacun, et fixe-les au milieu avec une attache parisienne. Choisis un décalage, et envoie un message codé à quelqu’un de la maison !', answer: 'N’oublie pas de donner le décalage à ton complice, mais en secret. Sans lui, il faudrait essayer les 25 possibilités.' },
    asks: [
      ['Deux jumeaux ont-ils les mêmes empreintes ?', 'Non ! Même de vrais jumeaux ont des empreintes différentes. Elles se forment avant la naissance, et de petits détails, comme la position du bébé, les changent.'],
      ['Comment un chien suit-il une piste ?', 'Chaque personne perd sans arrêt de minuscules bouts de peau qui ont une odeur. Le nez du chien a des dizaines de fois plus de capteurs que le nôtre : il peut suivre ce chemin invisible.'],
      ['Une machine peut-elle repérer les mensonges ?', 'Pas vraiment. Le « détecteur de mensonges » mesure le cœur et la transpiration. Mais on peut être stressé en disant la vérité, ou très calme en mentant. Il se trompe souvent.'],
    ],
    quiz: [
      ['trace', 'Pourquoi la police scientifique utilise-t-elle des lampes spéciales ?', ['Pour voir des traces invisibles', 'Pour faire peur aux voleurs', 'Pour lire la nuit'], 'Comme la lampe de Boulon !'],
      ['koala', 'Quel animal a des empreintes qui ressemblent aux nôtres ?', ['Le koala', 'Le serpent', 'La poule'], 'Même au microscope, on peut les confondre.'],
      ['koala', 'Deux personnes peuvent-elles avoir exactement les mêmes empreintes ?', ['Non, jamais', 'Oui, toutes les sœurs', 'Oui, une personne sur deux'], 'Les tiennes se sont formées avant ta naissance.'],
      ['elimine', 'Un indice dit que le voleur a 3 pieds. Que fais-tu ?', ['J’écarte ceux qui n’ont pas 3 pieds', 'J’accuse au hasard', 'J’attends demain'], 'On élimine, jusqu’à ce qu’il ne reste qu’un suspect.'],
      ['cesar', 'Avec un décalage de 3, que devient la lettre A ?', ['D', 'C', 'Z'], 'A, puis B, C, D : trois pas en avant.'],
      ['chiffre', 'Pourquoi le code de César est-il facile à casser ?', ['Il n’y a que 25 décalages à essayer', 'Il est écrit trop gros', 'César a donné la solution'], 'Tu pouvais tous les essayer en tournant la roue.'],
      ['hypothese', 'Qu’est-ce qu’une hypothèse ?', ['Une idée à tester', 'Une preuve', 'Un mensonge'], 'On fait comme si elle était vraie, et on vérifie.'],
    ],
  };
  if (typeof module !== 'undefined') module.exports = { affaire, menteurs, worlds, dec, ENIG, mission }; else Mondes.add('enquete', mission);
})();
