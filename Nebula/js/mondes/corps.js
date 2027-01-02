/* Monde violet : le corps. Jeu 1 : battre au bon rythme. Jeu 2 : voyage en 3D dans les vaisseaux. Défi : globule blanc contre microbes. */
(function () {
  'use strict';
  /* ---------- Jeu 1 : le chef d'orchestre du cœur ---------- bpm : rythme idéal, use : énergie dépensée par seconde */
  const PH = [
    { n: 'Boulon dort', bpm: 50, mood: 'dort', say: 'Chut, je dors. Touche le cœur pour le faire battre, <b>tout doucement</b>.' },
    { n: 'Boulon marche', bpm: 90, mood: '', say: 'Je pars en promenade ! Mes muscles ont besoin d’un peu plus d’énergie.' },
    { n: 'Boulon court', bpm: 150, mood: 'joie', say: 'Et maintenant je cours ! Garde la jauge dans le <b>vert</b>.' },
    { n: 'Boulon récupère', bpm: 80, mood: 'pense', say: 'Ouf, j’arrête. Le cœur ralentit petit à petit…' },
  ];
  const GAIN = 0.11;
  function coeur(root, api) {
    root.classList.add('rythme');
    root.innerHTML = `<div class="piste"><div class="sol"></div><div class="coureur"></div></div><div class="bande"><i></i><b></b><span>énergie des muscles</span></div><button class="gros" aria-label="Faire battre le cœur"><svg viewBox="0 0 120 112"><path class="halo" d="M60 104C10 68 4 44 12 26 22 6 48 8 60 30 72 8 98 6 108 26c8 18 2 42-48 78z"/><path d="M60 100C14 66 9 44 16 28 25 11 48 12 60 34 72 12 95 11 104 28c7 16 2 38-44 72z" fill="#e2503f"/><path d="M28 32q6-10 17-8" fill="none" stroke="#ff9d8a" stroke-width="7" stroke-linecap="round"/></svg></button><p class="bpm"><b>0</b> battements par minute</p>`;
    const gros = root.querySelector('.gros'), need = root.querySelector('.bande b'), run = root.querySelector('.coureur'), bpm = root.querySelector('.bpm b'), sol = root.querySelector('.sol'); let k = -1, e = 0.5, good = 0, beats = [], guide = false, gt = 0, on = true, last = performance.now(), over = false, low = 0, auto = false;
    const load = i => { k = i; good = 0; api.part(i, PH.length); api.say(PH[i].say, PH[i].mood); run.innerHTML = Art.boulon(PH[i].mood); run.dataset.k = i; };
    const beat = () => { const now = performance.now(); beats.push(now); beats = beats.filter(b => now - b < 5000).slice(-7); e = Math.min(1, e + GAIN); Sound.fx('beat'); gros.classList.remove('bat'); void gros.offsetWidth; gros.classList.add('bat'); };
    gros.addEventListener('pointerdown', ev => { ev.preventDefault(); Sound.start(); beat(); }); gros.addEventListener('keydown', ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); if (!ev.repeat) beat(); } });
    let off = 0;
    requestAnimationFrame(function f(now) {
      if (!on) return; requestAnimationFrame(f); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (over) return; const p = PH[k]; e = Math.max(0, e - p.bpm / 60 * GAIN * dt);
      const ok = e > 0.34 && e < 0.78; if (ok) good += dt; need.style.left = `calc(${e * 100}% - 9px)`; need.className = ok ? 'ok' : ''; off += dt * [0, 60, 210, 0][k] * (e > 0.2 ? 1 : 0.35); sol.style.backgroundPositionX = -off + 'px'; run.style.setProperty('--v', [3, 0.6, 0.28, 1.6][k] * (e > 0.2 ? 1 : 2.4) + 's'); root.style.setProperty('--ok', Math.min(1, good / 7));
      beats = beats.filter(b => now - b < 5000); bpm.textContent = beats.length > 2 ? Math.round(60000 * (beats.length - 1) / (beats[beats.length - 1] - beats[0])) : '–';
      if (guide || auto) { gt += dt; if (gt > 60 / p.bpm) { gt = 0; if (auto) beat(); else { gros.classList.remove('guide'); void gros.offsetWidth; gros.classList.add('guide'); } } }
      low = ok ? 0 : low + dt; if (low > 5) { low = 0; api.say(e < 0.4 ? 'Je suis tout essoufflé… mes muscles réclament de l’énergie. Un peu plus vite !' : 'Doucement ! Le cœur s’emballe pour rien.', 'oups'); }
      if (good > 7) { Sound.fx('good'); if (k + 1 < PH.length) load(k + 1); else { over = true; api.say('Tu as trouvé tous les bons rythmes. Un vrai cœur fait ça <b>tout seul</b> !', 'joie'); setTimeout(() => on && api.win(), 2400); } }
    });
    load(0);
    return { stop() { on = false; }, hint(n) { if (n === 1) return 'Regarde le curseur. S’il part à gauche, il faut battre plus vite. S’il part à droite, plus lentement.'; if (n === 2) { guide = true; return 'J’ai allumé un anneau autour du cœur. Touche à chaque fois qu’il s’allume !'; } auto = true; setTimeout(() => { auto = false; }, 6000); return 'Je t’aide à battre pendant quelques secondes. Écoute bien le rythme…'; }, solve() { auto = true; good = 7.1; } };
  }

  /* ---------- Jeu 2 : le voyage ---------- */
  function voyage(root, api, opts) {
    const chasse = opts.chasse; root.classList.add('voyage');
    if (!Gl.ok) { root.innerHTML = '<p class="vide">Ce voyage a besoin de la 3D, que cet appareil ne propose pas.</p>'; return { stop() { }, hint: () => 'Tu peux passer cette épreuve.', solve: api.win }; }
    const T = THREE, { G, M } = Gl, t = (g, c) => G.tint(g, c), at = G.at;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(66, 1, 0.1, 120), R = 4.2, V = new T.Vector3(); scene.add(new T.HemisphereLight('#ffe3d6', '#7a2335', 2.1)); const lamp = new T.PointLight('#fff0dc', 90, 40, 1.7); scene.add(lamp);
    // vaisseau sans fin : la paroi est recalculée autour du joueur selon une route sinueuse
    const path = (s, o) => o.set(Math.sin(s * 0.045) * 7 + Math.sin(s * 0.017) * 9, Math.cos(s * 0.037) * 5, -s), SEG = 46, RAD = 20, geo = new T.CylinderGeometry(1, 1, 1, RAD, SEG, true), pos = geo.attributes.position, wall = new T.MeshStandardMaterial({ color: '#c9444a', roughness: 0.6, side: T.BackSide, flatShading: true }), tube = new T.Mesh(geo, wall); tube.frustumCulled = false; scene.add(tube); scene.fog = new T.Fog('#5b1526', 8, 44); scene.background = new T.Color('#5b1526');
    const TINT = { poumon: ['#e88f9a', '#7a3346'], coeur: ['#d4383f', '#5e0f1f'], muscle: ['#c4574a', '#5a1f22'], cerveau: ['#d99aa8', '#6a3650'] }; const cw = new T.Color('#e88f9a'), cf = new T.Color('#7a3346'), ca = new T.Color();
    function shape(s) { for (let j = 0; j <= SEG; j++) { const q = Math.floor(s) - 4 + j, r = R + Math.sin(q * 0.8) * 0.16; path(q, V); for (let i = 0; i <= RAD; i++) { const a = i / RAD * Math.PI * 2, n = r + Math.sin(i * 5 + q * 1.3) * 0.13 * (i % RAD ? 1 : 1); pos.setXYZ(j * (RAD + 1) + i, V.x + Math.cos(a) * n, V.y + Math.sin(a) * n, V.z); } } for (let j = 0; j <= SEG; j++) { const a = j * (RAD + 1), b = a + RAD; pos.setXYZ(b, pos.getX(a), pos.getY(a), pos.getZ(a)); } pos.needsUpdate = true; geo.computeVertexNormals(); }
    const eyes = y => [-0.24, 0.24].flatMap(x => [t(at(G.ball(0.19, 2), x, y, 0), '#fff')]), cellG = () => G.merge([t(at(G.torus(0.52, 0.33, 26), 0, 0, 0), '#ef4a3c'), t(at(G.cyl(0.5, 0.5, 0.3, 20), 0, 0, 0, Math.PI / 2), '#d23a35')]);
    const me = new T.Group(), body = new T.Mesh(chasse ? t(G.ball(0.85, 5), '#d9cdb4') : cellG(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 })); me.add(body); scene.add(me); const load = new T.Group(); me.add(load); if (chasse) { const p = body.geometry.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); V.multiplyScalar(1 + Math.sin(V.x * 7) * Math.sin(V.y * 7 + 1) * Math.sin(V.z * 7) * 0.16); p.setXYZ(i, V.x, V.y, V.z); V.normalize(); body.geometry.attributes.normal.setXYZ(i, V.x, V.y, V.z); } }
    const bub = new T.MeshStandardMaterial({ color: '#8fe9ff', emissive: '#2aa6d8', emissiveIntensity: 0.8, roughness: 0.1 }), gris = new T.MeshStandardMaterial({ color: '#b9b2c4', emissive: '#4a4458', roughness: 0.3 }), bg = G.ball(0.34, 2), germ = G.merge([t(G.ball(0.42, 1), '#62b866'), ...Array.from({ length: 9 }, (_, i) => t(at(G.cyl(0.05, 0.09, 0.34, 6), 0, 0.5, 0).rotateZ(i * 0.698).rotateY(i * 1.3), '#3f8f4f')), t(at(G.ball(0.13, 1), -0.14, 0.1, 0.35), '#fff'), t(at(G.ball(0.13, 1), 0.14, 0.1, 0.35), '#fff'), t(at(G.ball(0.06, 1), -0.14, 0.1, 0.46), '#123'), t(at(G.ball(0.06, 1), 0.14, 0.1, 0.46), '#123')]);
    const door = new T.MeshStandardMaterial({ color: '#ffd166', emissive: '#c9802a', emissiveIntensity: 0.6 }), dg = new T.TorusGeometry(1.05, 0.13, 8, 26);
    const pals = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(cellG(), M.plastic); m.userData = { s: i * 5 + 8, a: i * 2.4, r: 2.5 + (i % 3) * 0.35, v: 3 + i % 4 }; scene.add(m); return m; });
    let items = [], s = 0, x = 0, y = -0.6, gx = 0, gy = -0.6, speed = chasse ? 13 : 9, boost = 0, got = 0, goal = 0, next = 0, kind = '', stage = 0, wait = false, dead = false, seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const hud = document.createElement('div'); hud.className = 'compte'; root.appendChild(hud); const ask = document.createElement('div'); ask.className = 'choix'; ask.hidden = true; root.appendChild(ask);
    const count = () => { hud.innerHTML = goal ? `<span>${{ o2: 'Oxygène', porte: 'Livraisons', co2: 'Gaz à jeter', germe: 'Microbes' }[kind]}</span>${Array.from({ length: goal }, (_, i) => `<i class="${i < got ? 'on ' + kind : ''}"></i>`).join('')}` : ''; };
    function cargo(n, m) { load.clear(); for (let i = 0; i < n; i++) { const b = new T.Mesh(bg, m), a = i / Math.max(n, 1) * Math.PI * 2; b.scale.setScalar(0.5); b.position.set(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.1); load.add(b); } }
    const collect = (k, n) => { kind = k; goal = n; got = 0; next = s + 24; count(); }, tint = k => { cw.set(TINT[k][0]); cf.set(TINT[k][1]); };
    function choose(q, list) { wait = true; api.say(q, 'pense'); ask.innerHTML = list.map((o, i) => `<button class="btn" data-i="${i}">${o[0]}</button>`).join(''); ask.hidden = false; ask.onclick = e => { const b = e.target.closest('button'); if (!b) return; const o = list[b.dataset.i]; if (o[2]) { ask.hidden = true; wait = false; Sound.fx('good'); boost = 1; o[1](); } else { b.disabled = true; Sound.fx('soft'); api.say(o[1], 'oups'); } }; }
    const P = [
      () => { tint('poumon'); collect('o2', 8); api.say('Te voilà globule rouge, tout près des <b>poumons</b>. Glisse ton doigt pour attraper les bulles d’oxygène.'); },
      () => choose('Plein d’oxygène ! Mais tu ne sais pas nager. Où faut-il passer pour être <b>poussé</b> dans tout le corps ?', [['L’estomac', 'L’estomac s’occupe de la nourriture. Cherche plutôt ce qui pousse le sang… boum, boum.', 0], ['Le cœur', () => step(2), 1]]),
      () => { tint('coeur'); Sound.fx('beat'); api.say('BOUM ! Le cœur te propulse à toute vitesse !', 'oh'); boost = 3; goal = 0; count(); setTimeout(() => !dead && choose('Tout le monde réclame de l’oxygène. À qui le portes-tu ?', [['Au cerveau', () => step(3, 'cerveau'), 1], ['Aux muscles', () => step(3, 'muscle'), 1]]), 4200); },
      o => { tint(o); collect('porte', 5); cargo(8, bub); api.say(o === 'cerveau' ? 'Bon choix ! Le cerveau est petit, mais il consomme un cinquième de l’oxygène. Passe dans les <b>portes dorées</b>.' : 'Bon choix ! Quand tu cours, les muscles en dévorent. Passe dans les <b>portes dorées</b>.', 'joie'); },
      () => { collect('co2', 6); cargo(0); body.material.color.set('#b56a72'); api.say('Livré ! Sans oxygène, tu deviens rouge <b>sombre</b>. Ramasse maintenant le gaz usé, en gris.'); },
      () => choose('Ce gaz, le corps veut s’en débarrasser. Où vas-tu le déposer, en repassant par le cœur ?', [['Aux poumons', () => step(6), 1], ['Aux oreilles', 'Ça ferait de drôles de bulles ! Pense à l’endroit d’où l’air sort du corps.', 0]]),
      () => { tint('poumon'); cargo(0); goal = 0; count(); body.material.color.set('#ffffff'); boost = 2; Sound.fx('win'); api.say('Pfff… expiré ! Tu as fait le tour complet. En vrai, ça prend environ <b>une minute</b>.', 'joie'); setTimeout(() => !dead && api.win(), 4200); },
    ], C = [() => { tint('muscle'); collect('germe', 12); api.say('Alerte, des microbes ! Tu es un <b>globule blanc</b>, un garde du corps. Gobe-les !', 'oh'); }, () => { goal = 0; count(); Sound.fx('win'); api.say('Plus un seul microbe. Merci, garde du corps !', 'joie'); setTimeout(() => !dead && api.win(), 2600); }];
    const step = (n, a) => { stage = n; if (!chasse) api.part(Math.min(n, 5), 6); (chasse ? C : P)[n](a); };
    function spawn() { if (!goal || wait || got + items.filter(i => !i.hit).length >= goal + 3) return; while (next < s + 42) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 2.3, m = kind === 'porte' ? new T.Mesh(dg, door) : kind === 'germe' ? new T.Mesh(germ, M.plastic) : new T.Mesh(bg, kind === 'o2' ? bub : gris); m.userData = { s: next, x: Math.cos(a) * r, y: Math.sin(a) * r, k: kind }; scene.add(m); items.push(m); next += kind === 'porte' ? 15 : kind === 'germe' ? 8 : 7; } }
    const view = {
      scene, camera, resize(w, h) { camera.fov = h > w ? 72 : 56; },
      ou(a, b) { const k = 5.4 / Math.min(Gl.w, Gl.h * 0.7); return [Gl.w / 2 + a / k, Gl.h * 0.48 - b / k]; },
      steer(px, py) { const k = 5.4 / Math.min(Gl.w, Gl.h * 0.7); gx = (px - Gl.w / 2) * k; gy = -(py - Gl.h * 0.48) * k; const d = Math.hypot(gx, gy); if (d > 2.7) { gx *= 2.7 / d; gy *= 2.7 / d; } },
      down(px, py) { view.steer(px, py); }, drag(dx, dy, px, py) { view.steer(px, py); },
      update(dt, time) {
        boost = Math.max(0, boost - dt); const v = (wait ? 4 : speed) * (1 + boost * 0.9); s += v * dt; x += (gx - x) * Math.min(1, dt * 7); y += (gy - y) * Math.min(1, dt * 7); shape(s); wall.color.lerp(cw, dt * 1.5); ca.lerpColors(scene.fog.color, cf, Math.min(1, dt * 1.5)); scene.fog.color.copy(ca); scene.background.copy(ca);
        path(s + 6, V); me.position.set(V.x + x, V.y + y, V.z); body.rotation.set(chasse ? time : Math.sin(time * 1.7) * 0.35 - 0.3, chasse ? time * 0.7 : Math.sin(time * 1.1) * 0.5 + (gx - x) * 0.3, time * 0.5); load.rotation.z = time * 0.6; lamp.position.set(V.x, V.y + 1.5, V.z + 4);
        path(s, V); camera.position.set(V.x + x * 0.45, V.y + y * 0.4 + 0.7, V.z + 0.8); path(s + 11, V); camera.lookAt(V.x + x * 0.2, V.y + y * 0.15 - 0.5, V.z);
        pals.forEach(m => { const u = m.userData; u.s += u.v * dt; if (u.s < s - 2) u.s = s + 40 + u.a; if (u.s > s + 46) u.s -= 44; path(u.s, V); m.position.set(V.x + Math.cos(u.a) * u.r, V.y + Math.sin(u.a) * u.r, V.z); m.rotation.set(time * 0.6 + u.a, time * 0.4, u.a); });
        spawn(); items = items.filter(m => {
          const u = m.userData; if (wait || u.k !== kind || !goal) { scene.remove(m); return false; } path(u.s, V); if (kind === 'germe') { u.x += Math.sin(time * 2 + u.s) * dt * 0.8; } m.position.set(V.x + u.x, V.y + u.y, V.z); if (kind === 'germe') m.rotation.set(0, Math.sin(time * 3 + u.s) * 0.5, Math.sin(time * 4) * 0.3); const near = u.s - (s + 6);
          if (Math.abs(near) < 1 && Math.hypot(u.x - x, u.y - y) < (kind === 'porte' ? 1.25 : 1.3)) { scene.remove(m); got++; count(); Sound.fx(kind === 'porte' ? 'good' : 'bubble'); if (kind === 'o2') cargo(got, bub); if (kind === 'co2') cargo(got, gris); if (kind === 'porte') cargo(Math.round(8 * (1 - got / goal)), bub); if (got >= goal) setTimeout(() => !dead && !wait && step(stage + 1), 500), goal = 0; return false; }
          if (near < -5) { scene.remove(m); return false; } return true;
        });
      },
    };
    Gl.use(view); step(0);
    return { stop() { dead = true; geo.dispose(); }, hint(n) { if (wait) return 'Pense à ce que fait chaque organe. Tu peux essayer, on ne perd jamais rien !'; if (n === 1) return 'Pose ton doigt et garde-le appuyé : le globule le suit.'; speed = 6.5; return n === 2 ? 'J’ai ralenti le courant. Vise à l’avance : mets-toi sur la route de la bulle.' : 'Le courant est calme. Prends ton temps, il en viendra toujours d’autres.'; }, solve() { if (wait) { const b = [...ask.querySelectorAll('button')]; b.forEach(q => !ask.hidden && q.click()); } else if (goal) { goal = 0; step(stage + 1); } }, view, ecran() { V.copy(me.position).project(camera); return [(V.x + 1) / 2 * Gl.w, (1 - V.y) / 2 * Gl.h]; }, doigt: (a, b) => view.ou(a, b), state: () => ({ stage, got, goal, wait, items: items.map(m => m.userData), s, x, y }) };
  }

  const mission = {
    title: 'Mission globule rouge', teinte: ['#a679dd', '#40265f'], format: 'Arcade et rythme', pitch: 'Fais battre un cœur, puis voyage dans le sang, en taille mini.',
    steps: [
      { t: 'dit', l: [['', 'Pose ta main sur ta poitrine, un peu à gauche du milieu. Tu le sens ? Boum, boum.'], ['pense', 'Il ne s’arrête jamais. Mais pourquoi va-t-il plus vite quand tu cours ?'], ['joie', 'Prends sa place ! Je m’occupe de courir.']] },
      { t: 'concept', id: 'pompe', draw: 'pompe', title: 'Ton cœur est une pompe', text: 'Ton cœur est un <b>muscle creux</b>, gros comme ton poing. Chaque fois qu’il se serre, il pousse le sang dans tout ton corps. Le sang apporte aux muscles de l’oxygène et du sucre : c’est leur <b>énergie</b>.' },
      { t: 'jeu', f: coeur, name: 'À toi de battre' },
      { t: 'fait', id: 'coeurs', draw: 'coeurs', title: 'Ton cœur bat 100 000 fois par jour', text: 'Quand tu cours, tes muscles ont besoin de plus d’oxygène. Le cœur accélère pour leur envoyer le sang <b>plus vite</b>.', plus: 'Plus un animal est petit, plus son cœur va vite, en général. Un colibri peut dépasser 1 000 battements par minute. Une baleine bleue qui plonge peut descendre à 2 !' },
      { t: 'dit', l: [['oh', 'Et si on allait voir à l’intérieur ? J’ai une machine à rétrécir.'], ['', 'Tu vas devenir un <b>globule rouge</b> : un livreur d’oxygène. Accroche-toi.']] },
      { t: 'concept', id: 'circuit', draw: 'circuit', title: 'Le sang tourne en rond', text: 'Dans les <b>poumons</b>, le sang prend l’oxygène de l’air. Le <b>cœur</b> l’envoie partout. Le sang revient avec un gaz usé, le dioxyde de carbone. Il le rapporte aux poumons, et tu le souffles. Puis tout recommence !' },
      { t: 'jeu', f: voyage, name: 'Le grand voyage' },
      { t: 'fait', id: 'sang', photo: 'sang', alt: 'Cellules du sang vues au microscope électronique', title: 'Voici de vraies cellules du sang', text: 'Cette photo a été prise avec un microscope très puissant. Les coussins creux sont des <b>globules rouges</b>. Les boules pleines de petits bras sont des globules blancs.', plus: 'Une seule goutte de sang contient des millions de globules rouges. Ton corps en fabrique environ deux millions… par seconde !' },
    ],
    bonus: { f: voyage, opts: { chasse: true }, name: 'Garde du corps', text: 'Deviens un globule blanc et gobe douze microbes.', concept: { id: 'defense', draw: 'defense', title: 'Tes gardes du corps', text: 'Des microbes entrent parfois, par exemple par une égratignure. Les <b>globules blancs</b> les repèrent, et certains les avalent tout entiers. D’autres gardent le souvenir du microbe pour réagir plus vite la prochaine fois : c’est aussi l’idée des <b>vaccins</b>.' } },
    real: { title: 'Compte ton moteur', draw: 'vraiPouls', text: 'Pose deux doigts sur le côté de ton cou, sous la mâchoire. Compte les battements pendant 30 secondes. Fais ensuite 30 sauts, et recompte tout de suite. Devine d’abord : combien de plus ?', answer: 'Multiplie par 2 pour avoir les battements par minute. Au repos, un enfant est souvent entre 70 et 110. Après les sauts, ça monte beaucoup, puis ça redescend en quelques minutes.' },
    asks: [
      ['Pourquoi le sang est-il rouge ?', 'Les globules rouges contiennent du fer, qui accroche l’oxygène. C’est lui qui donne cette couleur. La pieuvre utilise du cuivre à la place : son sang est bleu !'],
      ['Pourquoi les bébés ont plus d’os que les adultes ?', 'Un bébé a près de 300 morceaux d’os, un adulte seulement 206. Aucun ne disparaît : en grandissant, plusieurs se soudent, par exemple ceux du crâne.'],
      ['Que fait le cerveau quand on dort ?', 'Il travaille ! Il trie les souvenirs de la journée et range ce que tu as appris. Bien dormir aide vraiment à retenir.'],
    ],
    quiz: [
      ['pompe', 'Qu’est-ce que le cœur ?', ['Un muscle creux qui pousse le sang', 'Un os tout rond', 'Une réserve d’air'], 'Il se serre et se relâche, toute ta vie.'],
      ['coeurs', 'Pourquoi ton cœur bat-il plus vite quand tu cours ?', ['Tes muscles veulent plus d’oxygène', 'Il a peur', 'Pour faire du bruit'], 'Le sang doit arriver plus vite, comme quand Boulon courait.'],
      ['coeurs', 'Lequel a le cœur qui bat le plus vite ?', ['Le colibri', 'La baleine bleue', 'Toi'], 'En général, plus un animal est petit, plus son cœur va vite.'],
      ['circuit', 'Où le sang prend-il l’oxygène ?', ['Dans les poumons', 'Dans l’estomac', 'Dans les pieds'], 'C’est là que passe l’air que tu respires.'],
      ['circuit', 'Dans le voyage, où fallait-il déposer le gaz usé ?', ['Dans les poumons', 'Dans les oreilles', 'Dans le cerveau'], 'Tu le souffles ensuite dehors, sans y penser.'],
      ['sang', 'À quoi ressemble un globule rouge ?', ['À un coussin creux', 'À une étoile', 'À un petit cube'], 'Tu l’as vu sur la vraie photo.'],
      ['defense', 'Qui attrape les microbes dans ton corps ?', ['Les globules blancs', 'Les globules rouges', 'Les os'], 'Ce sont tes gardes du corps.'],
    ],
  };
  Mondes.add('bio', mission);
})();
