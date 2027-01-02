/* Écrans, déroulement des missions, carnet, station, sauvegarde. */
(function () {
  'use strict';
  const KEY = 'nebula.v1', W = Data.WORLDS, $ = (q, e) => (e || document).querySelector(q), app = $('#app'), modal = $('#modal'), toast = $('#toast'), { ico, boulon } = Art;

  /* ---------- Sauvegarde ---------- obs : ce que le coin des parents raconte */
  /* owned : pièces possédées (posées ou non). won : récompenses déjà données. fiches : 'monde.fiche'. good : questions du quiz réussies.
     at, done, bonus : 'monde.mission'. */
  const fresh = () => ({ v: 3, intro: false, owned: { boulon: 1, b4: 1, b2: 1, rond: 1 }, station: Pieces.START.map(b => b.slice()), at: {}, done: {}, bonus: {}, won: [], fiches: [], good: [], asked: [], real: {}, notes: [], obs: {}, last: 0, opt: { music: true, sound: true } });
  // parties commencées avec la première version : on garde la station, les pièces gagnées et les découvertes
  function migre(s) {
    const n = {}, old = s.at || {}, done = s.done || {}, bonus = s.bonus || {}, real = s.real || {}; (s.station || []).forEach(b => { n[b[0]] = (n[b[0]] || 0) + 1; }); (s.pieces || []).forEach(p => { n[p] = Math.max(1, n[p] || 0); }); if (!s.station) { delete s.station; Object.assign(n, fresh().owned); }
    const F = { 'espace.2': 'lune', 'plantes.2': 'saule', 'plantes.5': 'dionee', 'corps.2': 'coeurs', 'corps.5': 'sang', 'enquete.2': 'koala', 'invention.2': 'anticythere', 'invention.5': 'curiosity' }; s.fiches = (s.facts || []).filter(f => F[f]).map(f => f.split('.')[0] + '.' + F[f]); s.won = []; s.at = {}; s.done = {}; s.bonus = {}; s.real = {};
    ['espace', 'plantes', 'corps', 'enquete', 'invention'].forEach(id => { const [w, i] = Data.ANCIEN[id] || [id, 0], m = Mondes.all[w][i], k = id + '.0'; if (done[id]) { s.done[k] = done[id]; s.won.push(k); m.steps.forEach(q => { if (q.id) s.fiches.push(id + '.' + q.id); }); } if (bonus[id]) { s.bonus[k] = true; s.won.push(k + 'd'); s.fiches.push(id + '.' + m.bonus.concept.id); } if (real[id]) s.real[k] = true; if (old[id]) { let c = 0; const i = m.steps.findIndex(q => q.t !== 'concept' && q.id !== 'chiffre' && c++ === old[id]); if (i > 0) s.at[k] = i; } });
    s.fiches = [...new Set(s.fiches)]; s.owned = n; s.v = 2; delete s.pieces; delete s.facts; return s;
  }
  // ouvert par test.html : un seul jeu, et rien n'est enregistré
  const ESSAI = /^#essai=(\w+)\.(\d+)\.(\d+|d)$/.exec(location.hash);
  // version 2 : les cinq mondes ont été regroupés
  function migre3(s) {
    const A = Data.ANCIEN, cles = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [Data.cle(k), v])), obs = {};
    ['at', 'done', 'bonus', 'real'].forEach(k => { s[k] = cles(s[k]); }); ['won', 'good'].forEach(k => { s[k] = (s[k] || []).map(Data.cle); });
    s.fiches = (s.fiches || []).map(f => { const [w, id] = f.split('.'); return (A[w] ? A[w][0] : w) + '.' + id; }); s.asked = (s.asked || []).map(q => { const [w, i] = q.split('.'); return A[w] ? `${A[w][0]}.${+i + A[w][1] * 3}` : q; });
    (s.notes || []).forEach(n => { if (A[n.w]) n.w = A[n.w][0]; }); Object.entries(s.obs || {}).forEach(([w, o]) => { const q = obs[A[w] ? A[w][0] : w] = obs[A[w] ? A[w][0] : w] || {}; for (const k in o) q[k] = (q[k] || 0) + o[k]; }); s.obs = obs; s.last = 0; s.v = 3; return s;
  }
  let save = fresh(), resetting = !!ESSAI;
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) save = Object.assign(fresh(), s.v === 3 ? s : migre3(s.v === 2 ? s : migre(s)), { opt: Object.assign(fresh().opt, s.opt) }); } catch (e) { /* première partie */ }
  const store = () => { if (resetting) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* stockage refusé */ } };
  const obs = (id, k, n) => { const o = save.obs[id] = save.obs[id] || { open: 0, hints: 0, skips: 0, sec: 0, bonus: 0 }; if (k) { o[k] = (o[k] || 0) + (n === undefined ? 1 : n); store(); } return o; };
  Sound.init(save.opt);
  // compteur : pièces possédées moins pièces posées. Boulon n'est pas compté, il n'y en a qu'un.
  const reste = id => Math.max(0, (save.owned[id] || 0) - save.station.filter(b => b[0] === id).length), total = () => Pieces.LIST.reduce((n, id) => n + (id === 'boulon' ? 0 : reste(id)), 0), own = id => { save.owned[id] = (save.owned[id] || 0) + 1; store(); }, unlocked = id => !!save.owned[id];
  // fiches et questions d'un monde
  const fiches = id => Mondes.all[id].flatMap((m, i) => m.steps.concat(m.bonus.concept).filter(f => f.id).map(f => ({ f, i, k: id + '.' + f.id }))), aFiche = k => save.fiches.includes(k), gardeFiche = (id, f) => { const k = id + '.' + f.id; if (f.id && !aFiche(k)) { save.fiches.push(k); store(); } };
  const questions = id => Mondes.all[id].flatMap((m, i) => m.quiz.map((q, j) => ({ k: `${id}.${i}.${j}`, f: id + '.' + q[0], q: q[1], r: q[2], ok: q[3] }))), pretes = id => questions(id).filter(q => aFiche(q.f) && !save.good.includes(q.k));

  /* ---------- Outils ---------- */
  // espaces insécables avant ? ! : ; » et dans les grands nombres, sans toucher aux balises
  const typo = h => h.split(/(<svg[\s\S]*?<\/svg>|<[^>]*>)/).map(s => s[0] === '<' ? s : s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3})/g, '$1\u00a0').replace(/[a-zà-ÿœ]+(-[a-zà-ÿœ]+)+/gi, '<span class="uni">$&</span>')).join('');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const btn = (a, txt, cls, v) => `<button class="btn ${cls || ''}" data-a="${a}"${v !== undefined ? ` data-v="${v}"` : ''}>${txt}</button>`, rond = (a, ic, lab, cls) => `<button class="rond-b ${cls || ''}" data-a="${a}" aria-label="${lab}">${ico(ic)}</button>`;
  let shut = null; function open(html, cls, onClose) { modal.className = cls || ''; modal.innerHTML = `<div class="feuille" role="dialog" aria-modal="true">${typo(html)}</div>`; modal.hidden = false; shut = onClose === undefined ? close : onClose; } function close() { modal.hidden = true; modal.innerHTML = ''; shut = null; }
  const jeton = n => n ? `<i class="nb" aria-label="${n} pièces à poser">${n}</i>` : '';
  let tt = 0; function say(s) { toast.innerHTML = typo(s); toast.className = 'on'; clearTimeout(tt); tt = setTimeout(() => { toast.className = ''; }, 2600); }
  let acts = {}, screen = ''; function show(name, html, a) { toast.className = ''; screen = name; acts = a || {}; app.className = name; app.innerHTML = typo(html); }
  const click = e => { const b = e.target.closest('[data-a]'); if (!b) { if (e.target === modal && shut) shut(); return; } const f = acts[b.dataset.a] || COMMON[b.dataset.a]; if (f) { Sound.fx('tap'); f(b.dataset.v, b); } };
  app.addEventListener('click', click); modal.addEventListener('click', click);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden && shut) shut(); });
  const COMMON = { close, map: () => { close(); map(); }, station: () => { close(); station(); }, carnet: () => { close(); carnet(); }, reglages, parents, credits };

  /* ---------- Titre et introduction ---------- */
  function title() {
    Gl.use(Carte.view); Carte.sync(save.station); Carte.far(); Sound.mood('carte');
    show('titre', `<h1><small>Opération</small>Nébula</h1><p>Six planètes, des mystères,<br>et une station à reconstruire.</p>${btn('go', save.intro ? 'Continuer' : 'Commencer', 'main')}`, { go: () => { Sound.start(); if (save.intro) map(); else talk(Data.INTRO, () => { save.intro = true; store(); map(true); }); } });
  }
  // dialogue : un appui n'importe où fait avancer
  function talk(lines, next, head) {
    let i = 0; show('dit', `${head || ''}<button class="bulle" data-a="next"><span class="qui"></span><span class="txt"></span><span class="suite">${ico('next')}</span></button>`, Object.assign({ next: () => { if (++i < lines.length) draw(); else next(); } }, missionActs));
    const draw = () => { $('.qui').innerHTML = boulon(lines[i][0]); $('.txt').innerHTML = typo(lines[i][1]); const b = $('.bulle'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); Sound.fx('talk'); }; draw();
  }

  /* ---------- Carte ---------- */
  function map(first) {
    stopGame(); Gl.use(Carte.view); Carte.sync(save.station); Carte.set(save.last); Carte.orbit(); Sound.mood('carte');
    show('carte', `<header>${rond('carnet', 'book', 'Mon carnet')}<span></span>${rond('reglages', 'gear', 'Réglages')}</header><button class="vers" data-a="station">${ico('brick')}<b>Ma station</b>${jeton(total())}</button>
      <section class="monde"><div class="nav"><button class="rond-b" data-a="prev" aria-label="Monde précédent">${ico('back')}</button><div class="pts"></div><button class="rond-b" data-a="suiv" aria-label="Monde suivant">${ico('next')}</button></div><div class="fiche"></div></section>`, { prev: () => Carte.go(Carte.index - 1), suiv: () => Carte.go(Carte.index + 1), land: () => land(Carte.index) });
    const card = () => { const i = Carte.index, w = W[i], ms = Mondes.all[w.id], faites = ms.filter((m, j) => save.done[w.id + '.' + j]).length, q = pretes(w.id).length, vu = obs(w.id).open; save.last = i; store(); const f = $('.fiche'); if (!f) return; f.style.setProperty('--c', w.c); f.innerHTML = `<h2>${w.name}</h2><p class="genre">${w.genre}</p><p>${typo(w.hook)}</p><div class="gains"><div>${w.gains.map(g => `<span class="${unlocked(g) ? 'on' : ''}"><img src="${Pieces.thumb(g, 4)}" alt="${unlocked(g) ? Pieces.P[g].name : 'Pièce à gagner'}"></span>`).join('')}</div><small>${faites} mission${faites > 1 ? 's' : ''} sur ${ms.length}${q ? `<br><b>${q} question${q > 1 ? 's' : ''} prête${q > 1 ? 's' : ''}</b>` : ''}</small></div>${btn('land', vu ? 'Y retourner' : 'Atterrir', 'main')}`; $('.pts').innerHTML = W.map((q, j) => `<i class="${j === i ? 'on' : ''}${Mondes.all[q.id].every((m, n) => save.done[q.id + '.' + n]) ? ' ok' : ''}" style="--c:${q.c}"></i>`).join(''); };
    Carte.onChange(card); Carte.onWorld = i => { if (screen === 'carte') land(i); }; Carte.onStation = () => { if (screen === 'carte') station(); }; card();
    if (first) say('Glisse ton doigt pour faire tourner les mondes. Tu peux commencer par <b>n’importe lequel</b>.');
  }
  function land(i) {
    const w = W[i]; screen = 'vol'; app.className = 'vol'; app.innerHTML = ''; Sound.mood(w.id); obs(w.id, 'open');
    Carte.land(i, () => hub(w)); // sans 3D, land() passe directement à la suite
  }

  /* ---------- Mission ---------- */
  let cur = null, game = null, since = 0;
  const missionActs = { quit: () => pause() };
  function stopGame() { if (game) { game.stop(); obs(cur.w.id, 'sec', Math.min(1800, Math.round((Date.now() - since) / 1000))); game = null; } }
  // barre du haut : chaque étape terminée pose une brique
  const head = (n, hint) => `<header class="tete">${rond('quit', 'close', 'Pause')}<div class="mur" aria-label="Étape ${n + 1}">${cur.m.steps.map((s, i) => `<i class="${i < n ? 'on' : i === n ? 'ici' : ''}"></i>`).join('')}</div>${hint ? rond('hint', 'bulb', 'Un indice', 'aide') : '<span class="vide-b"></span>'}</header>`;
  function pause() { open(`<h2>On fait une pause ?</h2><p>Ta place dans la mission est gardée. Tu peux revenir quand tu veux.</p>${btn('close', 'Je continue', 'main')}${game ? btn('skip', 'Passer ce jeu') : ''}${btn('base', 'Retour à la planète')}${btn('map', 'Changer de monde')}${btn('station', 'Construire ma station')}`, 'menu'); acts.base = () => { close(); stopGame(); hub(cur.w); }; acts.skip = () => { close(); obs(cur.w.id, 'skips'); const f = cur.skip; stopGame(); f(); }; }
  // une mission peut garder sa propre couleur (teinte)
  const vars = (w, m) => { const [c, d] = m && m.teinte || [w.c, w.d]; app.style.setProperty('--c', c); app.style.setProperty('--d', d); };
  function closeUp(w) { Gl.use(Carte.view); Carte.close(W.indexOf(w)); }
  function runMission(w, mi, n) {
    const m = Mondes.all[w.id][mi], k = w.id + '.' + mi; cur = { w, m, mi }; vars(w, m); save.at[k] = n; store(); const s = m.steps[n], next = () => runMission(w, mi, n + 1);
    if (!s) { save.at[k] = 0; save.done[k] = (save.done[k] || 0) + 1; store(); return brique(w, mi, p => { closeUp(w); mission(w, mi, p || true); }); }
    if (s.t === 'dit') { closeUp(w); talk(s.l, next, head(n)); }
    if (s.t === 'concept') concept(w, s, n, next);
    if (s.t === 'fait') { closeUp(w); gardeFiche(w.id, s); Sound.fx('win'); show('fait', `${head(n)}<article><div class="photo">${image(s)}</div><h2>${s.title}</h2><p>${s.text}</p><p class="plus" hidden>${s.plus}</p><div class="suite-f">${btn('more', `${boulon('joie')}<span>Raconte !</span>`, 'main raconte')}${btn('next', 'Continuer', 'petit')}</div></article>`, { quit: missionActs.quit, next, more: (v, b) => { $('.plus').hidden = false; b.remove(); const c = $('.suite-f .btn'); c.classList.remove('petit'); c.classList.add('main'); $('.plus').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }); }
    // la fiche du concept, lue juste avant, rejoint le classeur une fois le jeu terminé ou passé
    if (s.t === 'jeu') play(w, s, { head: n, next: () => { const c = m.steps[n - 1]; if (c && c.t === 'concept') gardeFiche(w.id, c); next(); } });
  }
  function concept(w, s, n, next) { closeUp(w); Sound.fx('talk'); show('fait', `${head(n)}<article class="concept"><div class="photo">${image(s)}</div><p class="avant">Bon à savoir avant de jouer</p><h2>${s.title}</h2><p>${s.text}</p>${btn('next', 'À moi de jouer !', 'main')}</article>`, { quit: missionActs.quit, next }); }
  function play(w, s, o) {
    stopGame(); Gl.use(null); vars(w, cur.m); let hints = 0, ended = false; cur.skip = o.next;
    show('jeu', `${head(o.head, true)}<div class="sous"><b>${s.name}</b><span class="part"></span></div><div class="zone"></div><footer class="parle"><span class="qui">${boulon('')}</span><p class="txt" aria-live="polite"></p></footer>`, {
      quit: missionActs.quit, hint: () => { if (ended || !game) return; hints++; obs(w.id, 'hints'); api.say(game.hint(Math.min(3, hints)), 'pense'); const b = $('.aide'); b.dataset.n = Math.min(3, hints); if (hints === 3 && game.solve) setTimeout(() => say('Toujours coincé ? Touche encore l’ampoule : Boulon le fera avec toi.'), 1500); if (hints > 3 && game.solve) { game.solve(); } },
    });
    const api = { say: (t, mood) => { const q = $('.parle .qui'); if (!q || ended) return; q.innerHTML = boulon(mood); $('.parle .txt').innerHTML = typo(t); const f = $('.parle'); f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop'); Sound.fx('talk'); }, part: (i, n) => { hints = 0; const p = $('.part'); if (p) p.innerHTML = Array.from({ length: n }, (_, j) => `<i class="${j < i ? 'on' : j === i ? 'ici' : ''}"></i>`).join(''); const b = $('.aide'); if (b) delete b.dataset.n; }, win: () => { if (ended) return; ended = true; stopGame(); Sound.fx('win'); o.next(); } };
    since = Date.now(); game = s.f($('.zone'), api, s.opts || {}); window.__jeu = game; window.__api = api;
  }
  // refaire un jeu, ou toutes les étapes d'une enquête d'affilée
  function enchaine(w, m, l, fin) { play(w, m.steps[l[0]], { head: m.steps.length, next: () => l.length > 1 ? enchaine(w, m, l.slice(1), fin) : fin() }); }
  // fin d'une mission : une brique de base, au choix, la première fois
  const choix = () => `<div class="choisis">${Pieces.BASE.map((p, i) => `<button data-a="prend" data-v="${p}" aria-label="${Pieces.P[p].name}"><img src="${Pieces.thumb(p, [4, 8, 5, 6, 3, 9][i])}" alt=""><small>${Pieces.P[p].name}</small></button>`).join('')}</div>`, recue = p => `<p class="gagnee"><img src="${Pieces.thumb(p, 4)}" alt=""><span><b>${Pieces.P[p].name}</b> : elle est à toi !</span></p>`;
  function brique(w, mi, next) {
    const k = w.id + '.' + mi; if (save.won.includes(k)) return next(); closeUp(w); Sound.fx('win');
    show('gagne', `${boulon('joie')}<h2>Mission accomplie !</h2><p>Choisis ta brique pour la station.</p>${choix()}`, { prend: p => { if (save.won.includes(k)) return; save.won.push(k); own(p); Sound.fx('piece'); next(p); } });
  }
  // fin d'un défi : sa pièce spéciale, la première fois
  function gain(w, k, n, next) {
    if (save.won.includes(k)) return next(); const id = w.gains[n]; save.won.push(k); own(id); closeUp(w); Sound.fx('win');
    show('gagne', `<div class="eclats" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--r:${34 + i % 3 * 9}vmin;--k:${Pieces.COLORS[3 + i % 8]}"></i>`).join('')}</div><p>Tu gagnes une pièce spéciale !</p><img src="${Pieces.thumb(id, 4)}" alt=""><h2>${Pieces.P[id].name}</h2><div class="row">${btn('station', 'La poser')}${btn('next', 'Continuer', 'main')}</div>`, { next }); setTimeout(() => Sound.fx('piece'), 350);
  }
  const image = s => s.photo ? `<img src="img/${s.photo}.webp" alt="${s.alt}"><small>vraie photo</small>` : Dessins[s.draw];

  /* ---------- Camp de base d'un monde ---------- premier niveau : missions, classeur, quiz, curiosités, essais. La flèche remonte d'un niveau. */
  const pl = (n, t) => `${n} ${t}${n > 1 ? 's' : ''}`;
  function vue(w, titre, html, a, retour) { stopGame(); cur = { w }; vars(w); closeUp(w); show('camp', `<header class="tete">${rond('retour', 'back', 'Retour')}<h1>${titre}</h1><button class="solde" data-a="station" aria-label="Ma station">${ico('brick')}<b>${total()}</b></button></header><div class="defile">${html}</div>`, Object.assign({ retour: retour || (() => hub(w)) }, a)); }
  function hub(w) {
    const id = w.id, ms = Mondes.all[id], nf = fiches(id).filter(f => aFiche(f.k)).length, qs = pretes(id).length, qo = questions(id).filter(q => aFiche(q.f)).length, faites = ms.filter((m, i) => finie(w, i)), na = faites.flatMap(m => m.asks).length;
    // un élément n'apparaît que lorsqu'il contient quelque chose
    const tuile = (a, ic, t, p, n) => `<button class="tuile ${a}" data-a="${a}">${ico(ic)}<b>${t}</b><small>${p}</small>${n ? `<i class="nb">${n}</i>` : ''}</button>`, rangee = l => l ? `<div class="tuiles">${l}</div>` : '';
    vue(w, w.name, `${rangee((nf ? tuile('classeur', 'cards', 'Le classeur', pl(nf, 'fiche')) : '') + (qo ? tuile('quiz', 'star', 'Le quiz', qs ? `${pl(qs, 'brique')} à gagner` : 'Tout est trouvé !', qs) : ''))}
      ${ms.map((m, i) => { const k = id + '.' + i, d = save.done[k]; return `<button class="mission${d ? ' faite' : ''}" data-a="mission" data-v="${i}"><span class="mi"><small>Mission ${i + 1}${d ? ' · réussie' : save.at[k] ? ' · en cours' : ''}</small><b>${m.title}</b><span>${m.pitch}</span></span><span class="lots"><i class="${save.won.includes(k + 'd') ? 'on' : ''}"><img src="${Pieces.thumb(w.gains[i], 4)}" alt=""></i></span></button>`; }).join('')}
      ${rangee(faites.length ? tuile('curieux', 'ask', 'Questions curieuses', pl(na, 'question')) + tuile('essais', 'flask', 'À essayer en vrai', pl(faites.length, 'expérience')) : '')}
      <div class="row fin">${btn('station', 'Ma station')}${btn('map', 'Autre monde', 'main')}</div>`, { retour: () => map(), classeur: () => classeur(w), quiz: () => quizMenu(w), mission: i => mission(w, +i), curieux: () => curieux(w), essais: () => essais(w) });
  }
  // fiche d'une mission. Une fois la mission terminée, elle réunit tout ce qui permet d'aller plus loin. bravo : on vient de la finir (ou la brique choisie)
  function mission(w, mi, bravo) {
    const m = Mondes.all[w.id][mi], k = w.id + '.' + mi, at = save.at[k] || 0, d = save.done[k], back = () => { closeUp(w); mission(w, mi); }, jeux = Mondes.jeux(m), g = Pieces.P[w.gains[mi]].name, aToi = save.won.includes(k + 'd');
    const lot = `<div class="lot"><img src="${Pieces.thumb(w.gains[mi], 4)}" alt=""><span>${aToi ? 'Pièce spéciale gagnée : ' : 'Pièce spéciale à gagner : '}<b>${g}</b></span></div>`, rejoue = jeux.map((j, i) => d || j.l[j.l.length - 1] < at ? btn('again', j.name, '', i) : '').join('');
    vue(w, 'Mission ' + (mi + 1), d ? `${bravo ? `<div class="bravo">${boulon('joie')}<p><b>Mission accomplie, capitaine !</b><br>Et si on allait plus loin ? Choisis ce qui te tente.</p></div>${Pieces.P[bravo] ? recue(bravo) : ''}` : ''}<section><h2>${m.title}</h2><p>${m.pitch}</p>${save.won.includes(k) ? '' : btn('brique', 'Choisir ma brique', 'main')}</section>
      <section class="defi"><h2>Le défi</h2><b>${m.bonus.name}</b><p>${m.bonus.text}</p>${lot}${btn('bonus', save.bonus[k] ? 'Rejouer le défi' : 'Tenter le défi', save.bonus[k] ? '' : 'main')}</section>
      ${blocQuiz(w, mi, 'Le quiz')}<section><h2>Questions curieuses</h2>${listeQ(w, mi)}${maQuestion}</section>${blocReal(w, mi, 'À essayer en vrai')}
      <section><h2>Rejouer</h2><div class="rejouer">${rejoue}</div>${btn('go', at ? 'Reprendre la mission' : 'Refaire toute la mission')}</section>` : `<section><h2>${m.title}</h2><p>${m.pitch}</p><p>À la fin, tu choisis une <b>brique</b> pour ta station.</p>${btn('go', at ? 'Reprendre la mission' : 'Commencer la mission', 'main')}${at ? btn('debut', 'Repartir du début') : ''}</section>
      <section class="defi"><h2>Le défi</h2><p>« ${m.bonus.name} » t’attend à la fin de la mission.</p>${lot}</section>${rejoue ? `<section><h2>Rejouer un jeu</h2><div class="rejouer">${rejoue}</div></section>` : ''}`, Object.assign({
      go: () => runMission(w, mi, at), debut: () => runMission(w, mi, 0), again: i => { cur = { w, m, mi }; enchaine(w, m, jeux[i].l, back); }, quit: missionActs.quit, brique: () => brique(w, mi, p => { closeUp(w); mission(w, mi, p); }), quizde: i => quiz(w, +i, back),
      bonus: () => { obs(w.id, 'bonus'); cur = { w, m, mi }; concept(w, m.bonus.concept, m.steps.length, () => { cur = { w, m, mi }; play(w, m.bonus, { head: m.steps.length, next: () => { gardeFiche(w.id, m.bonus.concept); save.bonus[k] = true; store(); gain(w, k + 'd', mi, back); } }); cur.skip = () => { gardeFiche(w.id, m.bonus.concept); back(); }; }); },
    }, plusLoin(w)));
  }

  /* ---------- Classeur ---------- */
  const carteFiche = (w, { f, k }) => `<button data-a="fiche" data-v="${k}" style="--c:${w.c}"><span>${f.photo ? `<img src="img/${f.photo}.webp" alt="">` : Dessins[f.draw]}</span><b>${f.title}</b></button>`;
  function lire(k) { // une fiche en grand, avec passage à la suivante
    const id = k.split('.')[0], l = fiches(id).filter(f => aFiche(f.k)), i = l.findIndex(f => f.k === k), f = l[i].f, va = j => { close(); lire(l[(j + l.length) % l.length].k); };
    open(`<div class="photo">${image(f)}</div><h2>${f.title}</h2><p>${f.text}</p>${f.plus ? `<p class="plus">${f.plus}</p>` : ''}${l.length > 1 ? `<div class="feuillette">${rond('avant', 'back', 'Fiche précédente')}<span>${i + 1} / ${l.length}</span>${rond('apres', 'next', 'Fiche suivante')}</div>` : ''}${btn('close', 'Fermer', 'main')}`, 'lecture'); acts.avant = () => va(i - 1); acts.apres = () => va(i + 1);
  }
  // les écrans du menu sont rangés par mission, et ne montrent que ce qui est débloqué
  const parMission = (w, f) => Mondes.all[w.id].map(f).join('');
  function classeur(w) {
    const fs = fiches(w.id).filter(f => aFiche(f.k)); vue(w, 'Le classeur', parMission(w, (m, i) => { const l = fs.filter(f => f.i === i); return l.length ? `<section><h2>${m.title}</h2><div class="cartes">${l.map(f => carteFiche(w, f)).join('')}</div></section>` : ''; }), { fiche: lire });
  }

  /* ---------- Quiz ---------- une bonne réponse = une brique de base, au choix. Une question ratée revient plus tard, sans pénalité. */
  const duQuiz = (l, w, mi) => l.filter(q => q.k.startsWith(`${w.id}.${mi}.`));
  function blocQuiz(w, mi, titre) {
    const l = duQuiz(questions(w.id), w, mi), ici = l.filter(q => aFiche(q.f)), n = duQuiz(pretes(w.id), w, mi).length, bonus = l.length - ici.length; if (!ici.length) return '';
    return `<section class="quiz-m"><h2>${titre}</h2><p>${n ? `${pl(n, 'question')} pour gagner ${n > 1 ? `<b>${n} briques</b>` : '<b>une brique</b>'}.` : 'Tu as répondu à tout !'}${bonus && finie(w, mi) ? ` Le défi en débloque ${bonus > 1 ? `${bonus} de plus` : 'une de plus'}.` : ''}</p>${n ? btn('quizde', 'Répondre', 'main', mi) : ''}</section>`;
  }
  function quizMenu(w) { vue(w, 'Le quiz', parMission(w, (m, i) => blocQuiz(w, i, m.title)) || '<section><p>Joue une mission pour débloquer des questions.</p></section>', { quizde: i => quiz(w, +i, () => quizMenu(w)) }); }
  function quiz(w, mi, retour) {
    const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let info = '', file = mix(duQuiz(pretes(w.id), w, mi)), q = null, rep = [], fini = false;
    const suivante = () => {
      q = file.shift(); fini = false; if (!q) { const reste = duQuiz(questions(w.id), w, mi).filter(z => !save.good.includes(z.k)).length; return vue(w, 'Le quiz', `<section class="quizz vide-q">${info}${boulon('joie')}<h2>${reste ? 'Plus de question pour l’instant' : 'Tu as tout trouvé !'}</h2><p>${reste ? `Il en reste ${reste > 1 ? `<b>${reste}</b>` : '<b>une</b>'} à débloquer : continue la mission, ou tente son défi.` : 'Cette mission n’a plus de secret pour toi.'}</p>${btn('retour', 'Continuer', 'main')}</section>`, {}, retour); }
      rep = mix(q.r.map((t, i) => [t, !i])); vue(w, 'Le quiz', `<section class="quizz">${info}<p class="compte-q">${file.length ? `Encore ${pl(file.length, 'question')} après celle-ci` : 'Dernière question'}</p><h2>${q.q}</h2><div class="reps">${rep.map((r, i) => `<button class="rep" data-a="rep" data-v="${i}">${r[0]}</button>`).join('')}</div><div class="suite-q" aria-live="polite"></div></section>`, { rep: repond, prend, relire: () => lire(q.f), autre: suivante }, retour);
    };
    const bas = h => { const z = $('.suite-q'); z.innerHTML = typo(h); z.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    function repond(i, b) {
      if (fini) return; fini = true; const ok = rep[i][1]; app.querySelectorAll('.rep').forEach(z => { z.disabled = true; }); b.classList.add(ok ? 'juste' : 'non');
      if (ok) { Sound.fx('good'); bas(`<p class="plus"><b>Oui !</b> ${q.ok}</p><h2>Choisis ta brique</h2>${choix()}`); }
      else { Sound.fx('soft'); file.push(q); bas(`<p class="plus"><b>Pas tout à fait.</b> La réponse se cache dans une fiche de ton classeur. Cette question reviendra plus tard.</p>${btn('relire', 'Relire la fiche', 'main')}${btn('autre', file.length > 1 ? 'Une autre question' : 'Réessayer')}`); }
    }
    function prend(p) { if (!q || save.good.includes(q.k)) return; save.good.push(q.k); own(p); Sound.fx('piece'); info = recue(p); suivante(); info = ''; }
    suivante();
  }

  /* ---------- Questions curieuses et expériences ---------- */
  // questions curieuses et expériences : elles arrivent quand leur mission est terminée
  const finie = (w, i) => !!save.done[w.id + '.' + i], maQuestion = `<button class="question moi" data-a="mine">${ico('bulb')}<span>J’ai une autre question !</span></button>`;
  const toutesQ = w => Mondes.all[w.id].flatMap((m, j) => m.asks.map(a => [a[0], a[1], j]));
  const listeQ = (w, mi) => toutesQ(w).map((a, i) => a[2] !== mi ? '' : `<button class="question${save.asked.includes(w.id + '.' + i) ? ' vu' : ''}" data-a="ask" data-v="${i}">${ico('ask')}<span>${a[0]}</span></button>`).join('');
  const schema = r => `<div class="schema" aria-hidden="true">${Dessins[r.draw]}</div>`;
  const blocReal = (w, i, sur) => { const r = Mondes.all[w.id][i].real; return `<section class="vrai">${sur ? `<h2>${sur}</h2><b>${r.title}</b>` : `<h2>${r.title}</h2>`}${schema(r)}<p>${r.text}</p>${save.real[w.id + '.' + i] ? `<p class="plus">${r.answer}</p>` : btn('real', 'J’ai essayé, ou je veux savoir', '', i)}</section>`; };
  // actions communes aux écrans et à la fiche d'une mission
  const plusLoin = w => ({
    ask: (i, b) => { const k = w.id + '.' + i, a = toutesQ(w)[i]; if (!save.asked.includes(k)) { save.asked.push(k); store(); } open(`<h2>${a[0]}</h2><p>${a[1]}</p>${btn('close', 'D’accord !', 'main')}`); b.classList.add('vu'); },
    mine: () => { open(`<h2>Ta question</h2><p>Écris-la ici. Elle sera gardée dans ton carnet, pour la chercher avec quelqu’un.</p><textarea maxlength="240" rows="3" aria-label="Ta question" placeholder="Et pourquoi…"></textarea>${btn('keep', 'Garder ma question', 'main')}${btn('close', 'Annuler')}`); $('textarea', modal).focus(); },
    keep: () => { const v = $('textarea', modal).value.trim(); if (v) { save.notes.push({ w: w.id, t: v }); store(); say('C’est noté dans ton carnet !'); Sound.fx('good'); } close(); },
    real: (i, b) => { save.real[w.id + '.' + i] = true; store(); b.outerHTML = typo(`<p class="plus">${Mondes.all[w.id][i].real.answer}</p>`); },
  });
  function curieux(w) { vue(w, 'Questions curieuses', parMission(w, (m, i) => finie(w, i) ? `<section><h2>${m.title}</h2>${listeQ(w, i)}</section>` : '') + `<section><h2>Et toi ?</h2>${maQuestion}</section>`, plusLoin(w)); }
  function essais(w) { vue(w, 'À essayer en vrai', parMission(w, (m, i) => finie(w, i) ? blocReal(w, i) : ''), plusLoin(w)); }

  /* ---------- Station ---------- */
  function station() {
    stopGame(); if (!Station.ok) return say('La station a besoin de la 3D, que cet appareil ne propose pas.'); let pret = false; Station.load(save.station); Station.onChange = l => { save.station = l; store(); if (pret) tray(); }; Station.say = say; Station.reste = reste; Station.vide = id => { Sound.fx('soft'); say(manque(id)); }; Gl.use(Station.view); Sound.mood('station'); const t = Station.tool, libre = () => Pieces.LIST.find(p => reste(p)); if (!reste(t.id)) t.id = libre() || 'b1'; t.mode = 'pose';
    const manque = id => { const w = W.find(w => w.gains.includes(id)); return save.owned[id] ? `Tu as posé toutes tes pièces « ${Pieces.P[id].name} ».${!Pieces.BASE.includes(id) ? '' : ' Réponds à un <b>quiz</b> pour en gagner !'}` : w ? `${Pieces.P[id].name} : à gagner dans un <b>défi</b> de ${w.name}.` : `${Pieces.P[id].name} : termine une mission ou réponds à un <b>quiz</b> pour en gagner.`; };
    show('station', `<header>${rond('map', 'back', 'Retour aux mondes')}<h1>Ma station<small class="solde-s"></small></h1>${rond('photo', 'camera', 'Photo')}</header><div class="outils"><div class="modes">${rond('undo', 'undo', 'Annuler')}${rond('turn', 'turn', 'Tourner la pièce')}${rond('peint', 'drop', 'Repeindre')}${rond('gomme', 'erase', 'Enlever')}</div><div class="teintes"></div><div class="boite"></div></div>`, {
      undo: () => { if (!Station.undo()) say('Rien à annuler.'); }, turn: () => { t.r = (t.r + 1) % 4; t.mode = 'pose'; tray(); say(['Pièce de face', 'Un quart de tour', 'Un demi-tour', 'Trois quarts de tour'][t.r]); },
      gomme: () => { t.mode = t.mode === 'gomme' ? 'pose' : 'gomme'; tray(); if (t.mode === 'gomme') say('Touche une pièce pour l’enlever.'); }, peint: () => { t.mode = t.mode === 'peint' ? 'pose' : 'peint'; tray(); if (t.mode === 'peint') say('Choisis une couleur, puis touche une brique.'); },
      col: v => { t.c = +v; if (t.mode === 'gomme') t.mode = 'pose'; tray(); }, piece: v => { if (!reste(v)) { Sound.fx('soft'); return say(manque(v)); } t.id = v; t.mode = 'pose'; tray(); }, photo,
    });
    const tray = () => { const b = $('.boite'); if (!b) return; if (!reste(t.id) && libre()) t.id = libre(); const x = b.scrollLeft, l = Pieces.LIST.filter(p => p === 'boulon' ? reste(p) : save.owned[p] || Pieces.BASE.includes(p) || W.some(w => w.gains.includes(p))), order = l.filter(reste).concat(l.filter(p => !reste(p))), n = total(); b.innerHTML = order.map(p => { const r = reste(p); return `<button data-a="piece" data-v="${p}" class="${r && t.id === p && t.mode === 'pose' ? 'on' : ''}${r ? '' : save.owned[p] || Pieces.BASE.includes(p) ? ' zero' : ' non'}" aria-label="${Pieces.P[p].name}, ${r} à poser"><img src="${Pieces.thumb(p, t.c)}" alt="">${r ? `<i class="nb">${r}</i>` : ''}</button>`; }).join(''); b.scrollLeft = x; $('.solde-s').textContent = n ? pl(n, 'pièce') + ' à poser' : 'Gagne des pièces sur les planètes !'; $('.teintes').innerHTML = Pieces.COLORS.map((c, i) => `<button data-a="col" data-v="${i}" class="${t.c === i ? 'on' : ''}" style="--c:${c}" aria-label="Couleur ${i + 1}"></button>`).join(''); ['gomme', 'peint'].forEach(m => $(`[data-a=${m}]`).classList.toggle('on', t.mode === m)); };
    pret = true; tray(); if (!save.built) { save.built = true; store(); say(total() ? 'Touche la dalle pour poser une pièce. Glisse pour tourner autour, pince pour zoomer.' : 'Voici ta station ! Pour l’agrandir, gagne des <b>briques</b> dans les missions et les quiz, et des <b>pièces spéciales</b> dans les défis.'); }
  }
  function photo() { Station.shot(b => { const f = new File([b], 'ma-station.png', { type: 'image/png' }), url = URL.createObjectURL(b); Sound.fx('clic'); open(`<h2>Jolie photo !</h2><img class="cliche" src="${url}" alt="Ma station">${btn('dl', 'Garder la photo', 'main')}${btn('close', 'Fermer')}`); acts.dl = async () => { try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = url; a.download = 'ma-station.png'; a.click(); }; }); }

  /* ---------- Carnet ---------- */
  function carnet() {
    Gl.use(Carte.view); const l = W.map(w => [w, fiches(w.id)]).map(([w, f]) => [w, f.filter(x => aFiche(x.k))]);
    show('page', `<header class="tete">${rond('map', 'back', 'Retour')}<h1>Mon carnet</h1><span class="vide-b"></span></header><div class="defile">${l.some(x => x[1].length) ? l.filter(x => x[1].length).map(([w, f]) => `<section><h2>${w.name} <small>${pl(f.length, 'fiche')}</small></h2><div class="cartes">${f.map(x => carteFiche(w, x)).join('')}</div></section>`).join('') : '<section><h2>Mes fiches</h2><p>Chaque mission t’apporte des fiches. Tu les retrouveras toutes ici, et dans le classeur de chaque planète.</p></section>'}
      <section><h2>Mes questions</h2>${save.notes.length ? `<ul class="notes">${save.notes.map(n => `<li style="--c:${Data.world(n.w).c}">${esc(n.t)}</li>`).join('')}</ul>` : '<p>Une question te trotte dans la tête ? Écris-la dans les « Questions curieuses » d’une planète.</p>'}</section>
      <section><h2>À essayer en vrai</h2>${W.flatMap(w => Mondes.all[w.id].filter((m, i) => finie(w, i)).map(m => `<details style="--c:${w.c}"><summary>${m.real.title}</summary>${schema(m.real)}<p>${m.real.text}</p></details>`)).join('') || '<p>Chaque mission terminée débloque une expérience à faire à la maison.</p>'}</section></div>`, { fiche: lire });
  }

  /* ---------- Réglages et parents ---------- */
  function reglages() { open(`<h2>Réglages</h2>${[['music', 'Musique'], ['sound', 'Bruitages']].map(([k, n]) => `<button class="inter${save.opt[k] ? ' on' : ''}" data-a="opt" data-v="${k}" role="switch" aria-checked="${save.opt[k]}"><span>${n}</span><i></i></button>`).join('')}${btn('parents', 'Coin des parents')}${btn('credits', 'Crédits')}${btn('reset', 'Tout recommencer')}${btn('close', 'Fermer', 'main')}`); acts.opt = (k, b) => { save.opt[k] = !save.opt[k]; store(); Sound.apply(); b.classList.toggle('on', save.opt[k]); b.setAttribute('aria-checked', save.opt[k]); }; acts.reset = () => { open(`<h2>Tout effacer ?</h2><p>La station, les pièces et le carnet seront perdus pour toujours.</p>${btn('close', 'Non, je garde tout', 'main')}${btn('wipe', 'Oui, tout effacer', 'danger')}`); acts.wipe = () => { resetting = true; localStorage.removeItem(KEY); location.reload(); }; }; }
  function parents() {
    const rows = W.map(w => { const o = obs(w.id), q = save.asked.filter(a => a.startsWith(w.id)).length, qz = save.good.filter(a => a.startsWith(w.id + '.')).length, n = save.notes.filter(a => a.w === w.id).length; return `<tr><th style="--c:${w.c}">${w.name}<small>${Mondes.all[w.id].map(m => m.format).join(', ')}</small></th><td>${o.open}</td><td>${Math.round(o.sec / 60)}</td><td>${q + n}</td><td>${qz}/${questions(w.id).length}</td><td>${o.bonus}</td><td>${o.hints}</td><td>${o.skips}</td></tr>`; }).join('');
    open(`<h2>Coin des parents</h2><p>Ce ne sont pas des notes, seulement des traces de ce qui attire. Une seule visite ne prouve rien : regardez plutôt ce qui revient.</p><div class="table"><table><tr><td></td><td>Visites</td><td>Minutes de jeu</td><td>Questions</td><td>Quiz</td><td>Défi tenté</td><td>Indices</td><td>Jeux passés</td></tr>${rows}</table></div><p><b>Comment gagner des pièces ?</b> Une brique de base, au choix de l’enfant, à la fin de chaque mission et pour chaque bonne réponse au quiz. Une pièce spéciale à la fin de chaque défi. Toujours la première fois seulement. La construction reste donc une récompense, pas l’activité principale.</p><p><b>Questions</b> et <b>visites</b> sont les meilleurs signes de curiosité. Beaucoup d’<b>indices</b> n’est pas un échec : demander de l’aide, c’est continuer à chercher. Beaucoup de <b>jeux passés</b> veut souvent dire que c’est trop dur ou trop long.</p><p>Une bonne question à poser après : « Quelle porte t’a donné le plus envie ? »</p><p><small>Ces informations restent dans cet appareil. Rien n’est envoyé.</small></p>${btn('close', 'Fermer', 'main')}`, 'large');
  }
  function credits() { open(`<h2>Crédits</h2><ul class="credits">${Data.CREDITS.map(c => `<li><b>${c[0]}</b><br>${c[1]}, ${c[2]}</li>`).join('')}</ul><p><small>Photos redimensionnées, trouvées sur Wikimedia Commons. Polices Lilita One et Andika (licence OFL). Moteur 3D : three.js (licence MIT).</small></p>${btn('close', 'Fermer', 'main')}`); }

  window.__neb = { get save() { return save; }, map, station, carnet, total, reste, hub: id => hub(Data.world(id)), step: (id, mi, n) => runMission(Data.world(id), mi, n), mission: (id, mi) => mission(Data.world(id), mi), bonus: (id, mi) => { const w = Data.world(id), m = Mondes.all[id][mi]; save.done[id + '.' + mi] = save.done[id + '.' + mi] || 1; mission(w, mi); acts.bonus(); }, classeur: id => classeur(Data.world(id)), quiz: (id, mi) => mi === undefined ? quizMenu(Data.world(id)) : quiz(Data.world(id), mi, () => mission(Data.world(id), mi)), fiches, questions, lire };
  $('#tourne').innerHTML = boulon('oh') + '<p>Tourne ton téléphone<br>dans l’autre sens !</p>';
  function essai() {
    const w = Data.world(ESSAI[1]), mi = +ESSAI[2], m = Mondes.all[w.id][mi], d = ESSAI[3] === 'd', dire = q => { if (parent === window) location.href = 'test.html'; else parent.postMessage(q, '*'); };
    cur = { w, m, mi }; Sound.mood(w.id); missionActs.quit = () => dire('quitter');
    const fin = () => dire('fini'); if (d) play(w, m.bonus, { head: m.steps.length, next: fin }); else enchaine(w, m, Mondes.jeux(m).find(j => j.l[0] === +ESSAI[3]).l, fin);
  }
  if (ESSAI) essai(); else title();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
