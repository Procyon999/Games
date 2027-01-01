/* Écrans, déroulement des missions, carnet, station, sauvegarde. */
(function () {
  'use strict';
  const KEY = 'nebula.v1', W = Data.WORLDS, $ = (q, e) => (e || document).querySelector(q), app = $('#app'), modal = $('#modal'), toast = $('#toast'), { ico, boulon } = Art;

  /* ---------- Sauvegarde ---------- obs : ce que le coin des parents raconte */
  const fresh = () => ({ intro: false, pieces: [], station: [['boulon', 6, 0, 8, 0, 4], ['b4', 7, 0, 5, 0, 7], ['b2', 7, 1, 5, 0, 0], ['rond', 5, 0, 5, 0, 5]], at: {}, done: {}, bonus: {}, facts: [], asked: [], real: {}, notes: [], obs: {}, last: 0, opt: { music: true, sound: true } });
  let save = fresh(), resetting = false;
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) save = Object.assign(fresh(), s, { opt: Object.assign(fresh().opt, s.opt) }); } catch (e) { /* première partie */ }
  const store = () => { if (resetting) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* stockage refusé */ } };
  const obs = (id, k, n) => { const o = save.obs[id] = save.obs[id] || { open: 0, hints: 0, skips: 0, sec: 0, bonus: 0 }; if (k) { o[k] = (o[k] || 0) + (n === undefined ? 1 : n); store(); } return o; };
  Sound.init(save.opt); const unlocked = id => Pieces.START.includes(id) || save.pieces.includes(id);

  /* ---------- Outils ---------- */
  // espaces insécables avant ? ! : ; » et dans les grands nombres, sans toucher aux balises
  const typo = h => h.split(/(<[^>]*>)/).map(s => s[0] === '<' ? s : s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3})/g, '$1\u00a0')).join('');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const btn = (a, txt, cls, v) => `<button class="btn ${cls || ''}" data-a="${a}"${v !== undefined ? ` data-v="${v}"` : ''}>${txt}</button>`, rond = (a, ic, lab, cls) => `<button class="rond-b ${cls || ''}" data-a="${a}" aria-label="${lab}">${ico(ic)}</button>`;
  let shut = null; function open(html, cls, onClose) { modal.className = cls || ''; modal.innerHTML = `<div class="feuille" role="dialog" aria-modal="true">${typo(html)}</div>`; modal.hidden = false; shut = onClose === undefined ? close : onClose; } function close() { modal.hidden = true; modal.innerHTML = ''; shut = null; }
  let tt = 0; function say(s) { toast.innerHTML = typo(s); toast.className = 'on'; clearTimeout(tt); tt = setTimeout(() => { toast.className = ''; }, 2600); }
  let acts = {}, screen = ''; function show(name, html, a) { toast.className = ''; screen = name; acts = a || {}; app.className = name; app.innerHTML = typo(html); }
  const click = e => { const b = e.target.closest('[data-a]'); if (!b) { if (e.target === modal && shut) shut(); return; } const f = acts[b.dataset.a] || COMMON[b.dataset.a]; if (f) { Sound.fx('tap'); f(b.dataset.v, b); } };
  app.addEventListener('click', click); modal.addEventListener('click', click);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden && shut) shut(); });
  const COMMON = { close, map: () => { close(); map(); }, station: () => { close(); station(); }, carnet: () => { close(); carnet(); }, reglages, parents, credits };

  /* ---------- Titre et introduction ---------- */
  function title() {
    Gl.use(Carte.view); Carte.sync(save.station); Carte.far(); Sound.mood('carte');
    show('titre', `<h1><small>Opération</small>Nébula</h1><p>Cinq mondes, des mystères,<br>et une station à reconstruire.</p>${btn('go', save.intro ? 'Continuer' : 'Commencer', 'main')}`, { go: () => { Sound.start(); if (save.intro) map(); else talk(Data.INTRO, () => { save.intro = true; store(); map(true); }); } });
  }
  // dialogue : un appui n'importe où fait avancer
  function talk(lines, next, head) {
    let i = 0; show('dit', `${head || ''}<button class="bulle" data-a="next"><span class="qui"></span><span class="txt"></span><span class="suite">${ico('next')}</span></button>`, Object.assign({ next: () => { if (++i < lines.length) draw(); else next(); } }, missionActs));
    const draw = () => { $('.qui').innerHTML = boulon(lines[i][0]); $('.txt').innerHTML = typo(lines[i][1]); const b = $('.bulle'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); Sound.fx('talk'); }; draw();
  }

  /* ---------- Carte ---------- */
  function map(first) {
    stopGame(); Gl.use(Carte.view); Carte.sync(save.station); Carte.set(save.last); Carte.orbit(); Sound.mood('carte');
    show('carte', `<header>${rond('carnet', 'book', 'Mon carnet')}<span></span>${rond('reglages', 'gear', 'Réglages')}</header><button class="vers" data-a="station">${ico('brick')}<b>Ma station</b></button>
      <section class="monde"><div class="nav"><button class="rond-b" data-a="prev" aria-label="Monde précédent">${ico('back')}</button><div class="pts"></div><button class="rond-b" data-a="suiv" aria-label="Monde suivant">${ico('next')}</button></div><div class="fiche"></div></section>`, { prev: () => Carte.go(Carte.index - 1), suiv: () => Carte.go(Carte.index + 1), land: () => land(Carte.index) });
    const card = () => { const i = Carte.index, w = W[i], m = Mondes.all[w.id], d = save.done[w.id], at = save.at[w.id] || 0; save.last = i; store(); const f = $('.fiche'); if (!f) return; f.style.setProperty('--c', w.c); f.innerHTML = `<h2>${w.name}</h2><p>${typo(w.hook)}</p><div class="gains">${w.gains.map(g => `<span class="${unlocked(g) ? 'on' : ''}" title="${Pieces.P[g].name}"><img src="${Pieces.thumb(g, 4)}" alt="${unlocked(g) ? Pieces.P[g].name : 'Pièce à gagner'}"></span>`).join('')}<small>${m.format}</small></div>${btn('land', d ? 'Y retourner' : at ? 'Reprendre la mission' : 'Atterrir', 'main')}`; $('.pts').innerHTML = W.map((q, j) => `<i class="${j === i ? 'on' : ''}${save.done[q.id] ? ' ok' : ''}" style="--c:${q.c}"></i>`).join(''); };
    Carte.onChange(card); Carte.onWorld = i => { if (screen === 'carte') land(i); }; Carte.onStation = () => { if (screen === 'carte') station(); }; card();
    if (first) say('Glisse ton doigt pour faire tourner les mondes. Tu peux commencer par <b>n’importe lequel</b>.');
  }
  function land(i) {
    const w = W[i], m = Mondes.all[w.id]; screen = 'vol'; app.className = 'vol'; app.innerHTML = ''; Sound.mood(w.id); obs(w.id, 'open');
    Carte.land(i, () => { if (!save.done[w.id]) return runMission(w, save.at[w.id] || 0); hub(w, m); });
    if (!Gl.ok) { /* sans 3D, land() passe directement à la suite */ }
  }

  /* ---------- Mission ---------- */
  let cur = null, game = null, since = 0;
  const missionActs = { quit: () => pause() };
  function stopGame() { if (game) { game.stop(); obs(cur.w.id, 'sec', Math.min(1800, Math.round((Date.now() - since) / 1000))); game = null; } }
  // barre du haut : chaque étape terminée pose une brique
  const head = (n, hint) => `<header class="tete">${rond('quit', 'close', 'Pause')}<div class="mur" aria-label="Étape ${n + 1}">${cur.m.steps.map((s, i) => `<i class="${i < n ? 'on' : i === n ? 'ici' : ''}"></i>`).join('')}</div>${hint ? rond('hint', 'bulb', 'Un indice', 'aide') : '<span class="vide-b"></span>'}</header>`;
  function pause() { open(`<h2>On fait une pause ?</h2><p>Ta place dans la mission est gardée. Tu peux revenir quand tu veux.</p>${btn('close', 'Je continue', 'main')}${game ? btn('skip', 'Passer ce jeu') : ''}${btn('map', 'Changer de monde')}${btn('station', 'Construire ma station')}`, 'menu'); acts.skip = () => { close(); obs(cur.w.id, 'skips'); const f = cur.skip; stopGame(); f(); }; }
  const vars = w => { app.style.setProperty('--c', w.c); app.style.setProperty('--d', w.d); };
  function closeUp(w) { Gl.use(Carte.view); Carte.close(W.indexOf(w)); }
  function runMission(w, n) {
    const m = Mondes.all[w.id]; cur = { w, m }; vars(w); save.at[w.id] = n; store(); const s = m.steps[n], next = () => runMission(w, n + 1);
    if (!s) { save.at[w.id] = 0; save.done[w.id] = (save.done[w.id] || 0) + 1; store(); closeUp(w); return hub(w, m, true); }
    if (s.t === 'dit') { closeUp(w); talk(s.l, next, head(n)); }
    if (s.t === 'fait') { closeUp(w); const id = w.id + '.' + n; if (!save.facts.includes(id)) { save.facts.push(id); store(); } Sound.fx('win'); show('fait', `${head(n)}<article><div class="photo">${image(s)}</div><h2>${s.title}</h2><p>${s.text}</p><p class="plus" hidden>${s.plus}</p><div class="row">${btn('more', 'Raconte !')}${btn('next', 'Continuer', 'main')}</div></article>`, { quit: missionActs.quit, next, more: (v, b) => { $('.plus').hidden = false; b.remove(); $('.plus').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }); }
    if (s.t === 'jeu') play(w, s, { head: n, gain: s.gain, next, n });
  }
  function play(w, s, o) {
    Gl.use(null); let hints = 0, ended = false; cur.skip = o.next;
    show('jeu', `${head(o.head, true)}<div class="sous"><b>${s.name}</b><span class="part"></span></div><div class="zone"></div><footer class="parle"><span class="qui">${boulon('')}</span><p class="txt" aria-live="polite"></p></footer>`, {
      quit: missionActs.quit, hint: () => { if (ended || !game) return; hints++; obs(w.id, 'hints'); api.say(game.hint(Math.min(3, hints)), 'pense'); const b = $('.aide'); b.dataset.n = Math.min(3, hints); if (hints === 3 && game.solve) setTimeout(() => say('Toujours coincé ? Touche encore l’ampoule : Boulon le fera avec toi.'), 1500); if (hints > 3 && game.solve) { game.solve(); } },
    });
    const api = { say: (t, mood) => { const q = $('.parle .qui'); if (!q || ended) return; q.innerHTML = boulon(mood); $('.parle .txt').innerHTML = typo(t); const f = $('.parle'); f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop'); Sound.fx('talk'); }, part: (i, n) => { hints = 0; const p = $('.part'); if (p) p.innerHTML = Array.from({ length: n }, (_, j) => `<i class="${j < i ? 'on' : j === i ? 'ici' : ''}"></i>`).join(''); const b = $('.aide'); if (b) delete b.dataset.n; }, win: () => { if (ended) return; ended = true; stopGame(); gain(w, o); } };
    since = Date.now(); game = s.f($('.zone'), api, s.opts || {}); window.__jeu = game; window.__api = api;
  }
  function gain(w, o) {
    Sound.fx('win'); if (o.gain === undefined) return o.next(); const id = w.gains[o.gain]; if (unlocked(id)) return o.next(); save.pieces.push(id); if (o.n !== undefined) save.at[w.id] = o.n + 1; else save.bonus[w.id] = true; store(); closeUp(w);
    show('gagne', `<div class="eclats" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--r:${34 + i % 3 * 9}vmin;--k:${Pieces.COLORS[3 + i % 8]}"></i>`).join('')}</div><p>Une pièce est revenue !</p><img src="${Pieces.thumb(id, 4)}" alt=""><h2>${Pieces.P[id].name}</h2><div class="row">${btn('station', 'La poser')}${btn('next', 'Continuer', 'main')}</div>`, { next: o.next }); setTimeout(() => Sound.fx('piece'), 350);
  }
  const DRAW = {
    saule: '<svg viewBox="0 0 320 200"><rect width="320" height="200" fill="#bfe3ea"/><path d="M0 158h320v42H0z" fill="#8fbf74"/><g transform="translate(70 160)"><path d="M0-20v-24" stroke="#8a5a3c" stroke-width="5"/><g fill="#5ca65a"><ellipse cx="-7" cy="-44" rx="6" ry="13"/><ellipse cx="7" cy="-46" rx="6" ry="13"/></g><path d="M-26-22h52l-6 32h-40z" fill="#d9704a"/></g><path d="M112 120h34m-10-9l11 9-11 9" stroke="#26404f" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="128" y="100" text-anchor="middle" font-size="17" font-weight="700" fill="#26404f">5 ans</text><g transform="translate(228 160)"><path d="M0-18q-5-50 2-90" stroke="#8a5a3c" stroke-width="15" fill="none"/><g fill="#5ca65a"><circle cy="-112" r="35"/><circle cx="-32" cy="-94" r="25"/><circle cx="33" cy="-94" r="25"/></g><g stroke="#4a8f4d" stroke-width="6" stroke-linecap="round">' + [-50, -36, -20, 18, 36, 52].map(x => `<path d="M${x}-92q${x > 0 ? 5 : -5} 24 0 46"/>`).join('') + '</g><path d="M-26-22h52l-6 32h-40z" fill="#d9704a"/></g></svg>',
    coeurs: '<svg viewBox="0 0 320 200"><rect width="320" height="200" fill="#f0e3fa"/>' + [[56, 120, 0.42, 0.18, 'colibri', '1 000 et plus'], [150, 112, 0.9, 0.75, 'toi', 'environ 85'], [254, 98, 1.45, 4, 'baleine', '2 à 35']].map(([x, y, s, d, n, v]) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="bat-${n}" style="animation:batt ${d}s infinite" d="M0 34C-46 0-46-34-22-36-8-37 0-24 0-18 0-24 8-37 22-36 46-34 46 0 0 34z" fill="#e2503f"/></g><text x="${x}" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#40265f">${n}</text><text x="${x}" y="190" text-anchor="middle" font-size="12.500" fill="#40265f">${v}</text>`).join('') + '<text x="160" y="24" text-anchor="middle" font-size="13" fill="#40265f">battements par minute</text></svg>',
  };
  const image = s => s.photo ? `<img src="img/${s.photo}.webp" alt="${s.alt}"><small>vraie photo</small>` : DRAW[s.draw];

  /* ---------- Camp de base d'un monde ---------- après la mission : questions, défi, expérience, rejouer */
  function hub(w, m, first) {
    cur = { w, m }; vars(w); const games = m.steps.map((s, i) => [s, i]).filter(([s]) => s.t === 'jeu'), again = f => { cur.skip = () => { closeUp(w); hub(w, m); }; f(); }, home = () => { closeUp(w); hub(w, m); };
    show('camp', `<header class="tete">${rond('map', 'back', 'Retour aux mondes')}<h1>${w.name}</h1><span class="vide-b"></span></header><div class="defile">${first ? `<div class="bravo">${boulon('joie')}<p><b>Mission accomplie, capitaine !</b><br>Tu peux creuser, aller ailleurs, ou t’arrêter là.</p></div>` : ''}
      <section><h2>Qu’est-ce qui t’intrigue ?</h2>${m.asks.map((a, i) => `<button class="question${save.asked.includes(w.id + '.' + i) ? ' vu' : ''}" data-a="ask" data-v="${i}">${ico('ask')}<span>${a[0]}</span></button>`).join('')}<button class="question moi" data-a="mine">${ico('bulb')}<span>J’ai une autre question !</span></button></section>
      <section class="defi"><h2>Le défi <small>si tu en as envie</small></h2><b>${m.bonus.name}</b><p>${m.bonus.text}</p><div class="lot"><img src="${Pieces.thumb(w.gains[2], 4)}" alt=""><span>${unlocked(w.gains[2]) ? 'Pièce gagnée : ' : 'À gagner : '}<b>${Pieces.P[w.gains[2]].name}</b></span></div>${btn('bonus', save.bonus[w.id] ? 'Rejouer le défi' : 'Tenter le défi', 'main')}</section>
      <section class="vrai"><h2>À essayer en vrai</h2><b>${m.real.title}</b><p>${m.real.text}</p>${save.real[w.id] ? `<p class="plus">${m.real.answer}</p>` : btn('real', 'J’ai essayé, ou je veux savoir')}</section>
      <section><h2>Rejouer</h2><div class="rejouer">${games.map(([s, i]) => btn('again', s.name, '', i)).join('')}${btn('all', 'Toute la mission')}</div></section>
      <div class="row fin">${btn('station', 'Ma station')}${btn('map', 'Autre monde', 'main')}</div></div>`, {
      ask: i => { const id = w.id + '.' + i; if (!save.asked.includes(id)) { save.asked.push(id); store(); } open(`<h2>${m.asks[i][0]}</h2><p>${m.asks[i][1]}</p>${btn('close', 'D’accord !', 'main')}`); app.querySelectorAll('.question')[i].classList.add('vu'); },
      mine: () => { open(`<h2>Ta question</h2><p>Écris-la ici. Elle sera gardée dans ton carnet, pour la chercher avec quelqu’un.</p><textarea maxlength="240" rows="3" aria-label="Ta question" placeholder="Et pourquoi…"></textarea>${btn('keep', 'Garder ma question', 'main')}${btn('close', 'Annuler')}`); $('textarea', modal).focus(); },
      keep: () => { const v = $('textarea', modal).value.trim(); if (v) { save.notes.push({ w: w.id, t: v }); store(); say('C’est noté dans ton carnet !'); Sound.fx('good'); } close(); },
      real: () => { save.real[w.id] = true; store(); const p = $('.vrai .btn'); p.outerHTML = `<p class="plus">${m.real.answer}</p>`; },
      bonus: () => { obs(w.id, 'bonus'); again(() => play(w, m.bonus, { head: m.steps.length, gain: 2, next: () => { save.bonus[w.id] = true; store(); home(); } })); cur.skip = home; },
      again: i => again(() => play(w, m.steps[i], { head: m.steps.length, next: home, gain: m.steps[i].gain })), all: () => runMission(w, 0), quit: missionActs.quit,
    });
  }

  /* ---------- Station ---------- */
  function station() {
    stopGame(); if (!Station.ok) return say('La station a besoin de la 3D, que cet appareil ne propose pas.'); Station.load(save.station); Station.onChange = l => { save.station = l; store(); }; Station.say = say; Gl.use(Station.view); Sound.mood('station'); const t = Station.tool; if (!unlocked(t.id)) t.id = 'b2'; t.mode = 'pose';
    show('station', `<header>${rond('map', 'back', 'Retour aux mondes')}<h1>Ma station</h1>${rond('photo', 'camera', 'Photo')}</header><div class="outils"><div class="modes">${rond('undo', 'undo', 'Annuler')}${rond('turn', 'turn', 'Tourner la pièce')}${rond('peint', 'drop', 'Repeindre')}${rond('gomme', 'erase', 'Enlever')}</div><div class="teintes"></div><div class="boite"></div></div>`, {
      undo: () => { if (!Station.undo()) say('Rien à annuler.'); }, turn: () => { t.r = (t.r + 1) % 4; t.mode = 'pose'; tray(); say(['Pièce de face', 'Un quart de tour', 'Un demi-tour', 'Trois quarts de tour'][t.r]); },
      gomme: () => { t.mode = t.mode === 'gomme' ? 'pose' : 'gomme'; tray(); if (t.mode === 'gomme') say('Touche une pièce pour l’enlever.'); }, peint: () => { t.mode = t.mode === 'peint' ? 'pose' : 'peint'; tray(); if (t.mode === 'peint') say('Choisis une couleur, puis touche une brique.'); },
      col: v => { t.c = +v; if (t.mode === 'gomme') t.mode = 'pose'; tray(); }, piece: v => { if (!unlocked(v)) { const w = W.find(w => w.gains.includes(v)); return say(`${Pieces.P[v].name} : à retrouver dans <b>${w.name}</b>.`); } t.id = v; t.mode = 'pose'; tray(); }, photo,
    });
    const tray = () => { const b = $('.boite'), x = b.scrollLeft, order = Pieces.LIST.filter(unlocked).concat(Pieces.LIST.filter(p => !unlocked(p))); b.innerHTML = order.map(p => `<button data-a="piece" data-v="${p}" class="${t.id === p && t.mode === 'pose' ? 'on' : ''}${unlocked(p) ? '' : ' non'}" aria-label="${Pieces.P[p].name}"><img src="${Pieces.thumb(p, t.c)}" alt="" style="transform:scale(.94)"></button>`).join(''); b.scrollLeft = x; $('.teintes').innerHTML = Pieces.COLORS.map((c, i) => `<button data-a="col" data-v="${i}" class="${t.c === i ? 'on' : ''}" style="--c:${c}" aria-label="Couleur ${i + 1}"></button>`).join(''); ['gomme', 'peint'].forEach(m => $(`[data-a=${m}]`).classList.toggle('on', t.mode === m)); };
    tray(); if (!save.built) { save.built = true; store(); say('Touche la dalle pour poser une pièce. Glisse pour tourner autour, pince pour zoomer.'); }
  }
  function photo() { Station.shot(b => { const f = new File([b], 'ma-station.png', { type: 'image/png' }), url = URL.createObjectURL(b); Sound.fx('clic'); open(`<h2>Jolie photo !</h2><img class="cliche" src="${url}" alt="Ma station">${btn('dl', 'Garder la photo', 'main')}${btn('close', 'Fermer')}`); acts.dl = async () => { try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = url; a.download = 'ma-station.png'; a.click(); }; }); }

  /* ---------- Carnet ---------- */
  function carnet() {
    Gl.use(Carte.view); const facts = W.flatMap(w => Mondes.all[w.id].steps.map((s, i) => [s, w, i]).filter(([s]) => s.t === 'fait'));
    show('page', `<header class="tete">${rond('map', 'back', 'Retour')}<h1>Mon carnet</h1><span class="vide-b"></span></header><div class="defile"><section><h2>Mes découvertes</h2><div class="cartes">${facts.map(([s, w, i]) => save.facts.includes(w.id + '.' + i) ? `<button data-a="fait" data-v="${w.id}.${i}" style="--c:${w.c}"><span>${s.photo ? `<img src="img/${s.photo}.webp" alt="">` : DRAW[s.draw]}</span><b>${s.title}</b></button>` : `<div class="secret" style="--c:${w.c}"><span>?</span><b>${w.name}</b></div>`).join('')}</div></section>
      <section><h2>Mes questions</h2>${save.notes.length ? `<ul class="notes">${save.notes.map(n => `<li style="--c:${Data.world(n.w).c}">${esc(n.t)}</li>`).join('')}</ul>` : '<p>Une question te trotte dans la tête ? À la fin de chaque mission, tu peux l’écrire ici.</p>'}</section>
      <section><h2>À essayer en vrai</h2>${W.map(w => `<details style="--c:${w.c}"><summary>${Mondes.all[w.id].real.title}</summary><p>${Mondes.all[w.id].real.text}</p></details>`).join('')}</section></div>`, { fait: v => { const [id, i] = v.split('.'), s = Mondes.all[id].steps[i]; open(`<div class="photo">${image(s)}</div><h2>${s.title}</h2><p>${s.text}</p><p>${s.plus}</p>${btn('close', 'Fermer', 'main')}`); } });
  }

  /* ---------- Réglages et parents ---------- */
  function reglages() { open(`<h2>Réglages</h2>${[['music', 'Musique'], ['sound', 'Bruitages']].map(([k, n]) => `<button class="inter${save.opt[k] ? ' on' : ''}" data-a="opt" data-v="${k}" role="switch" aria-checked="${save.opt[k]}"><span>${n}</span><i></i></button>`).join('')}${btn('parents', 'Coin des parents')}${btn('credits', 'Crédits')}${btn('reset', 'Tout recommencer')}${btn('close', 'Fermer', 'main')}`); acts.opt = (k, b) => { save.opt[k] = !save.opt[k]; store(); Sound.apply(); b.classList.toggle('on', save.opt[k]); b.setAttribute('aria-checked', save.opt[k]); }; acts.reset = () => { open(`<h2>Tout effacer ?</h2><p>La station, les pièces et le carnet seront perdus pour toujours.</p>${btn('close', 'Non, je garde tout', 'main')}${btn('wipe', 'Oui, tout effacer', 'danger')}`); acts.wipe = () => { resetting = true; localStorage.removeItem(KEY); location.reload(); }; }; }
  function parents() {
    const rows = W.map(w => { const o = obs(w.id), q = save.asked.filter(a => a.startsWith(w.id)).length, n = save.notes.filter(a => a.w === w.id).length; return `<tr><th style="--c:${w.c}">${w.name}<small>${Mondes.all[w.id].format}</small></th><td>${o.open}</td><td>${Math.round(o.sec / 60)}</td><td>${q + n}</td><td>${o.bonus}</td><td>${o.hints}</td><td>${o.skips}</td></tr>`; }).join('');
    open(`<h2>Coin des parents</h2><p>Ce ne sont pas des notes, seulement des traces de ce qui attire. Une seule visite ne prouve rien : regardez plutôt ce qui revient.</p><div class="table"><table><tr><td></td><td>Visites</td><td>Minutes de jeu</td><td>Questions</td><td>Défi tenté</td><td>Indices</td><td>Jeux passés</td></tr>${rows}</table></div><p><b>Questions</b> et <b>visites</b> sont les meilleurs signes de curiosité. Beaucoup d’<b>indices</b> n’est pas un échec : demander de l’aide, c’est continuer à chercher. Beaucoup de <b>jeux passés</b> veut souvent dire que c’est trop dur ou trop long.</p><p>Une bonne question à poser après : « Quelle porte t’a donné le plus envie ? »</p><p><small>Ces informations restent dans cet appareil. Rien n’est envoyé.</small></p>${btn('close', 'Fermer', 'main')}`, 'large');
  }
  function credits() { open(`<h2>Crédits</h2><ul class="credits">${Data.CREDITS.map(c => `<li><b>${c[0]}</b><br>${c[1]}, ${c[2]}</li>`).join('')}</ul><p><small>Photos redimensionnées, trouvées sur Wikimedia Commons. Polices Lilita One et Andika (licence OFL). Moteur 3D : three.js (licence MIT).</small></p>${btn('close', 'Fermer', 'main')}`); }

  window.__neb = { get save() { return save; }, map, station, hub: id => hub(Data.world(id), Mondes.all[id]), step: (id, n) => runMission(Data.world(id), n), bonus: id => { hub(Data.world(id), Mondes.all[id]); acts.bonus(); }, carnet };
  $('#tourne').innerHTML = boulon('oh') + '<p>Tourne ton téléphone<br>dans l’autre sens !</p>';
  title();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
