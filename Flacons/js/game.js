/* Affichage, commandes, sons et sauvegarde. */
(function () {
  'use strict';
  const L = Logic, M = Mix, { CHAPTERS, RANKS, BOOKS, scene, LUMA } = Story;
  const { COLORS, DARK_MARK, FW, FH, LIP, surface, angleFor } = Art;
  const $ = (s, e) => (e || document).querySelector(s);
  const app = $('#app'), modal = $('#modal'), toastEl = $('#toast'), bg = $('#bg');
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DIFFS = {
    facile: { name: 'Facile', c: 4, txt: '4 couleurs, pour s’échauffer' },
    moyen: { name: 'Moyen', c: 6, txt: '6 couleurs, ça se corse' },
    difficile: { name: 'Difficile', c: 8, txt: '8 couleurs, il faut prévoir' },
    expert: { name: 'Expert', c: 10, txt: '10 couleurs, pour les as' },
    // Mélanges (seconde histoire). at = niveau [chapitre, niveau] qui ouvre la difficulté, en comptant à partir de 0
    mfacile: { name: 'Facile', mix: { o: [4, 3, 5], n: 1, b: 3, e: 2 }, at: [7, 2], txt: '1 couleur à fabriquer' },
    mmoyen: { name: 'Moyen', mix: { o: [4, 3, 5, 6], n: 2, b: 4, e: 1 }, at: [8, 3], txt: '2 couleurs à fabriquer' },
    mdifficile: { name: 'Difficile', mix: { o: [4, 3, 5, 6, 13, 12, 14], n: 3, b: 5, e: 1 }, at: [9, 4], txt: '3 couleurs à fabriquer' },
    mexpert: { name: 'Expert', mix: { o: [8, 7, 9, 12, 13, 14, 6], n: 3, b: 5, e: 1 }, at: [11, 2], txt: 'Des mélanges de mélanges' }
  };
  const HINTS = 3;

  /* ---------- Sauvegarde (sur le téléphone uniquement) ---------- */
  const KEY = 'flacons.v1';
  const save = { stars: {}, seen: {}, wins: {}, sound: true, music: true, symbols: false, mystery: false, current: null, party: null };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* première partie */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* mode privé */ } };

  /* ---------- Progression ---------- */
  const lid = (ch, l) => ch + '-' + l;
  const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);
  const doneIn = ch => CHAPTERS[ch].levels.filter((_, l) => save.stars[lid(ch, l)]).length;
  const chapDone = ch => doneIn(ch) === CHAPTERS[ch].levels.length;
  // Chaque histoire compte ses propres étoiles pour ouvrir ses chapitres
  const PER_BOOK = 7, bookOf = ch => CHAPTERS[ch].book, chNo = ch => ch % PER_BOOK + 1;
  // Le chemin se sépare après le chapitre 4 de l'histoire 1 : l'histoire 2 s'ouvre, la première continue
  const FORK = 3, bookOpen = b => b === 0 || !!save.book2 || chapDone(FORK), bookDone = b => chapDone(b * PER_BOOK + PER_BOOK - 1);
  const bookStars = b => Object.entries(save.stars).reduce((n, [k, s]) => n + (bookOf(parseInt(k, 10)) === b ? s : 0), 0);
  const chapOpen = ch => ch % PER_BOOK === 0 ? bookOpen(bookOf(ch)) : (chapDone(ch - 1) && bookStars(bookOf(ch)) >= CHAPTERS[ch].gate);
  const levelOpen = (ch, l) => chapOpen(ch) && (l === 0 || !!save.stars[lid(ch, l - 1)]);
  const maxStars = () => 3 * CHAPTERS.reduce((n, c) => n + (bookOpen(c.book) ? c.levels.length : 0), 0);
  /* Partie libre : une difficulté s'ouvre quand on réussit, dans la quête, un premier niveau
     avec autant de couleurs. Facile est toujours ouverte, et une difficulté déjà gagnée le reste. */
  for (const d of Object.values(DIFFS)) if (!d.mix) CHAPTERS.some((c, ch) => {
    const l = c.levels.findIndex(v => v.c >= d.c);
    if (l >= 0) d.at = [ch, l];
    return l >= 0;
  });
  const diffOpen = k => k === 'facile' || !!save.wins[k] || !!(save.kept && save.kept[k]) || !!save.stars[lid(...DIFFS[k].at)];
  const openDiffs = () => Object.keys(DIFFS).filter(diffOpen);
  // Fin d'une histoire : à fêter une seule fois (y compris si elle était déjà finie avant cette version)
  function checkBooks() {
    if (save.party) return;
    if (bookOpen(1) && !save.book2) save.party = 'livre2';
    else if (bookDone(0) && !save.fin1) save.party = 'fin1';
    else if (bookDone(1) && !save.fin) save.party = 'fin';
  }
  if (save.fin1 == null) save.fin1 = bookDone(0) ? 1 : 0; // déjà fêtée dans une version précédente
  // Histoire affichée sur la carte : la dernière jouée
  let view = save.view != null ? save.view : bookOpen(1) && (bookDone(0) || bookStars(1)) ? 1 : 0;
  const setView = b => { view = save.view = b; store(); };
  function rankOf(n) { let i = 0; while (i + 1 < RANKS.length && n >= RANKS[i + 1].at) i++; return i; }

  /* ---------- Sons (voir audio.js) ---------- */
  const sfx = Sound.play, soundPrefs = () => Sound.set(save.sound, save.music);
  soundPrefs();

  // petit coup sur le bois pour tous les boutons, sauf ceux qui ont leur propre son
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b && !b.disabled && !b.closest('.board') && !/^(undo|hint|extra)$/.test(b.dataset.a || '')) sfx('button');
  });

  /* ---------- Petits morceaux d'interface ---------- */
  const ico = n => `<svg class="ico" aria-hidden="true"><use href="#${n}"/></svg>`;
  const starRow = n => [1, 2, 3].map(i => `<svg class="star${i <= n ? ' on' : ''}" aria-hidden="true"><use href="#star"/></svg>`).join('');
  const oneStar = '<svg class="star on" aria-hidden="true"><use href="#star"/></svg>';
  const flourish = '<svg class="flourish" viewBox="0 0 40 60" aria-hidden="true"><use href="#flourish"/></svg>';
  const nb = s => s.replace(/« /g, '«\u00a0').replace(/ ([»!?:;])/g, '\u00a0$1'); // pas de ponctuation seule en bout de ligne
  let toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2800); }

  function rankHTML(from) {
    const n = totalStars(), i = rankOf(n), a = RANKS[i], b = RANKS[i + 1];
    const pct = v => b ? Math.max(4, Math.min(100, (v - a.at) / (b.at - a.at) * 100)) : 100;
    return `<div class="rank"><div class="rank-top"><span><small>Rang ${i + 1}</small><br><b>${a.name}</b></span><span class="rank-stars">${oneStar}${n} / ${maxStars()}</span></div>
      <div class="xp"><i style="width:${pct(from == null ? n : from)}%" data-to="${pct(n)}"></i></div>
      <small>${b ? `Encore ${b.at - n} étoile${b.at - n > 1 ? 's' : ''} pour devenir « ${b.name} »` : 'Rang le plus haut atteint !'}</small></div>`;
  }

  function openModal(html, handlers, onDismiss) {
    modal.innerHTML = `<div class="card" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
    modal.hidden = false;
    modal.onclick = e => {
      if (e.target === modal && onDismiss) return onDismiss();
      const b = e.target.closest('[data-do]');
      if (b && handlers[b.dataset.do]) handlers[b.dataset.do](b);
    };
    $('.card', modal).focus({ preventScroll: true });
  }
  function closeModal() { modal.hidden = true; modal.classList.remove('party'); modal.innerHTML = ''; }

  function tellStory(ch, pages, progress, end, done) {
    let i = 0;
    const page = () => openModal(`<div class="card-art">${scene(ch, progress)}</div><div class="card-body"><h2>${CHAPTERS[ch].title}</h2>
      <div class="say">${LUMA}<p>${nb(pages[i])}</p></div><button class="btn" data-do="next">${i < pages.length - 1 ? 'Continuer' : end}</button></div>`,
      { next() { if (++i < pages.length) page(); else { closeModal(); done(); } } });
    page();
  }

  /* ---------- Écrans ---------- */
  let G = null; // partie en cours
  let redraw = () => {}; // repeint le décor de l'écran affiché
  const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
  function route() {
    closeModal();
    const h = location.hash.slice(1);
    redraw = () => Art.backdrop(bg, {});
    if (h === 'quete') quest(); else if (h === 'libre') free(); else if (h === 'jeu' && G) game(); else home();
    redraw();
    if (h !== 'jeu') celebrate(() => {}); // fête en attente, si la fenêtre de victoire a été quittée autrement
  }

  function settings() {
    const sw = (k, t, s) => `<button class="switch" role="switch" aria-checked="${save[k]}" data-do="${k}"><span>${t}<small>${s}</small></span><i></i></button>`;
    const flip = k => b => { save[k] = !save[k]; store(); b.setAttribute('aria-checked', save[k]); soundPrefs(); if (k === 'sound') sfx('cork'); if (k === 'music') Sound.startMusic(); if (G) kick(); };
    openModal(`<div class="card-body"><h2>Réglages</h2>${sw('music', 'Musique', `${Sound.TRACKS.length} morceaux, à tour de rôle`)}${sw('sound', 'Bruitages', 'Verre, eau, bouchons et victoire')}${sw('symbols', 'Symboles sur les couleurs', 'Utile si certaines couleurs se ressemblent')}
      <button class="btn" data-do="ok">C’est bon</button><button class="btn line" data-do="reset">Recommencer une histoire</button></div>`,
      { music: flip('music'), sound: flip('sound'), symbols: flip('symbols'), ok: closeModal,
        reset: restart }, closeModal);
  }
  // Recommencer une histoire, ou tout effacer. Toujours avec une confirmation
  function restart() {
    const books = BOOKS.map((t, b) => bookOpen(b) ? `<button class="btn" data-do="b${b}">Histoire ${b + 1}</button>` : '').join('');
    openModal(`<div class="card-body"><h2>Recommencer</h2><p class="center">Quelle histoire veux-tu reprendre depuis le début ?</p>${books}
      <button class="btn line" data-do="all">Tout effacer</button><button class="btn line" data-do="no">Annuler</button></div>`,
      { b0: () => restartBook(0), b1: () => restartBook(1), no: settings,
        all() {
          openModal(`<div class="card-body"><h2>Tout effacer ?</h2><p class="center">Les étoiles, le rang, les deux histoires et les modes ouverts repartiront de zéro. On ne pourra pas revenir en arrière.</p>
            <button class="btn" data-do="no">Non, je garde tout</button><button class="btn line" data-do="yes">Oui, tout effacer</button></div>`,
            { no: restart, yes() { Object.assign(save, { kept: {}, stars: {}, seen: {}, wins: {}, current: null, party: null, book2: 0, fin: 0, fin1: 0, view: 0 }); G = null; view = 0; store(); closeModal(); go('accueil'); } }, closeModal);
        } }, closeModal);
  }

  // Ce qui est déjà ouvert (modes libres, histoire 2) le reste
  function restartBook(b) {
    const n = bookStars(b);
    openModal(`<div class="card-body"><h2>Recommencer l’histoire ${b + 1} ?</h2><p class="center">« ${BOOKS[b]} » reprendra au premier niveau${n ? `. Ses ${n} étoiles seront effacées et ton rang baissera` : ''}. Les modes déjà ouverts et l’autre histoire ne changent pas.</p>
      <button class="btn" data-do="no">Non, je garde tout</button><button class="btn line" data-do="yes">Oui, recommencer</button></div>`,
      { no: restart, yes() {
        save.kept = Object.fromEntries(openDiffs().map(k => [k, 1]));
        if (bookOpen(1)) save.book2 = 1;
        for (const k of Object.keys(save.stars)) if (bookOf(parseInt(k, 10)) === b) delete save.stars[k];
        for (const k of Object.keys(save.seen)) if (bookOf(+k) === b) delete save.seen[k];
        save[b ? 'fin' : 'fin1'] = 0; // la fin pourra être fêtée à nouveau
        if (save.current && save.current.mode === 'quest' && bookOf(save.current.ch) === b) { save.current = null; G = null; }
        setView(b); closeModal(); go('quete');
      } }, closeModal);
  }

  function home() {
    const n = totalStars();
    let ch = 0; while (ch < CHAPTERS.length - 1 && chapOpen(ch + 1)) ch++;
    const cur = save.current;
    app.innerHTML = `<main class="screen home"><div class="home-art"><canvas aria-hidden="true"></canvas><button class="round" data-a="set" aria-label="Réglages">${ico('gear')}</button></div>
      <div class="home-body"><h1>Flacons</h1><p>${n ? `Rang ${rankOf(n) + 1} : ${RANKS[rankOf(n)].name}` : 'Trie les couleurs, sauve le royaume.'}</p>
      ${cur ? `<button class="btn" data-a="resume">Reprendre la partie</button>` : ''}
      <button class="btn${cur ? ' soft' : ''}" data-a="quest">${n ? 'Continuer la quête' : 'Commencer la quête'}</button><button class="btn soft" data-a="free">Partie libre</button></div></main>`;
    const art = $('.home-art');
    if (ro) ro.disconnect();
    redraw = () => hero(art, CHAPTERS[ch].tint);
    ro = new ResizeObserver(() => redraw()); ro.observe(art);
    actions({ set: settings, quest: () => go('quete'), free: () => go('libre'), resume() { G = cur; go('jeu'); } });
  }
  // Tableau d'accueil : quelques flacons sur la table, l'un se verse dans l'autre
  function hero(art, tint) {
    const c = $('canvas', art), w = art.clientWidth, h = art.clientHeight, q = art.getBoundingClientRect();
    if (!w || !h) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1), x = c.getContext('2d');
    const k = Math.min(w / 374, h / 270, 1.9), y = h - 34 * k - FH * k, base = y + 163 * k;
    const side = art.parentNode.clientHeight > q.height + 1; // panneau dessous (portrait) ou à côté (paysage)
    Art.backdrop(bg, { tint, table: q.top + base - 52 * k, front: side ? q.bottom : window.innerHeight + 1, k });
    c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mid = w / 2, set = [[-150, [[7, 4]], 1], [-76, [[1, 1], [2, 1], [3, 1]], null], [0, [[5, 1.4], [6, 1.3]], null], [76, [[0, 1], [5, 2]], null], [150, [[2, 4]], 1]];
    set.forEach(f => Art.caustic(x, k, mid + f[0] * k, base, f[1], true));
    const put = f => Art.flask(x, k, mid + (f[0] + 10) * k, y + LIP * k, 0, 1, f[1], { cork: f[2], dpr });
    set.forEach(put);
    const lx = mid + 3 * k, ly = y - 14 * k;
    Art.stream(x, k, lx, ly, mid, y + surface(2.7) * k, 6, 400);
    Art.flask(x, k, lx, ly, angleFor(1.6), -1, [[6, 1.6]], { dpr });
  }
  function actions(map) {
    app.onclick = e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && map[b.dataset.a]) map[b.dataset.a](b); };
  }
  const bar = t => `<header class="bar"><button class="round" data-a="home" aria-label="Retour">${ico('back')}</button><h2>${t}</h2></header>`;

  function quest() {
    if (!bookOpen(view)) setView(0);
    let nextId = null;
    const cards = CHAPTERS.map((c, i) => {
      if (c.book !== view) return '';
      if (!chapOpen(i)) {
        if (!chapOpen(i - 1)) return ''; // on ne dévoile que le chapitre suivant
        const miss = c.gate - bookStars(c.book), need = chapDone(i - 1);
        return `<section class="chap locked"><div class="chap-art">${scene(i, 0)}</div><div class="chap-body"><h3>Chapitre ${chNo(i)}</h3>
          <p>${ico('lock')}<span>${need ? `Il te manque ${miss} étoile${miss > 1 ? 's' : ''}. Rejoue des niveaux pour en gagner !` : 'Termine le chapitre d’avant pour découvrir la suite.'}</span></p></div></section>`;
      }
      const nodes = c.levels.map((_, l) => {
        const s = save.stars[lid(i, l)], open = levelOpen(i, l);
        const next = open && !s && !nextId; if (next) nextId = lid(i, l);
        return `<button class="node${next ? ' next' : ''}" data-a="lvl" data-ch="${i}" data-l="${l}" ${open ? '' : 'disabled'} aria-label="Niveau ${l + 1}${s ? `, ${s} étoile${s > 1 ? 's' : ''}` : open ? '' : ', verrouillé'}">${open ? l + 1 : ico('lock')}${s ? `<span class="row">${starRow(s)}</span>` : ''}</button>`;
      }).join('');
      return `<section class="chap"><div class="chap-art">${scene(i, doneIn(i) / 5)}</div><div class="chap-body"><p>Chapitre ${chNo(i)}</p><h3>${c.title}</h3><div class="nodes">${nodes}</div>
        ${save.seen[i] ? `<button class="link" data-a="story" data-ch="${i}">Relire l’histoire</button>` : ''}</div></section>`;
    });
    // la bifurcation, sur la carte de l'histoire 1, juste après le chapitre 4
    const done1 = CHAPTERS.reduce((n, c, i) => n + (i <= FORK ? doneIn(i) : 0), 0), body = `<p>Un autre chemin : histoire 2</p><h3>${BOOKS[1]}</h3>`;
    if (view === 0) cards.splice(FORK + 1, 0, bookOpen(1)
      ? `<section class="chap teaser"><div class="chap-art">${scene(PER_BOOK, 1)}</div><div class="chap-body">${body}<button class="btn" data-a="book" data-b="1">Prendre ce chemin</button></div></section>`
      : `<section class="chap locked teaser"><div class="chap-art">${scene(PER_BOOK, 0)}</div><div class="chap-body">${body}
      <p>${ico('lock')}<span>Termine le chapitre ${FORK + 1} de l’histoire 1 pour l’ouvrir et apprendre à mélanger les couleurs. Niveaux réussis : ${done1} sur ${(FORK + 1) * 5}.</span></p></div></section>`);
    app.innerHTML = `<main class="screen">${bar(BOOKS[view])}${rankHTML()}<nav class="books">${BOOKS.map((t, b) => `<button data-a="book" data-b="${b}" aria-pressed="${b === view}"${bookOpen(b) ? '' : ' class="shut"'}>${bookOpen(b) ? '' : ico('lock')}Histoire ${b + 1}</button>`).join('')}</nav><div class="chapters scroll">${cards.join('')}</div></main>`;
    const target = $('.node.next') || $('.chap.locked:not(.teaser)'), box = $('.chapters');
    if (target) box.scrollTop = target.closest('.chap').offsetTop - box.offsetTop - 4;
    actions({
      home: () => go('accueil'),
      book(b) {
        if (bookOpen(+b.dataset.b)) { setView(+b.dataset.b); quest(); return redraw(); }
        toast(`Termine le chapitre ${FORK + 1} de l’histoire 1 pour ouvrir l’histoire 2 !`);
        $('.teaser').scrollIntoView({ behavior: CALM ? 'auto' : 'smooth', block: 'center' });
      },
      lvl: b => playLevel(+b.dataset.ch, +b.dataset.l),
      story(b) {
        const i = +b.dataset.ch, c = CHAPTERS[i], beats = c.beats.slice(0, doneIn(i));
        tellStory(i, c.intro.concat(beats, chapDone(i) ? [c.outro] : []), doneIn(i) / 5, 'Fermer', () => {});
      }
    });
  }

  function free() {
    const two = bookOpen(1), shut = openDiffs().length < Object.keys(DIFFS).length, card = ([k, d]) => {
      const w = save.wins[k] || 0, open = diffOpen(k);
      return `<button class="diff" data-a="play" data-d="${k}" ${open ? '' : 'disabled'}><span class="vial">${hues(d).map(c => `<i style="background:${COLORS[c][1]}"></i>`).join('')}</span>
        <span><b>${d.name}</b>${open ? d.txt : d.mix && !two ? `Termine d’abord le chapitre ${FORK + 1} de l’histoire 1` : `Réussis le niveau ${d.at[1] + 1} du chapitre ${chNo(d.at[0])} de l’histoire ${d.mix ? 2 : 1}`}${w ? `<br>${w} réussie${w > 1 ? 's' : ''}` : ''}</span>${open ? '' : ico('lock')}</button>`;
    };
    const list = mix => Object.entries(DIFFS).filter(e => !!e[1].mix === mix).map(card).join('');
    app.innerHTML = `<main class="screen">${bar('Choisis ta difficulté')}<div class="free scroll">${shut ? `<div class="invite">${LUMA}<p>Avance dans la quête pour ouvrir les modes fermés !<button class="link" data-a="quest">Aller à la quête</button></p></div>` : ''}<h3>Trier</h3>${list(false)}<h3>Mélanger</h3>${list(true)}
      <button class="switch" role="switch" aria-checked="${save.mystery}" data-a="mys"><span>Couches mystère<small>Les couleurs du dessous sont cachées</small></span><i></i></button></div></main>`;
    actions({
      home: () => go('accueil'),
      mys(b) { save.mystery = !save.mystery; store(); b.setAttribute('aria-checked', save.mystery); },
      quest: () => go('quete'),
      play: b => startFree(b.dataset.d)
    });
  }

  const hues = d => d.mix ? d.mix.o : COLORS.slice(0, d.c).map((_, i) => i);
  const startFree = k => start({ mode: 'free', diff: k, c: DIFFS[k].c, lv: DIFFS[k].mix && M.randomLevel(DIFFS[k].mix), m: save.mystery, seed: (Math.random() * 2 ** 32) >>> 0 });

  /* Écran de félicitations : trois flacons posés sur la carte tirent leurs couleurs dans le ciel.
     `save.party` garde la difficulté à fêter, même si le jeu est fermé avant. */
  function celebrate(done) {
    const k = save.party, d = DIFFS[k], ended = k === 'fin1' ? 0 : k === 'fin' ? 1 : null, big = k === 'livre2' || ended != null;
    if (!d && !big) return done();
    const end = f => () => { save.party = null; if (k === 'livre2') save.book2 = 1; if (k === 'fin1') save.fin1 = 1; if (k === 'fin') save.fin = 1; checkBooks(); store(); closeModal(); f(); };
    const both = ended != null && bookDone(1 - ended);
    const map = end(() => { setView(ended === 1 && !both ? 0 : 1); go('quete'); });
    const html = big
      ? (ended != null ? `<p class="center">${both ? 'Tu as terminé les deux histoires de Prisma. Toutes les couleurs te disent merci !' : `Quelle aventure ! L’histoire ${2 - ended} t’attend encore.`}</p><div class="levelup"><b>${BOOKS[ended]}</b>Histoire ${ended + 1} terminée</div><button class="btn" data-do="map">${both ? 'Voir la carte' : `Aller à l’histoire ${2 - ended}`}</button>`
        : `<p class="center">Au pied du volcan, le chemin se sépare ! Une porte secrète s’est ouverte :</p><div class="levelup"><b>${BOOKS[1]}</b>Mélange les liquides pour créer des couleurs</div><button class="btn" data-do="map">Découvrir l’histoire 2</button><button class="btn line" data-do="next">Continuer l’histoire 1</button>`)
      : `<p class="center">Tu as ouvert un nouveau mode en partie libre :</p><div class="levelup"><b>${d.mix ? 'Mélanges : ' + d.name.toLowerCase() : d.name}</b>${d.txt}</div>
        <button class="btn" data-do="next">Continuer la quête</button><button class="btn line" data-do="try">Essayer le mode ${d.name}</button>`;
    openModal(`<div class="card-body"><h2>Félicitations !</h2>${html}</div>`, { next: end(done), map, try: end(() => startFree(k)) });
    modal.classList.add('party');
    const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); modal.prepend(c);
    fireworks(c, $('.card', modal), big ? COLORS.map((_, i) => i) : hues(d), big);
    sfx('win', 0, true); if (save.sound) Sound.duck(7);
  }
  function fireworks(c, card, colors, big) { // big : fin d'une histoire, cinq flacons au lieu de trois
    const N = big ? 5 : 3, x = c.getContext('2d'), SHOT = big ? 400 : 560, RISE = 620, LIFE = 1500, SHOTS = 4 * N;
    // les doses reprennent toutes les couleurs du mode débloqué
    const each = Array.from({ length: N }, (_, i) => i), fill = each.map(f => [0, 1, 2, 3].map(i => colors[(f + N * i) % colors.length]));
    const shots = Array.from({ length: SHOTS }, (_, i) => ({ f: (i * 2) % N, t: 700 + i * SHOT + (i % 3) * 90, rx: Math.random(), ry: Math.random(), bang: false }));
    shots.forEach((s, i) => {
      s.col = fill[s.f][3 - Math.floor(i / N)];
      s.drops = Array.from({ length: 40 }, (_, n) => { const a = n * Math.PI / 20 + Math.random() * 0.15, v = n % 2 ? 0.62 + Math.random() * 0.18 : 0.92 + Math.random() * 0.12; return [Math.cos(a) * v, Math.sin(a) * v, Math.random()]; });
    });
    let w, h, k, base, xs, sky, R;
    function place() {
      const dpr = Math.min(2, window.devicePixelRatio || 1), r = card.getBoundingClientRect();
      w = window.innerWidth; h = window.innerHeight; c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const side = r.left > w * 0.4; // téléphone à l'horizontale : carte à droite, flacons à gauche
      const left = side ? 0 : r.left, width = side ? r.left : r.width;
      base = side ? h - 14 : r.top - 9;
      k = Math.min(0.75, width / (N * 84 + 78), base * 0.36 / FH);
      xs = each.map(i => left + width / 2 + (i - (N - 1) / 2) * 84 * k);
      R = Math.min(width * 0.36, base * 0.27); sky = { x: left + width / 2, w: width * 0.62, top: R * 0.9, h: Math.max(10, base - FH * k - R * 1.7) };
    }
    const target = s => [sky.x + (s.rx - 0.5) * sky.w, sky.top + s.ry * sky.h * 0.6];
    function burst(s, p) { // gouttes freinées par l'air, puis qui retombent
      const [tx, ty] = target(s), col = COLORS[s.col][1], out = q => R * (1 - Math.pow(1 - q, 3)), fall = q => R * 0.55 * q * q, q0 = Math.max(0, p - 0.09);
      x.lineCap = 'round'; x.globalAlpha = Math.min(1, (1 - p) * 2);
      if (p < 0.25) Art.glint(x, tx, ty, R * 0.7 * (1 - p * 4), 0.9);
      for (const [vx, vy, tw] of s.drops) {
        const ax = tx + vx * out(p), ay = ty + vy * out(p) + fall(p), bx = tx + vx * out(q0), by = ty + vy * out(q0) + fall(q0);
        x.strokeStyle = 'rgba(255,244,214,.45)'; x.lineWidth = 4.6 * (1 - p * 0.5); x.beginPath(); x.moveTo(bx, by); x.lineTo(ax, ay); x.stroke();
        x.strokeStyle = x.fillStyle = col; x.lineWidth = 3 * (1 - p * 0.5); x.beginPath(); x.moveTo(bx, by); x.lineTo(ax, ay); x.stroke();
        x.beginPath(); x.arc(ax, ay, 2.9 * (1 - p * 0.45), 0, 7); x.fill();
        if (tw > 0.72 && Math.sin(p * 34 + tw * 40) > 0) Art.glint(x, ax, ay, 8);
      }
      x.globalAlpha = 1;
    }
    let t0 = 0;
    function draw(now) {
      if (!c.isConnected) return removeEventListener('resize', resized);
      if (!t0) t0 = now;
      const e = CALM ? 0 : now - t0;
      x.clearRect(0, 0, w, h);
      fill.forEach((f, i) => { // les flacons se vident d'une dose à chaque tir
        const mine = shots.filter(s => s.f === i), gone = mine.filter(s => e >= s.t).length, last = mine[gone - 1], kick = last ? Math.max(0, 1 - (e - last.t) / 180) : 0;
        Art.flask(x, k, xs[i] + 10 * k, base - (163 - LIP) * k + kick * 5, 0, 1, f.slice(0, 4 - gone).map(q => [q, 1, false]), { cork: !gone ? 1 : gone === 1 && e - last.t < 220 ? 1 - (e - last.t) / 220 : null, dpr: 1 });
      });
      if (CALM) return shots.slice(0, 3).forEach((s, i) => { s.rx = [0.1, 0.9, 0.5][i]; s.ry = [0.4, 0.6, 0][i]; burst(s, 0.4); });
      for (const s of shots) {
        const u = (e - s.t) / RISE, p = (e - s.t - RISE) / LIFE;
        if (u >= 0 && !s.pop) { s.pop = true; sfx('rocket'); }
        if (u >= 0 && u < 1) {
          const [tx, ty] = target(s), y0 = base - FH * k, at = q => { const z = 1 - Math.pow(1 - Math.max(0, q), 2); return [xs[s.f] + (tx - xs[s.f]) * z, y0 + (ty - y0) * z]; };
          x.lineCap = 'round'; x.strokeStyle = COLORS[s.col][1];
          for (let i = 0; i < 9; i++) { const a = at(u - i * 0.022), b = at(u - (i + 1) * 0.022); x.globalAlpha = 1 - i / 9; x.lineWidth = 6 * (1 - i / 11); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
          x.globalAlpha = 1; Art.glint(x, ...at(u), 13);
        }
        if (p >= 0 && p < 1) { if (!s.bang) { s.bang = true; sfx('burst', s.col); } burst(s, p); }
      }
      if (e < shots[SHOTS - 1].t + RISE + LIFE) requestAnimationFrame(draw); else over = true;
    }
    let over = CALM;
    const resized = () => { if (!c.isConnected) return removeEventListener('resize', resized); place(); if (over) requestAnimationFrame(draw); };
    addEventListener('resize', resized);
    new ResizeObserver(resized).observe(card); // la carte change de taille quand la police arrive
    place(); requestAnimationFrame(draw);
  }

  function playLevel(ch, l) {
    const lv = CHAPTERS[ch].levels[l]; setView(bookOf(ch));
    const run = () => start({ mode: 'quest', ch, l, c: lv.c, lv: lv.b && lv, m: !!lv.m, seed: lv.s || 7000 + ch * 100 + l });
    if (save.seen[ch]) return run();
    tellStory(ch, CHAPTERS[ch].intro, 0, 'C’est parti !', () => { save.seen[ch] = 1; store(); run(); });
  }

  /* ---------- Partie ---------- */
  function start(o) {
    if (o.lv) { // niveau de mélange : règles de mix.js
      const { g, par } = M.generate(o.lv, o.seed);
      G = Object.assign(o, { first: g.t, par, kinds0: g.kinds, todo0: g.todo, goal: g.goal, known: [] });
    } else {
      const g = L.generate(o.c, o.seed);
      G = Object.assign(o, { first: g.tubes, par: g.par });
    }
    reset(); go('jeu');
  }
  function reset() {
    G.t = G.first.map(f => f.slice());
    if (G.kinds0) { G.kinds = G.kinds0.slice(); G.todo = Object.assign({}, G.todo0); }
    G.hid = G.t.map(f => G.m && f.length ? f.length - L.topRun(f) : 0);
    G.hist = []; G.moves = 0; G.helped = false; G.hints = HINTS; G.extra = false; G.over = false;
    keep();
  }
  const keep = () => { save.current = G.over ? null : G; store(); };

  // Les règles de la partie en cours : tri simple (logic.js) ou mélanges (mix.js)
  const pos4 = () => ({ t: G.t, kinds: G.kinds, todo: G.todo, goal: G.goal });
  const kindOf = i => G.kinds ? G.kinds[i] : null;
  const planOf = (i, j) => { if (G.kinds) return M.plan(G, i, j); const n = L.pourAmount(G.t[i], G.t[j]); return n ? { n, make: null } : null; };
  const isDone = i => G.kinds ? M.isDone(G, i) : L.isComplete(G.t[i]);
  const isWon = () => G.kinds ? M.isWon(G) : L.isWon(G.t);
  const canMove = () => G.kinds ? M.moves(G).length > 0 : L.hasUsefulMove(G.t);
  const solution = () => G.kinds ? M.solve(pos4(), 200) : L.solve(G.t, 300);

  let say = '', mixing = {}; // message du moment ; ballons dont la couleur est en train de changer
  let sel = -1, hint = null, anim = null, queue = [], shake = null, sparks = [], corks = {};
  let cv, cx, geo, boardEl, raf = 0, ro;

  function game() {
    sel = -1; hint = null; anim = null; queue = []; shake = null; sparks = []; corks = {}; say = ''; mixing = {};
    const title = G.mode === 'quest' ? `<small>${CHAPTERS[G.ch].title}</small>Niveau ${G.l + 1} sur 5` : `<small>${G.lv ? 'Partie libre, mélanges' : 'Partie libre'}</small>${DIFFS[G.diff].name}`;
    app.innerHTML = `<main class="screen game"><header class="bar plank"><button class="round" data-a="home" aria-label="Quitter la partie">${ico('back')}</button>
      <div class="plaque">${flourish}<h2>${title}</h2><div class="goal"></div>${flourish}</div><button class="round" data-a="again" aria-label="Recommencer">${ico('redo')}</button></header>
      <p class="tip"></p>${G.lv && G.lv.o ? '<div class="recipes"></div>' : ''}<div class="board"><canvas aria-hidden="true"></canvas></div>
      <nav class="tools"><button data-a="undo">${ico('undo')}Annuler</button><button data-a="hint">${ico('bulb')}<span>Indice</span></button><button data-a="extra">${ico('plus')}+1 flacon</button></nav></main>`;
    boardEl = $('.board'); cv = $('canvas', boardEl); cx = cv.getContext('2d');
    actions({
      home: () => go(G.mode === 'quest' ? 'quete' : 'libre'), undo, hint: giveHint, extra: addFlask,
      again() { if (busy()) return; reset(); sel = -1; hint = null; corks = {}; say = ''; mixing = {}; layout(); hud(); }
    });
    if (ro) ro.disconnect();
    redraw = layout;
    ro = new ResizeObserver(layout); ro.observe(boardEl);
    hud(); layout();
  }

  function hud() {
    const lim = L.limits(G.par, G.m), s = L.starsFor(G.moves, G.par, G.m, G.helped);
    $('.goal').innerHTML = `<div class="row" role="img" aria-label="${s} étoiles possibles">${starRow(s)}</div><span>${G.moves} coup${G.moves > 1 ? 's' : ''}</span>`;
    const tip = $('.tip');
    if (hint) tip.textContent = 'Verse le flacon qui brille dans l’autre.';
    else if (say) tip.textContent = say;
    else if (G.mode === 'quest' && G.ch === PER_BOOK && G.l < 3 && G.moves < 3) tip.textContent = ['Une étiquette n’accepte que sa couleur.', 'Verse rouge et jaune dans le ballon !', 'Voici la recette à suivre :'][G.l];
    else if (sel >= 0 && G.moves < 2) tip.textContent = 'Maintenant, touche le flacon où verser.';
    else if (G.mode === 'quest' && G.ch === 0 && G.l === 0 && !G.moves) tip.textContent = 'Touche un flacon pour le prendre.';
    else if (!canMove() && !isWon()) tip.textContent = 'Plus de coup possible : annule ou ajoute un flacon !';
    else if (!G.moves) tip.textContent = G.lv ? 'Mélange, puis remplis les étiquettes !' : 'Une seule couleur par flacon. À toi de jouer !';
    else tip.textContent = G.helped ? 'Avec une aide, 2 étoiles au maximum' : `3 étoiles : ${lim.three} coups ou moins`;
    $('[data-a=undo]').disabled = !G.hist.length;
    $('[data-a=hint]').disabled = !G.hints; $('[data-a=hint] span').textContent = `Indice (${G.hints})`;
    $('[data-a=extra]').disabled = G.extra;
    recipes();
    [...boardEl.querySelectorAll('button')].forEach((b, i) => {
      const f = G.t[i].map((c, k) => k < G.hid[i] ? 'mystère' : COLORS[c][0]).reverse();
      b.setAttribute('aria-label', `${kindOf(i) === 'b' ? 'Ballon de mélange' : kindOf(i) != null ? `Flacon à étiquette ${COLORS[kindOf(i)][0]}` : `Flacon ${i + 1}`} : ${f.length ? f.join(', ') : 'vide'}`);
      b.setAttribute('aria-pressed', i === sel);
    });
  }

  function recipes() {
    const box = $('.recipes');
    if (!box) return;
    const dot = c => `<i class="${DARK_MARK.includes(c) ? 'dark' : ''}" style="background:${COLORS[c][1]}">${save.symbols ? COLORS[c][2] : ''}</i>`, ask = '<i class="ask">?</i>';
    box.innerHTML = Object.keys(G.todo0).map(Number).map(k => {
      const [a, b] = M.RECIPES[k], left = G.todo[k], shown = !G.lv.v || G.known.includes(k), n = c => COLORS[c][0];
      return `<span class="${left ? '' : 'ok'}" role="img" aria-label="${shown ? `${n(a)} et ${n(b)}` : 'recette effacée'} : ${n(k)}, encore ${left} fois">${shown ? dot(a) + '+' + dot(b) : ask + '+' + ask}=${dot(k)}<b>${left ? '×' + left : '✓'}</b></span>`;
    }).join('');
  }
  // Pourquoi ce flacon a refusé. Messages courts : sur deux lignes, ils décaleraient le plateau
  function refusal(i, j) {
    const k = kindOf(j);
    if (typeof k === 'number') return `Cette étiquette demande : ${COLORS[k][0]}.`;
    if (k !== 'b') return '';
    return G.t[j].length > 1 ? 'Le ballon est plein : vide-le d’abord.' : G.t[j].length ? 'Ce mélange ne sert à aucune recette.' : 'Aucune recette ne demande cette couleur.';
  }

  const busy = () => !!anim || G.over;

  function tap(i) {
    if (G.over) return;
    if (anim) { if (queue.length < 2) queue.push(i); return; }
    hint = null; say = '';
    const shut = j => !G.t[j].length || isDone(j) || typeof kindOf(j) === 'number'; // rien à prendre ici
    if (sel < 0) {
      if (shut(i)) { if (G.t[i].length) sfx('no'); if (typeof kindOf(i) === 'number') say = refusal(-1, i); }
      else { sel = i; sfx('pick', G.t[i].length); }
    } else if (sel === i) { sel = -1; sfx('drop'); }
    else if (planOf(sel, i)) { const a = sel; sel = -1; pour(a, i); }
    else {
      shake = { i, t0: performance.now() }; sfx('no'); say = refusal(sel, i);
      if (kindOf(i) == null) sel = shut(i) ? -1 : i; // un refus du ballon ou d'une étiquette laisse le flacon en main
    }
    hud(); kick();
  }

  function pour(a, b) {
    const { n, make } = planOf(a, b), col = G.t[a][G.t[a].length - 1];
    G.hist.push({ t: G.t.map(f => f.slice()), hid: G.hid.slice(), todo: G.todo });
    const before = [G.t[a].slice(), G.t[b].slice()];
    for (let k = 0; k < n; k++) G.t[b].push(G.t[a].pop());
    if (make != null) { G.t[b] = [make, make]; G.todo = Object.assign({}, G.todo, { [make]: G.todo[make] - 1 }); }
    G.moves++;
    // Le flacon s'incline du côté qui a de la place à l'écran
    const s = geo.pos[b].x + geo.k * 30 > geo.w / 2 ? 1 : -1;
    anim = { a, b, n, s, before, col, make, t0: performance.now(), move: CALM ? 1 : 190, flow: CALM ? 1 : 130 + 110 * n, snd: false };
  }

  function landed() {
    const { a, b, make, before, col } = anim; anim = null;
    // Découvre la couche mystère arrivée en haut
    const f = G.t[a];
    if (G.hid[a]) G.hid[a] = Math.min(G.hid[a], f.length - (f.length ? L.topRun(f) : 0));
    const burst = (c, y) => { const p = geo.pos[b]; if (!CALM) for (let k = 0; k < 16; k++) sparks.push({ x: p.x + 30 * geo.k, y: p.y + y * geo.k, vx: (Math.random() - 0.5) * 0.35, vy: -0.1 - Math.random() * 0.25, t0: performance.now(), c: COLORS[c][1] }); };
    if (make != null) {
      mixing[b] = { t0: performance.now(), segs: [[before[1][0], 1, false], [col, 1, false]] };
      if (!G.known.includes(make)) G.known.push(make);
      sfx('mix'); burst(make, 110); say = `${COLORS[before[1][0]][0]} + ${COLORS[col][0]} = ${COLORS[make][0]} !`; say = say[0].toUpperCase() + say.slice(1);
    } else if (G.kinds && kindOf(b) == null && G.t[b].length === L.CAP && L.isUniform(G.t[b]) && !isDone(b)) {
      const c = G.t[b][0];
      say = G.kinds.includes(c) ? 'Verse-la dans son flacon à étiquette.' : 'Cette couleur sert encore à une recette.';
    }
    if (isDone(b)) {
      corks[b] = performance.now(); sfx('cork', G.t.filter((_, i) => isDone(i)).length); if (navigator.vibrate) navigator.vibrate(25);
      burst(G.t[b][0], 30);
    }
    if (isWon()) { G.over = true; queue = []; record(); setTimeout(win, CALM ? 100 : 750); }
    keep(); hud();
    if (queue.length) tap(queue.shift());
  }

  function undo() {
    if (busy() || !G.hist.length) return;
    const h = G.hist.pop(), n = G.t.length;
    if (h.todo) G.todo = h.todo;
    say = ''; mixing = {};
    G.t = h.t; while (G.t.length < n) G.t.push([]);
    // Une couche déjà découverte le reste
    G.hid = G.t.map((f, i) => Math.min(h.hid[i] || 0, G.hid[i] < (h.hid[i] || 0) ? G.hid[i] : 9));
    G.moves--; sel = -1; hint = null;
    for (const i in corks) if (!isDone(i)) delete corks[i];
    sfx('undo'); keep(); hud(); kick();
  }

  function giveHint() {
    if (busy() || !G.hints) return;
    if (hint) return;
    const sol = solution();
    if (!sol || !sol.length) return toast('Luma ne voit pas de solution ici. Annule quelques coups !');
    if (!G.helped) toast('Avec une aide, tu peux gagner 2 étoiles au maximum.');
    G.hints--; G.helped = true; hint = sol[0]; sel = hint[0];
    sfx('hint'); keep(); hud(); kick();
  }

  function addFlask() {
    if (busy() || G.extra) return;
    if (!G.helped) toast('Avec une aide, tu peux gagner 2 étoiles au maximum.');
    G.extra = true; G.helped = true; G.t.push([]); G.hid.push(0); if (G.kinds) G.kinds.push(null); hint = null;
    sfx('extra'); keep(); layout(); hud();
  }

  function win() {
    if (!G || !G.over || location.hash !== '#jeu') return;
    const s = L.starsFor(G.moves, G.par, G.m, G.helped), lim = L.limits(G.par, G.m);
    const stars = `<h2>${['', 'Réussi !', 'Bien joué !', 'Magnifique !'][s]}</h2><div class="big-stars" role="img" aria-label="${s} étoiles sur 3">${starRow(s)}</div>
      <p class="center">${G.moves} coups.${s < 3 ? ` Pour 3 étoiles : ${lim.three} ou moins, sans aide.` : ''}</p>`;
    const replay = () => celebrate(() => { closeModal(); reset(); game(); });

    // La victoire a déjà été enregistrée par record()
    const r = G.result, up = !!r && G.mode === 'quest' && rankOf(r.after) > rankOf(r.before);
    sfx('win', s, up); if (save.sound) Sound.duck(up ? 4 : 3);
    if (G.mode === 'free') {
      return openModal(`<div class="card-body">${stars}<button class="btn" data-do="next">Nouvelle énigme</button>
        <div class="pair"><button class="btn line" data-do="replay">Rejouer</button><button class="btn line" data-do="menu">Difficulté</button></div></div>`,
        { replay, menu: () => go('libre'), next: () => startFree(G.diff) });
    }
    const { ch, l } = G, C = CHAPTERS[ch], last = l === C.levels.length - 1;
    openModal(`<div class="card-art low">${scene(ch, r.doneBefore / 5)}</div><div class="card-body">${stars}
      <div class="say">${LUMA}<p>${nb(C.beats[l])}</p></div>
      ${up ? `<div class="levelup">Nouveau rang !<b>${RANKS[rankOf(r.after)].name}</b></div>` : ''}${rankHTML(up ? RANKS[rankOf(r.after)].at : r.before)}
      <button class="btn" data-do="next">${last ? 'Fin du chapitre' : 'Niveau suivant'}</button>
      <div class="pair"><button class="btn line" data-do="replay">Rejouer</button><button class="btn line" data-do="map">Carte</button></div></div>`, {
      replay, map: () => go('quete'),
      next() {
        if (!last) return celebrate(() => playLevel(ch, l + 1));
        const more = ch + 1 < CHAPTERS.length && bookOf(ch + 1) === C.book;
        tellStory(ch, [C.outro], 1, more ? 'Voir la suite' : 'Fin', () => celebrate(() => {
          if (more && chapOpen(ch + 1) && !save.seen[ch + 1]) playLevel(ch + 1, 0); else go('quete');
        }));
      }
    });
    setTimeout(() => {
      const x = $('.xp i', modal), sc = $('.card-art .scene', modal);
      if (x) x.style.width = x.dataset.to + '%';
      if (sc) sc.style.filter = `saturate(${0.04 + 0.96 * doneIn(ch) / 5})`; // le décor se recolore
    }, 500);
  }
  // Enregistre le résultat dès le dernier coup, même si le jeu est fermé pendant l'animation
  function record() {
    const s = L.starsFor(G.moves, G.par, G.m, G.helped);
    if (G.mode === 'free') { save.wins[G.diff] = (save.wins[G.diff] || 0) + 1; return; }
    const id = lid(G.ch, G.l), before = totalStars(), doneBefore = doneIn(G.ch), had = openDiffs();
    save.stars[id] = Math.max(save.stars[id] || 0, s);
    save.party = openDiffs().filter(k => !had.includes(k)).pop() || save.party;
    checkBooks();
    G.result = { before, after: totalStars(), doneBefore };
  }

  /* ---------- Plateau (le dessin lui-même est dans art.js) ----------
     Le canvas déborde du plateau de tous les côtés, pour le flacon levé et les ombres. */
  const EXT = { top: 70, bottom: 120, side: 90 };
  let sprites = new Map(); // flacons au repos, déjà peints

  function layout() {
    if (!boardEl || !boardEl.isConnected || !G) return;
    const w = boardEl.clientWidth, h = boardEl.clientHeight, n = G.t.length;
    if (!w || !h) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = (w + 2 * EXT.side) * dpr; cv.height = (h + EXT.top + EXT.bottom) * dpr; sprites.clear();
    cv.style.cssText = `left:${-EXT.side}px;width:${w + 2 * EXT.side}px;top:${-EXT.top}px;height:${h + EXT.top + EXT.bottom}px`;
    let best = { k: 0 };
    for (let rows = 1; rows <= 4; rows++) {
      const cols = Math.ceil(n / rows), k = Math.min((w - 12) / (cols * 74), h / (34 + rows * 206), 1.7);
      if (k > best.k) best = { k, rows, cols };
    }
    const { k, rows, cols } = best, gapX = Math.min(k * 34, (w - 12 - cols * FW * k) / cols), pitch = FW * k + gapX;
    const rowH = Math.min((h - 34 * k) / rows, k * 230), top = (h - rowH * rows - 34 * k) / 2 + 34 * k;
    const pos = [];
    for (let i = 0, r = 0; r < rows; r++) {
      const c = Math.ceil((n - i) / (rows - r)), x0 = (w - c * pitch + gapX) / 2;
      for (let j = 0; j < c; j++, i++) pos.push({ x: x0 + j * pitch, y: top + r * rowH + (rowH - 206 * k) / 2 + 18 * k, r });
    }
    const shelves = [];
    pos.forEach(q => { const r = shelves[q.r] = shelves[q.r] || { x0: q.x, y: q.y + 163 * k }; r.x1 = q.x + FW * k; });
    const last = shelves.pop(), wide = Math.max(cols * pitch - gapX + 2 * Math.min(gapX, 16 * k), 0);
    shelves.forEach(r => { r.w = Math.min(w, wide); r.x = (w - r.w) / 2; });
    geo = { w, h, k, dpr, pos, gapX, shelves, last: last.y };
    const at = boardEl.getBoundingClientRect(), nav = $('.tools').getBoundingClientRect();
    Art.backdrop(bg, {
      tint: G.mode === 'quest' ? CHAPTERS[G.ch].tint : null, k, table: at.top + last.y - 40 * k, front: Math.max(nav.top, at.top + last.y + 14 * k),
      shelves: shelves.map(r => ({ x: at.left + r.x, w: r.w, y: at.top + r.y }))
    });
    boardEl.querySelectorAll('button').forEach(b => b.remove());
    pos.forEach((q, i) => {
      const b = document.createElement('button');
      b.style.cssText = `left:${q.x - gapX / 2}px;top:${q.y - 14 * k}px;width:${pitch}px;height:${(FH + 24) * k}px`;
      b.onclick = () => tap(i);
      boardEl.append(b);
    });
    if ($('.tip')) hud();
    kick();
  }

  // Doses -> bandes [couleur, volume, cachée]
  function bands(f, hid) {
    const out = [];
    f.forEach((c, i) => {
      const h = i < hid, l = out[out.length - 1];
      if (!h && l && l[0] === c && !l[2]) l[1]++; else out.push([c, 1, h]);
    });
    return out;
  }
  const ease = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const mix = (a, b, x) => a + (b - a) * x;

  // Flacon posé : peint une seule fois par contenu, puis recopié à chaque image
  function rest(q, dx, up, segs, o) {
    const { k, dpr } = geo, m = 20, key = JSON.stringify([segs, o.glow, o.cork, o.kind, save.symbols]);
    let s = sprites.get(key);
    if (!s) {
      s = Art.sheet((FW + 2 * m) * k * dpr, (FH + 2 * m + 8) * k * dpr);
      const c = s.getContext('2d'); c.scale(dpr, dpr);
      Art.flask(c, k, (m + 40) * k, (m + 8 + LIP) * k, 0, 1, segs, Object.assign({ dpr, symbols: save.symbols }, o));
      if (sprites.size > 60) sprites.clear();
      sprites.set(key, s);
    }
    cx.drawImage(s, q.x + dx - m * k, q.y - (m + 8 + up) * k, s.width / dpr, s.height / dpr);
  }

  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  let lift = [];
  function frame(now) {
    raf = 0;
    if (!cv || !cv.isConnected || !geo || !G) return;
    let more = false;
    const { k, pos, dpr } = geo;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(dpr, 0, 0, dpr, EXT.side * dpr, EXT.top * dpr);

    let A = null;
    if (anim) {
      if (now - anim.t0 > anim.move * 2 + anim.flow) landed();
    }
    if (anim) {
      const e = Math.max(0, now - anim.t0), { move, flow, n, a, b, s } = anim;
      const f = Math.max(0, Math.min(1, (e - move) / flow));
      const go = e < move ? ease(e / move) : e > move + flow ? 1 - ease(Math.min(1, (e - move - flow) / move)) : 1;
      A = { a, b, s, f, go, n, flowing: e >= move && e <= move + flow };
      if (A.flowing && !anim.snd) { anim.snd = true; sfx('pour', flow / 1000, anim.before[1].length, anim.before[1].length + n); }
      more = true;
    }

    // ombres et reflets colorés, sous tous les flacons
    pos.forEach((q, i) => {
      if (A && i === A.a) return;
      const shelf = geo.shelves[q.r], y = q.y + 163 * k;
      cx.save();
      if (shelf) { cx.beginPath(); cx.rect(shelf.x, y - 11 * k, shelf.w, 18 * k); cx.clip(); }
      Art.caustic(cx, k, q.x + FW / 2 * k, y, bands(A && i === A.b ? anim.before[1] : G.t[i], G.hid[i]), !shelf);
      cx.restore();
    });

    G.t.forEach((t, i) => {
      if (A && i === A.a) return;
      const q = pos[i], kind = kindOf(i), glow = i === sel || !!(hint && hint.includes(i));
      const want = i === sel ? 16 : 0;
      lift[i] = CALM ? want : mix(lift[i] || 0, want, 0.35);
      if (Math.abs(lift[i] - want) > 0.2) more = true; else lift[i] = want;
      let dx = 0;
      if (shake && shake.i === i) { const e = now - shake.t0; if (e < 300 && !CALM) { dx = Math.sin(e / 18) * 5 * (1 - e / 300); more = true; } else shake = null; }
      if (A && i === A.b) {
        const segs = bands(anim.before[1], G.hid[i]), c = anim.col, v = A.n * A.f, l = segs[segs.length - 1];
        if (l && l[0] === c && !l[2]) l[1] += v; else if (v > 0) segs.push([c, v, false]);
        return Art.flask(cx, k, q.x + 40 * k + dx, q.y + (LIP - lift[i]) * k, 0, 1, segs, { glow, dpr, kind, symbols: save.symbols });
      }
      const segs = bands(t, G.hid[i]), mx = mixing[i];
      if (mx) { // les deux couleurs se fondent en une seule
        const p = CALM ? 1 : (now - mx.t0) / 650;
        if (p >= 1) delete mixing[i];
        else {
          more = true; rest(q, dx, lift[i], mx.segs, { glow, kind }); cx.globalAlpha = Math.max(0, p); rest(q, dx, lift[i], segs, { glow, kind }); cx.globalAlpha = 1;
          for (let n = 0; n < 4; n++) { const a = now / 130 + n * 1.57; Art.glint(cx, q.x + (30 + Math.cos(a) * 17) * k, q.y + (134 - lift[i] + Math.sin(a) * 9) * k, 9 * k, 1 - p); }
          return;
        }
      }
      let cork = null;
      if (isDone(i)) cork = corks[i] && !CALM ? Math.min(1, (now - corks[i]) / 220) : 1;
      if (cork != null && cork < 1) { more = true; return Art.flask(cx, k, q.x + 40 * k + dx, q.y + (LIP - lift[i]) * k, 0, 1, segs, { cork, dpr, kind, symbols: save.symbols }); }
      rest(q, dx, lift[i], segs, { glow, cork, kind });
    });

    if (A) {
      const segs = bands(anim.before[0], G.hid[A.a]), top = segs[segs.length - 1];
      top[1] -= A.n * A.f; if (top[1] < 0.01) segs.pop();
      const vol = anim.before[0].length - A.n * A.f, from = pos[A.a], to = pos[A.b];
      const rx = from.x + (A.s > 0 ? 40 : 20) * k, ry = from.y + (LIP - 16) * k, tx = to.x + (30 - 3 * A.s) * k, ty = to.y - 12 * k;
      const lx = mix(rx, tx, A.go), ly = mix(ry, ty, A.go);
      if (A.flowing) {
        const inB = anim.before[1].length + A.n * A.f, y = to.y + surface(inB, kindOf(A.b)) * k;
        Art.stream(cx, k, lx, ly, to.x + 30 * k, y, anim.col, now);
      }
      Art.flask(cx, k, lx, ly, angleFor(vol, kindOf(A.a)) * A.go, A.s, segs, { dpr, kind: kindOf(A.a) });
    }

    sparks = sparks.filter(p => now - p.t0 < 800);
    for (const p of sparks) {
      const e = now - p.t0, x = p.x + p.vx * e, y = p.y + p.vy * e + 0.0004 * e * e; cx.globalAlpha = 1 - e / 800; cx.fillStyle = p.c;
      cx.beginPath(); cx.arc(x, y, 2.5 * k + 1, 0, 7); cx.fill(); Art.glint(cx, x, y, 9 * k); more = true;
    }
    cx.globalAlpha = 1;
    if (more || anim) kick();
  }

  /* ---------- Démarrage ---------- */
  Art.onReady(() => redraw());
  window.addEventListener('resize', () => redraw());
  window.addEventListener('hashchange', route);
  if (document.fonts) document.fonts.ready.then(() => { if (cv && cv.isConnected) { sprites.clear(); kick(); } });
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  checkBooks();
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
