/* Écrans, parties, sauvegarde. */
(function () {
  'use strict';
  const D = Data, L = Logic, T = Text, S = Story, KEY = 'murder.v1';
  const $ = (q, e) => (e || document).querySelector(q), $$ = (q, e) => [...(e || document).querySelectorAll(q)];
  const app = $('#app'), modal = $('#modal'), toast = $('#toast');
  const ico = (n, c) => `<svg class="ico ${c || ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  $('#defs').innerHTML = Art.DEFS;

  /* ---------- Sauvegarde ---------- */
  const fresh = () => ({ stars: [], free: {}, seen: [], games: {}, chap: [], end: false, opt: { music: true, sound: true, spot: true } });
  let save = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) save = Object.assign(fresh(), s, { opt: Object.assign(fresh().opt, s.opt) }); } catch (e) { /* première partie */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* stockage plein ou refusé */ } };
  Sound.init(save.opt);
  const solved = () => save.stars.length; // les affaires se suivent : la première non résolue est la suivante

  /* ---------- Partie libre ---------- lv : palier de Logic.LEVELS, need : affaires à résoudre dans l'histoire */
  const DIFFS = [
    { id: 'stagiaire', name: 'Stagiaire', lv: 1, need: 0, txt: '5 × 5, quatre suspects' },
    { id: 'enqueteur', name: 'Enquêteur', lv: 2, need: 10, txt: '6 × 6, cinq suspects' },
    { id: 'inspecteur', name: 'Inspecteur', lv: 3, need: 30, txt: '7 × 7, témoignages plus vagues' },
    { id: 'commissaire', name: 'Commissaire', lv: 4, need: 50, txt: '8 × 8, il faut tout recouper' },
    { id: 'legende', name: 'Légende', lv: 5, need: 70, txt: '9 × 9, huit suspects' },
  ];
  const isOpen = d => solved() >= d.need;

  /* ---------- Personnes ---------- */
  const mug = (q, mood, bg) => `<svg viewBox="0 0 100 100" class="mug">${q.id === 'moriartichaut' ? Portraits.masked() : Portraits.draw(q.look, q.g, mood, bg || TINT[(q.first.charCodeAt(0) * 7 + q.first.length) % TINT.length])}</svg>`;
  const TINT = ['#3f5a66', '#6b4a3a', '#4b5f45', '#5a4668', '#7a5a30', '#3a4d74', '#70404c'];
  const SPEAK = { odette: D.person('odette'), justin: D.person('justin'), guy: D.person('guy'), moriartichaut: { id: 'moriartichaut', first: 'Moriartichaut', g: 'm' } };
  function victimOf(i) {
    const c = S.CHAPTERS[i / 10 | 0].cases[i % 10], [first, last] = c[2].split('|'), look = D.randomLook(L.rng(i + 900), c[3]);
    return { id: 'v' + i, first, last, g: c[3], job: c[4], look, tags: D.tagsOf(look, c[3]) };
  }

  /* ---------- Affaires ---------- */
  function storyCase(i) {
    const c = S.CHAPTERS[i / 10 | 0].cases[i % 10], z = Object.assign({}, Puzzles[i]);
    z.map = [...z.map].map(ch => parseInt(ch, 36));
    const people = z.who.map(D.person).concat(victimOf(i)); z.tags = people.map(q => q.tags);
    return { key: 'story', i, z, people, title: c[0], place: D.PLACES[c[1]].name, text: c[5], why: c[6] };
  }
  function freeCase(d, z) { return { key: d.id, d, z, people: z.who.map(D.person), title: 'Affaire n° ' + z.no, place: D.PLACES[z.place].name, text: z.text, why: z.why }; }
  const letter = q => q.first.normalize('NFD')[0].toUpperCase();
  function makeFree(d, done) {
    const lv = L.LEVELS[d.lv], ids = Object.keys(D.CAST).filter(i => !D.RESERVED.includes(i)), places = Object.keys(D.PLACES).filter(p => D.PLACES[p].rooms.length >= lv.k);
    let dead = false;
    (function step() {
      if (dead) return;
      const t = Date.now();
      while (Date.now() - t < 40) {
        const seed = (Math.random() * 4294967296) >>> 0, r = L.rng(seed), used = new Set(), who = [];
        r.shuffle(ids).forEach(q => { const l = letter(D.person(q)); if (who.length < lv.n && !used.has(l)) { used.add(l); who.push(q); } });
        const people = who.map(D.person), z = L.attempt({ place: r.pick(places), tags: people.map(q => q.tags) }, lv, seed);
        if (!z) continue;
        const v = people[lv.n - 1], f = v.g === 'f';
        z.who = who; z.no = 1000 + r.int(9000);
        z.text = `${v.first} ${v.last}, ${v.job}, ${r.pick(S.FREE.how)} ${r.pick(S.FREE.then)}`.replace(/·e/g, f ? 'e' : ''); z.why = r.pick(S.FREE.why);
        done(z); return;
      }
      setTimeout(step, 0);
    })();
    return () => { dead = true; };
  }

  /* ---------- Fenêtres ---------- */
  let back = null; // ce que fait un appui hors de la fenêtre
  function open(html, cls, onClose) { modal.className = cls || ''; modal.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false; back = onClose === undefined ? close : onClose; $('.sheet', modal).scrollTop = 0; }
  function close() { modal.hidden = true; modal.innerHTML = ''; back = null; }
  let tt = 0;
  function say(s) { toast.innerHTML = s; toast.className = 'on'; clearTimeout(tt); tt = setTimeout(() => { toast.className = ''; }, 2600); }
  const starRow = (n, c) => `<span class="stars ${c || ''}" aria-label="${n} étoiles sur 3">${[0, 1, 2].map(i => ico('star', i < n ? 'on' : '')).join('')}</span>`;
  const btn = (a, txt, cls, v) => `<button class="btn ${cls || ''}" data-a="${a}"${v !== undefined ? ` data-v="${v}"` : ''}>${txt}</button>`;
  const bar = (title, sub, right) => `<header class="bar"><button class="round" data-a="${bar.back}" aria-label="Retour">${ico('back')}</button><div class="ttl"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${right || ''}</header>`;

  /* ---------- Accueil ---------- */
  let screen = 'home';
  const CITY = (() => {
    const r = L.rng(12); let far = '', near = '', win = '';
    for (let x = -10; x < 400; x += 34) { const h = 70 + r() * 60; far += `M${x} 420V${300 - h}h12v-14h7v14h15V420z`; }
    for (let x = -20; x < 400;) { const w = 54 + r() * 40, y = 285 - r() * 60; near += `M${x} 440V${y}l9 -26h${w - 18}l9 26V440zM${x + 14} ${y - 20}v-20h9v20z`; for (let a = x + 10; a < x + w - 12; a += 16) for (let b = y + 14; b < 420; b += 26) if (r() < 0.34) win += `M${a} ${b}h8v12h-8z`; x += w + 2; }
    return `<svg class="city" viewBox="0 0 390 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="292" cy="92" r="42" fill="#f3e2b0"/><circle cx="292" cy="92" r="70" fill="#f3e2b0" opacity=".1"/><circle cx="292" cy="92" r="104" fill="#f3e2b0" opacity=".06"/>
      <path d="M74 420L96 262L101 150L104 96L107 150L112 262L134 420H122C120 372 88 372 86 420ZM92 262H116V268H92ZM86 318H122V325H86Z" fill="#1b3a48"/><path d="${far}" fill="#1b3a48"/><path d="M0 190C60 172 110 206 180 190S320 176 400 196V230H0Z" fill="#fff" opacity=".04"/><path d="${near}" fill="#0b171e"/><path d="${win}" fill="#e6ac4c" opacity=".85"/></svg>`;
  })();
  function home() {
    screen = 'home'; leave();
    const n = solved(), i = Math.min(n, 79), c = S.CHAPTERS[i / 10 | 0], rank = n >= 80 ? 'Commissaire divisionnaire' : c.rank;
    app.innerHTML = `<main class="home">${CITY}<div class="heroine"><svg viewBox="0 0 100 100">${Portraits.draw(SPEAK.odette.look, 'f', '')}</svg></div>
      <button class="round corner" data-a="settings" aria-label="Réglages">${ico('gear')}</button>
      <div class="title"><h1>Odette<br>Ective</h1><p>Détective, forcément</p></div>
      <nav><button class="big" data-a="story"><span><b>${n ? (n < 80 ? "Continuer l'histoire" : "Revoir l'histoire") : "Commencer l'histoire"}</b><small>${n < 80 ? `Affaire ${n + 1} sur 80. ${c.cases[i % 10][0]}` : 'Les 80 affaires sont résolues'}</small></span>${ico('next')}</button>
      <div class="two">${btn('free', 'Partie libre')}${btn('rules', 'Règles')}</div><p class="rank">Grade actuel : <b>${rank}</b></p></nav></main>`;
  }

  /* ---------- Histoire ---------- */
  let shown = null;
  function story(ch) {
    screen = 'story'; leave(); bar.back = 'home';
    const n = solved(), cur = Math.min(7, n / 10 | 0); shown = ch === undefined ? cur : ch;
    app.innerHTML = `<main class="page">${bar("L'histoire", `${n} affaire${n > 1 ? 's' : ''} résolue${n > 1 ? 's' : ''} sur 80`)}<div class="scroll">${S.CHAPTERS.map((c, k) => {
      const locked = k > cur, got = save.stars.slice(k * 10, k * 10 + 10), sum = got.reduce((a, b) => a + b, 0), on = k === shown && !locked;
      return `<section class="folder ${locked ? 'locked' : ''} ${on ? 'on' : ''}" style="--c:${c.color}"><button class="tab" data-a="chapter" data-v="${k}" aria-expanded="${on}"><span class="no">${k + 1}</span><span><b>${c.title}</b><small>${c.year}</small></span>${locked ? ico('lock') : `<em>${sum}/30 ${ico('star', 'on')}</em>`}</button>
        ${locked && k === cur + 1 ? `<p class="need">Résolvez les affaires du chapitre ${k} pour ouvrir ce dossier.</p>` : ''}
        ${on ? `<div class="cases">${c.cases.map((q, j) => { const i = k * 10 + j, st = save.stars[i], lock = i > n; return `<button class="case ${lock ? 'locked' : ''} ${i === n ? 'now' : ''}" data-a="case" data-v="${i}"><span class="photo">${lock ? ico('lock') : mug(victimOf(i), st ? 'mort' : '')}</span><small>${i + 1}</small><b>${lock ? 'Affaire à venir' : q[0]}</b>${st ? starRow(st) : ''}</button>`; }).join('')}</div>` : ''}</section>`;
    }).join('')}</div></main>`;
    const f = $('.case.now') || $('.folder.on'); if (f) f.scrollIntoView({ block: 'center' });
  }

  /* ---------- Dialogues ---------- */
  let talk = null;
  function dialogue(lines, after) {
    let i = 0;
    talk = { next: () => { if (++i >= lines.length) { talk = null; close(); after(); } else show(); }, skip: () => { talk = null; close(); after(); } };
    const show = () => { const [w, s] = lines[i], q = SPEAK[w]; Sound.play('page'); open(`<div class="who">${mug(q)}</div><div class="bubble"><b>${w === 'moriartichaut' ? 'Professeur Moriartichaut' : q.first + ' ' + q.last}</b><p>${s}</p></div><div class="row">${btn('skip', 'Passer', 'quiet')}${btn('talk', i < lines.length - 1 ? 'Suite' : "C'est parti", 'gold')}</div>`, 'talk ' + (w === 'odette' ? 'me' : ''), null); };
    show();
  }

  /* ---------- Ouverture d'une affaire ---------- */
  function begin(i) {
    const ch = i / 10 | 0;
    if (i % 10 === 0 && !save.chap.includes(ch)) { save.chap.push(ch); store(); dialogue(S.CHAPTERS[ch].intro, () => brief(storyCase(i))); } else brief(storyCase(i));
  }
  const kinds = z => new Set(z.clues.flat().map(a => a[0]));
  function brief(cs) {
    const v = cs.people[cs.z.n - 1], ks = kinds(cs.z), news = T.GLOSSARY.map((g, i) => [g, i]).filter(([g, i]) => !save.seen.includes(i) && g[0].some(k => ks.has(k)));
    save.seen.push(...news.map(x => x[1])); store();
    pending = cs; const same = save.games[cs.key] && (cs.key !== 'story' || save.games.story.i === cs.i) && save.games[cs.key].pos;
    Sound.play('page');
    open(`<div class="dossier"><small>${cs.key === 'story' ? `Affaire ${cs.i + 1}` : `Partie libre, ${cs.d.name}`}</small><h2>${cs.title}</h2><p class="place">${cs.place}</p><div class="victim">${mug(v, 'mort', '#6a3a40')}<div><small>Victime</small><b>${v.first} ${v.last}</b><p>${v.job}</p></div></div><p class="note">${cs.text}</p>
      ${news.length ? `<div class="news"><b>Nouveau dans les témoignages</b>${news.map(([g]) => `<p><b>${g[1]}</b> ${g[2]}</p>`).join('')}</div>` : ''}</div><div class="row">${btn('closeto', 'Retour', 'quiet')}${btn('play', same ? 'Reprendre' : 'Enquêter', 'gold')}</div>`, 'brief', null);
  }
  let pending = null;

  /* ---------- Partie ---------- */
  let G = null; // affaire en cours : cs, z, n, st (sauvegardé), sel, mode, hist, bad
  function leave() { if (G) { clearInterval(G.clock); store(); G = null; } }
  function play(cs) {
    close(); leave(); screen = 'game';
    const z = cs.z, n = z.n, old = save.games[cs.key];
    let st = old && old.pos && old.pos.length === n && (cs.key !== 'story' || old.i === cs.i) ? old : null;
    if (!st) { st = { pos: Array(n).fill(-1), notes: Array(n * n).fill(0), cross: Array(n * n).fill(0), hints: 0, errors: 0, t: 0 }; if (cs.key === 'story') st.i = cs.i; else st.z = z; }
    save.games[cs.key] = st; store();
    G = { cs, z, n, st, sel: -1, mode: 'place', hist: [], bad: [], names: cs.people.map(q => q.first), clock: setInterval(() => { if (!document.hidden && modal.hidden) st.t++; }, 1000) };
    G.names[n - 1] = 'la victime';
    bar.back = 'quit';
    const signs = kinds(z).has('tag');
    app.innerHTML = `<main class="game" style="--n:${n}">${bar(cs.title, cs.place, `<button class="round" data-a="rules" aria-label="Règles">${ico('book')}</button>`)}
      <div class="board"><svg id="plan" viewBox="-30 -30 ${n * 100 + 38} ${n * 100 + 38}" role="img" aria-label="Plan des lieux">
        ${[...Array(n).keys()].map(k => `<text class="lab" x="${k * 100 + 50}" y="-11">${T.COL[k]}</text><text class="lab" x="-18" y="${k * 100 + 58}">${k + 1}</text>`).join('')}
        ${Art.plan(z)}<g id="marks"></g></svg></div>
      <div class="tools"><div class="seg" role="group" aria-label="Que fait un appui sur le plan">${[['place', 'pin', 'Placer'], ['note', 'pencil', 'Noter'], ['cross', 'cross', 'Rayer']].map(([m, i, t]) => `<button data-a="mode" data-v="${m}">${ico(i)}<span>${t}</span></button>`).join('')}</div><button class="tool" data-a="undo">${ico('undo')}<span>Annuler</span></button><button class="tool" data-a="hint">${ico('loupe')}<span>Indice</span></button></div>
      <div class="list"><p class="tip" hidden></p>${cs.people.map((q, p) => { const v = p === n - 1; return `<button class="card ${v ? 'vic' : ''}" data-a="pick" data-v="${p}"><span class="pic">${mug(q, v ? 'mort' : '', v ? '#6a3a40' : '')}<i>${letter(q)}</i></span><span class="txt"><b class="nm">${q.first} ${q.last}</b><small>${signs ? q.tags.map(t => T.TAG[t]).join(', ') : v ? 'victime' : q.job}</small><span class="clue">${v ? "Dans sa pièce, il n'y avait qu'<b>une seule autre personne</b> : l'assassin." : T.clue(z, p, G.names, q.g)}</span></span><span class="ok">${ico('check')}</span></button>`; }).join('')}</div></main>`;
    G.people = cs.people.map((q, p) => mug(q, p === n - 1 ? 'mort' : '', p === n - 1 ? '#6a3a40' : '').replace(/^<svg[^>]*>|<\/svg>$/g, ''));
    $('#plan').addEventListener('click', e => {
      const b = $('#plan').getBoundingClientRect(), k = (n * 100 + 38) / b.width, x = Math.floor(((e.clientX - b.left) * k - 30) / 100), y = Math.floor(((e.clientY - b.top) * k - 30) / 100);
      if (x >= 0 && y >= 0 && x < n && y < n) tap(y * n + x);
    });
    draw();
    // relance l'étape finale si la partie avait été quittée juste avant
    if (st.pos.every(c => c >= 0) && !L.broken(z, st.pos).length) setTimeout(accuse, 300);
  }

  const TIPS = [
    st => G.cs.i === 0 && st.pos.every(c => c < 0) && G.sel < 0 && "Touchez un suspect pour l'écouter. Ici, tout le monde dit la vérité, même l'assassin.",
    st => G.cs.i === 0 && st.pos.every(c => c < 0) && G.sel >= 0 && 'Le jeu entoure ce dont parle le suspect. Quand vous êtes sûr de sa case, touchez-la.',
    st => G.cs.i === 0 && st.pos.filter(c => c >= 0).length === 1 && "Sa ligne et sa colonne s'assombrissent : il y a <b>une seule personne par ligne et par colonne</b>.",
    st => G.cs.i === 0 && st.pos.some(c => c < 0) && 'La victime se place aussi. Elle était avec une seule personne : son assassin.',
    st => G.cs.i === 1 && st.pos.every(c => c < 0) && "Un doute ? <b>Noter</b> écrit l'initiale d'un suspect dans plusieurs cases, <b>Rayer</b> met une croix où il n'y a personne.",
  ];
  function draw() {
    const { z, n, st, sel } = G, b = L.board(z), rows = new Set(), cols = new Set(), full = st.pos.every(c => c >= 0);
    st.pos.forEach(c => { if (c >= 0) { rows.add(c / n | 0); cols.add(c % n); } });
    let m = '';
    for (let c = 0; c < b.N; c++) {
      const x = c % n * 100, y = (c / n | 0) * 100, p = st.pos.indexOf(c), shut = !full && (rows.has(c / n | 0) || cols.has(c % n));
      if (p >= 0) continue;
      if (shut) m += `<rect x="${x}" y="${y}" width="100" height="100" class="shut"/>`;
      if (!b.open[c]) continue;
      if (st.cross[c]) m += `<path d="M${x + 30} ${y + 38}l40 40m0 -40l-40 40" class="x"/>`;
      else if (!shut && st.notes[c]) { const l = [...Array(n).keys()].filter(q => st.notes[c] >> q & 1 && st.pos[q] < 0), w = l.length > 4 ? 3 : 2, s = w === 3 ? 30 : 42; l.forEach((q, i) => { m += `<g transform="translate(${x + (i % w + 0.5) * (92 / w) + 4} ${y + 30 + s / 2 + (i / w | 0) * (s * 0.8)})" class="nt ${q === sel ? 'on' : ''}"><circle r="${s * 0.42}"/><text y="${s * 0.2}" font-size="${s * 0.6}">${letter(G.cs.people[q])}</text></g>`; }); }
    }
    if (sel >= 0 && save.opt.spot) m += spot(sel);
    st.pos.forEach((c, p) => { if (c >= 0) m += `<g transform="translate(${c % n * 100 + 7} ${(c / n | 0) * 100 + 9}) scale(.86)" class="tok ${p === sel ? 'on' : ''} ${G.bad.includes(p) ? 'bad' : ''} ${p === n - 1 ? 'vic' : ''} ${G.last === p ? 'pop' : ''}"><circle cx="50" cy="55" r="49" fill="#120a06" opacity=".35"/><g clip-path="url(#tok)">${G.people[p]}</g><circle cx="50" cy="50" r="48" class="ring"/><circle cx="84" cy="84" r="17" class="bg"/><text x="84" y="92">${letter(G.cs.people[p])}</text></g>`; });
    $('#marks').innerHTML = m; G.last = -1;
    $$('.card').forEach((e, p) => { e.classList.toggle('sel', p === sel); e.classList.toggle('done', st.pos[p] >= 0); e.classList.toggle('bad', G.bad.includes(p)); e.setAttribute('aria-pressed', p === sel); });
    $$('.seg button').forEach(e => { const on = e.dataset.v === G.mode; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); });
    $('[data-a="undo"]').disabled = !G.hist.length;
    const tip = $('.tip'), t = G.cs.key === 'story' && TIPS.map(f => f(st)).find(Boolean); tip.hidden = !t; if (t) tip.innerHTML = t;
  }
  // entoure sur le plan ce dont parle un témoignage : pièces, objets, lignes, colonnes, personnes déjà placées
  function spot(p) {
    const { z, n, st } = G, b = L.board(z), who = p === n - 1 ? [] : z.clues[p]; let o = '';
    who.forEach(a => {
      if (a[0] === 'room' || a[0] === 'nroom') { let d = ''; b.map.forEach((r, c) => { if (r !== a[1]) return; const x = c % n * 100, y = (c / n | 0) * 100, f = (dx, dy) => { const X = c % n + dx, Y = (c / n | 0) + dy; return X < 0 || Y < 0 || X >= n || Y >= n || b.map[Y * n + X] !== r; }; if (f(-1, 0)) d += `M${x} ${y}v100`; if (f(1, 0)) d += `M${x + 100} ${y}v100`; if (f(0, -1)) d += `M${x} ${y}h100`; if (f(0, 1)) d += `M${x} ${y + 100}h100`; }); o += `<path d="${d}" class="spot room ${a[0] === 'nroom' ? 'not' : ''}"/>`; }
      if (a[0] === 'on' || a[0] === 'near' || a[0] === 'has') z.objs.forEach(q => { if (q[0] === a[1]) o += `<rect x="${q[1] * 100 + 6}" y="${q[2] * 100 + 6}" width="${q[3] * 100 - 12}" height="${q[4] * 100 - 12}" rx="14" class="spot"/>`; });
      if (a[0] === 'row') o += `<rect x="4" y="${a[1] * 100 + 4}" width="${n * 100 - 8}" height="92" rx="12" class="spot"/>`;
      if (a[0] === 'col') o += `<rect y="4" x="${a[1] * 100 + 4}" height="${n * 100 - 8}" width="92" rx="12" class="spot"/>`;
      if (L.BINARY[a[0]] && st.pos[a[1]] >= 0) { const c = st.pos[a[1]]; o += `<circle cx="${c % n * 100 + 50}" cy="${(c / n | 0) * 100 + 52}" r="49" class="spot"/>`; }
    });
    return o;
  }

  const snap = () => { const { pos, notes, cross } = G.st; G.hist.push(JSON.stringify({ pos, notes, cross })); if (G.hist.length > 200) G.hist.shift(); };
  function shake(c) { const e = $('.board'); e.classList.remove('no'); void e.offsetWidth; e.classList.add('no'); Sound.play('no'); }
  function tap(c) {
    const { z, n, st, sel, mode } = G, b = L.board(z), there = st.pos.indexOf(c);
    if (there >= 0 && there !== sel) { G.sel = there; Sound.play('select'); draw(); showCard(there); return; }
    if (!b.open[c]) { shake(); say(`Personne ne peut se trouver là : il y a ${T.un(b.type[c])}.`); return; }
    if (mode === 'cross') { if (there >= 0) return; snap(); st.cross[c] ^= 1; Sound.play('cross'); return done(); }
    if (sel < 0) { shake(); say("Choisissez d'abord une personne dans la liste."); return; }
    if (mode === 'note') { if (there >= 0) return; if (st.pos[sel] >= 0) { shake(); say(`${G.cs.people[sel].first} a déjà une place sur le plan.`); return; } snap(); st.notes[c] ^= 1 << sel; st.cross[c] = 0; Sound.play('pencil'); return done(); }
    if (there === sel) { snap(); st.pos[sel] = -1; Sound.play('lift'); return done(); }
    const clash = st.pos.findIndex((d, q) => q !== sel && d >= 0 && ((d / n | 0) === (c / n | 0) || d % n === c % n));
    if (clash >= 0) { shake(); const d = st.pos[clash]; say(`${clash === n - 1 ? 'La victime' : G.cs.people[clash].first} occupe déjà ${(d / n | 0) === (c / n | 0) ? 'cette ligne' : 'cette colonne'}.`); return; }
    snap(); st.pos[sel] = c; st.cross[c] = 0; G.last = sel; Sound.play('place', st.pos.filter(d => d >= 0).length - 1); if (navigator.vibrate) navigator.vibrate(8);
    done(); check();
  }
  function done() { G.bad = []; store(); draw(); }
  function showCard(p) { const e = $$('.card')[p]; if (e) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  function check() {
    const { z, st } = G; if (st.pos.some(c => c < 0)) return;
    const bad = L.broken(z, st.pos);
    if (!bad.length) { const g = G; setTimeout(() => { if (G === g) accuse(); }, 650); return; }
    st.errors++; G.bad = bad; store(); draw(); Sound.play('wrong');
    say(`Tout le monde est placé, mais ${bad.length > 1 ? bad.length + ' témoignages ne collent pas' : 'un témoignage ne colle pas'}.`); showCard(bad[0]);
  }

  /* ---------- Indice ---------- */
  function hint() {
    const { z, n, st } = G, wrong = st.pos.findIndex((c, p) => c >= 0 && c !== z.sol[p]);
    if (st.pos.every((c, p) => c === z.sol[p])) return accuse();
    st.hints++; store(); Sound.play('hint');
    const name = p => p === n - 1 ? 'La victime' : G.cs.people[p].first;
    if (wrong >= 0) { G.sel = wrong; draw(); showCard(wrong); open(`<div class="who">${mug(SPEAK.justin)}</div><div class="bubble"><b>Justin Ptipeu</b><p><b>${name(wrong)}</b> n'est pas à la bonne place. Je l'ai vérifié un petit peu, mais je suis sûr.</p></div><div class="row">${btn('lift', 'Retirer du plan', 'gold', wrong)}</div>`, 'talk'); return; }
    let who = -1; const r = L.deduce(z, { fixed: st.pos, until: p => { if (st.pos[p] >= 0) return false; who = p; return true; } });
    if (who < 0) who = st.pos.indexOf(-1);
    const why = T.explain(z, r.steps, who, G.names);
    G.sel = who; draw(); showCard(who);
    open(`<div class="who">${mug(SPEAK.justin)}</div><div class="bubble"><b>Justin Ptipeu</b><p>${who === n - 1 ? 'On peut trouver la place de <b>la victime</b>.' : `Regardez <b>${name(who)}</b>, sa place est trouvable.`}</p><ul>${why.map(s => `<li>${s}</li>`).join('')}${/une seule case/.test(why[why.length - 1]) ? '' : "<li>Il ne reste qu'une case.</li>"}</ul></div><div class="row">${btn('show', 'Montrer la case', 'quiet', who)}${btn('close', 'Je cherche', 'gold')}</div>`, 'talk');
  }

  /* ---------- Accusation ---------- */
  function accuse() {
    if (!G || !modal.hidden) return;
    const n = G.n; Sound.play('tension'); G.sel = -1; draw();
    open(`<div class="accuse"><h2>Tout concorde</h2><p>Qui était seul avec <b>${G.cs.people[n - 1].first} ${G.cs.people[n - 1].last}</b> ? Regardez le plan, puis désignez le coupable.</p><div class="line">${G.cs.people.slice(0, n - 1).map((q, p) => `<button data-a="accuse" data-v="${p}">${mug(q)}<span>${q.first}</span></button>`).join('')}</div></div>`, 'low', null);
  }
  function verdict(p) {
    const { z, st, cs, n } = G, k = L.culprit(z);
    if (p !== k) {
      st.errors++; store(); Sound.play('wrong');
      const b = L.board(z), mates = z.sol.map((c, q) => q).filter(q => q !== p && b.map[z.sol[q]] === b.map[z.sol[p]]).map(q => cs.people[q].first);
      $('.accuse p').innerHTML = (`<b>${cs.people[p].first}</b> était ${D.ROOMS[z.rooms[b.map[z.sol[p]]]].at}${mates.length ? ', avec ' + mates.join(' et ') : ', sans personne'}. Cherchez la pièce de la victime.`);
      const e = $(`.line [data-v="${p}"]`); e.disabled = true; return;
    }
    const f = st.hints + st.errors, stars = f === 0 ? 3 : f <= 2 ? 2 : 1, q = cs.people[k], fem = q.g === 'f';
    const before = DIFFS.filter(isOpen).length;
    let first = false;
    if (cs.key === 'story') { first = cs.i === solved(); if (first) save.stars.push(stars); else save.stars[cs.i] = Math.max(save.stars[cs.i] || 0, stars); }
    else save.free[cs.key] = (save.free[cs.key] || 0) + 1;
    delete save.games[cs.key]; clearInterval(G.clock);
    const unlocked = DIFFS.filter(isOpen).slice(before); store();
    after = { cs, first, unlocked };
    Sound.play('reveal'); setTimeout(() => Sound.play('stamp'), 900);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) for (let i = 0; i < stars; i++) setTimeout(() => Sound.play('star', i), 1700 + i * 260);
    const min = Math.floor(st.t / 60), sec = st.t % 60, places = D.ROOMS[z.rooms[L.board(z).map[z.sol[k]]]].at;
    open(`<div class="reveal"><div class="shot">${mug(q, 'ruse', '#7a2a30')}<span class="stamp">Coupable</span></div><h2>${q.first} ${q.last}</h2><p class="where">${fem ? 'Seule' : 'Seul'} avec la victime ${places}.</p><blockquote>${cs.why.replace(/·e/g, fem ? 'e' : '').replace(/« ?/g, '“').replace(/ ?»/g, '”')}</blockquote>${starRow(stars, 'large')}<p class="sum">${min ? min + ' min ' : ''}${sec} s${st.hints ? `, ${st.hints} indice${st.hints > 1 ? 's' : ''}` : ''}${st.errors ? `, ${st.errors} erreur${st.errors > 1 ? 's' : ''}` : ''}${!st.hints && !st.errors ? ', sans aide ni erreur' : ''}</p></div><div class="row">${btn('leave', cs.key === 'story' ? 'Dossiers' : 'Niveaux', 'quiet')}${btn('next', cs.key === 'story' ? (cs.i < 79 ? 'Affaire suivante' : 'Terminer') : 'Autre affaire', 'gold')}</div>`, 'full', null);
  }
  let after = null;
  // après l'aveu : fin de chapitre, niveau libre ouvert, puis la suite demandée
  function follow(then) {
    const { cs, first, unlocked } = after, steps = [];
    if (first && cs.i % 10 === 9) steps.push(n => dialogue(S.CHAPTERS[cs.i / 10 | 0].outro, n), n => promo(cs.i / 10 | 0, n));
    unlocked.forEach(d => steps.push(n => news(d, n)));
    leave(); close();
    (function run() { const s = steps.shift(); if (s) s(run); else then(cs); })();
  }
  let go = null;
  function promo(ch, next) {
    go = next; Sound.play('unlock'); const last = ch === 7, sum = save.stars.reduce((a, b) => a + b, 0);
    open(`<div class="prize">${mug(SPEAK.odette)}<h2>${last ? 'Fin' : 'Promotion !'}</h2><p>${last ? `Quatre-vingts affaires, quatre-vingts coupables et ${sum} étoiles sur 240. Merci d'avoir mené l'enquête.` : `Odette passe au grade de <b>${S.CHAPTERS[ch + 1].rank}</b>. Le dossier « ${S.CHAPTERS[ch + 1].title} » est ouvert.`}</p></div><div class="row">${btn('go', 'Continuer', 'gold')}</div>`, 'full', null);
  }
  function news(d, next) { go = next; Sound.play('unlock'); open(`<div class="prize badge">${ico('loupe')}<h2>${d.name}</h2><p>Un nouveau niveau de la partie libre est ouvert : ${d.txt}.</p></div><div class="row">${btn('go', 'Continuer', 'gold')}</div>`, 'full', null); }

  /* ---------- Partie libre ---------- */
  let stopGen = null;
  function free() {
    screen = 'free'; leave(); bar.back = 'home';
    app.innerHTML = `<main class="page">${bar('Partie libre', 'Des affaires toujours nouvelles')}<div class="scroll levels">${DIFFS.map((d, i) => {
      const on = isOpen(d), left = d.need - solved(), won = save.free[d.id] || 0, g = save.games[d.id];
      return `<button class="level ${on ? '' : 'locked'}" data-a="level" data-v="${i}"><span class="grid" style="--k:${i + 5}">${'<i></i>'.repeat((i + 5) * (i + 5))}</span><span><b>${d.name}</b><small>${d.txt}</small>${on ? `<em>${g ? 'Affaire en cours' : won ? `${won} affaire${won > 1 ? 's' : ''} résolue${won > 1 ? 's' : ''}` : 'Prêt à jouer'}</em>` : `<span class="gauge"><u style="width:${100 * solved() / d.need}%"></u></span><em>Encore ${left} affaire${left > 1 ? 's' : ''} à résoudre dans l'histoire</em>`}</span>${ico(on ? 'next' : 'lock')}</button>`;
    }).join('')}</div></main>`;
  }
  function level(i, fresh1) {
    const d = DIFFS[i];
    if (!isOpen(d)) { Sound.play('no'); say(`Résolvez l'affaire ${d.need} de l'histoire pour ouvrir ce niveau.`); return; }
    const g = save.games[d.id];
    if (g && !fresh1) { pending = freeCase(d, g.z); const v = pending.people[g.z.n - 1]; open(`<div class="dossier"><small>Partie libre, ${d.name}</small><h2>${pending.title}</h2><p class="place">${pending.place}</p><p class="note">L'enquête sur la mort de ${v.first} ${v.last} n'est pas terminée.</p></div><div class="row">${btn('newfree', 'Nouvelle affaire', 'quiet', i)}${btn('play', 'Reprendre', 'gold')}</div>`, 'brief'); return; }
    open(`<div class="wait">${ico('loupe')}<p>Un crime est en préparation…</p></div>`, 'low', () => { if (stopGen) stopGen(); close(); });
    stopGen = makeFree(d, z => { stopGen = null; delete save.games[d.id]; brief(freeCase(d, z)); });
  }

  /* ---------- Règles et réglages ---------- */
  const thing = t => { const [w, h] = (D.OBJ[t].sizes || [[1, 1]])[0]; return `<figure><svg viewBox="0 0 ${w * 100} ${h * 100}">${Art.obj(t, w, h)}</svg><figcaption>${D.OBJ[t].n}</figcaption></figure>`; };
  function rules() {
    const here = G ? [...new Set(G.z.objs.map(o => o[0]))] : null, sit = t => D.OBJ[t].sit, a = here ? here.filter(sit) : ['chaise', 'fauteuil', 'canape', 'tapis', 'lit', 'banc'], b = here ? here.filter(t => !sit(t)) : ['table', 'armoire', 'plante', 'piano', 'tonneau', 'arbre'];
    Sound.play('page');
    open(`<div class="rules"><h2>Règles</h2><ol><li>Placez chaque suspect et la victime sur le plan, grâce aux témoignages.</li><li><b>Une seule personne</b> par ligne et par colonne.</li><li>Tout le monde dit la vérité, même l'assassin.</li><li>Le coupable est la seule personne qui se trouvait <b>dans la pièce de la victime</b>.</li></ol>
      <h3>On peut s'y trouver${here ? ' (dans cette affaire)' : ''}</h3><div class="things">${a.map(thing).join('')}</div><h3>On ne peut pas s'y trouver</h3><div class="things">${b.map(thing).join('')}</div>
      <h3>Le sens exact des témoignages</h3><dl>${T.GLOSSARY.map(g => `<dt>${g[1]}</dt><dd>${g[2]}</dd>`).join('')}</dl><h3>Les étoiles</h3><p>Trois sans aide ni erreur, deux avec une ou deux aides ou erreurs, une sinon. On peut rejouer une affaire pour faire mieux.</p></div><div class="row">${btn('close', 'Compris', 'gold')}</div>`, 'tall');
  }
  function settings() {
    const sw = (k, t, s) => `<button class="sw" data-a="opt" data-v="${k}" role="switch" aria-checked="${save.opt[k]}"><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><i></i></button>`;
    open(`<div class="rules"><h2>Réglages</h2>${sw('music', 'Musique')}${sw('sound', 'Bruitages')}${sw('spot', 'Entourer ce dont parle un témoin', 'Pièces et objets cités, sur le plan')}</div><div class="row">${btn('wipe', "Effacer la progression", 'quiet')}${btn('close', 'Fermer', 'gold')}</div>`, 'low');
  }

  /* ---------- Commandes ---------- */
  const ACT = {
    home, story: () => story(), free, rules, settings, close,
    chapter: v => { if (v > Math.min(7, solved() / 10 | 0)) { Sound.play('no'); say(`Ce dossier s'ouvre après le chapitre ${v}.`); } else story(v); },
    case: v => { if (v > solved()) { Sound.play('no'); say("Résolvez d'abord l'affaire en cours."); } else begin(v); },
    talk: () => talk && talk.next(), skip: () => talk && talk.skip(),
    closeto: () => { close(); if (screen === 'game' || screen === 'home') ACT.quit(); },
    play: () => play(pending),
    quit: () => { const k = G ? G.cs.key : pending ? pending.key : 'story'; if (k === 'story') story(G ? G.cs.i / 10 | 0 : undefined); else free(); },
    mode: v => { G.mode = v; draw(); },
    pick: v => { G.sel = G.sel === v ? -1 : v; draw(); },
    undo: () => { const h = G.hist.pop(); if (h) { Object.assign(G.st, JSON.parse(h)); Sound.play('lift'); done(); } },
    hint, lift: v => { close(); snap(); G.st.pos[v] = -1; Sound.play('lift'); done(); },
    show: v => { close(); snap(); G.st.pos[v] = G.z.sol[v]; G.st.cross[G.z.sol[v]] = 0; G.last = v; Sound.play('place', G.st.pos.filter(c => c >= 0).length - 1); done(); check(); },
    accuse: verdict,
    leave: () => follow(cs => (cs.key === 'story' ? story(cs.i / 10 | 0) : free())),
    next: () => follow(cs => { if (cs.key !== 'story') { free(); level(DIFFS.indexOf(cs.d), true); } else if (cs.i < 79) { story((cs.i + 1) / 10 | 0); begin(cs.i + 1); } else home(); }),
    go: () => { close(); const f = go; go = null; if (f) f(); },
    level: v => level(v), newfree: v => level(v, true),
    opt: v => { save.opt[v] = !save.opt[v]; store(); if (v === 'music') Sound.setMusic(save.opt.music); if (v === 'sound') Sound.setSound(save.opt.sound); settings(); if (G) draw(); },
    wipe: () => open(`<div class="rules"><h2>Tout effacer ?</h2><p>Les ${solved()} affaires résolues, les étoiles et les niveaux ouverts seront perdus. C'est définitif.</p></div><div class="row">${btn('wiped', 'Tout effacer', 'danger')}${btn('close', 'Garder', 'gold')}</div>`, 'low'),
    wiped: () => { const o = save.opt; save = fresh(); save.opt = o; if (G) { clearInterval(G.clock); G = null; } store(); close(); home(); say('Progression effacée.'); },
  };
  const QUIET = { hint: 1, undo: 1, accuse: 1, show: 1, lift: 1, talk: 1, go: 1, rules: 1, play: 0 };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-a]');
    if (!t) { if (!modal.hidden && e.target === modal && back) back(); return; }
    if (t.disabled) return;
    const a = t.dataset.a, v = t.dataset.v; if (!QUIET[a]) Sound.play(a === 'pick' ? 'select' : 'tap');
    ACT[a](v !== undefined && v !== '' && !isNaN(v) ? +v : v);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden && back) back(); });
  document.addEventListener('pointerdown', () => Sound.begin(), { capture: true });
  document.addEventListener('visibilitychange', () => { Sound.sleep(document.hidden); if (document.hidden) store(); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  home();
})();
