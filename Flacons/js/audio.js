/* Musique et bruitages. Les bruitages sont fabriqués par le code : verre, eau, liège, bois.
   Les morceaux de `musics/` sont en si bémol majeur, mi bémol majeur ou sol mineur. Les bruitages n'utilisent que
   si♭, do, ré, fa et sol, qui sonnent juste avec tous. */
(function (root) {
  'use strict';
  const TRACKS = ['Light_Through_Liquid', 'Glass_Tides', 'Liquid_Alignment', 'A_Study_in_Refraction'].map(n => `musics/${n}.mp3`);
  const MUSIC = 0.2, DUCKED = 0.08, EFFECTS = 2.1; // volumes

  const SCALE = [0, 2, 4, 7, 9]; // gamme de cinq notes à partir de si♭
  const note = n => 440 * Math.pow(2, (70 + 12 * Math.floor(n / 5) + SCALE[((n % 5) + 5) % 5] - 69) / 12); // 0 = si♭4
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- Bruitages ----------
     kit(ac) les branche sur un contexte audio, réel ou de test. */
  function kit(ac) {
    const out = ac.createGain(), room = ac.createConvolver(), wet = ac.createGain(), limit = ac.createDynamicsCompressor();
    out.gain.value = EFFECTS; wet.gain.value = 0.3; limit.threshold.value = -12; limit.ratio.value = 6;
    const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // écho d'une pièce en bois, feutré
    const len = Math.floor(ac.sampleRate * 1.6), echo = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = echo.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { y += (Math.random() * 2 - 1 - y) * 0.35; d[i] = y * Math.pow(1 - i / len, 3.2); } }
    room.buffer = echo;
    out.connect(limit); out.connect(room); room.connect(wet); wet.connect(limit); limit.connect(ac.destination);

    // volume qui monte en `a` secondes puis s'éteint en `d`
    function env(t, a, d, vol) {
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
      g.connect(out); return g;
    }
    function osc(type, f, t, a, d, vol, to) {
      const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + a + d);
      o.connect(env(t, a, d, vol)); o.start(t); o.stop(t + a + d + 0.03);
    }
    function hiss(t, a, d, vol, type, f, q) {
      const s = ac.createBufferSource(), b = ac.createBiquadFilter();
      s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q || 1;
      s.connect(b); b.connect(env(t, a, d, vol)); s.start(t, Math.random() * 0.8); s.stop(t + a + d + 0.03);
      return b;
    }
    // verre : une note et ses partiels de cloche, qui s'éteignent plus vite dans l'aigu
    function glass(f, at, vol, dur) {
      const t = ac.currentTime + at; dur = dur || 0.9;
      [[1, 1, 1], [2.32, 0.32, 0.5], [4.25, 0.14, 0.24], [6.63, 0.05, 0.12]].forEach(p => { if (f * p[0] < 14000) osc('sine', f * p[0], t, 0.003, dur * p[2], vol * p[1]); });
      hiss(t, 0.001, 0.014, vol * 0.25, 'highpass', 5000);
    }
    // célesta : plus rond, pour les petites mélodies
    function bell(f, at, vol, dur) {
      const t = ac.currentTime + at;
      osc('sine', f, t, 0.006, dur || 1.1, vol); osc('sine', f * 2, t, 0.004, (dur || 1.1) * 0.55, vol * 0.3); osc('triangle', f * 4, t, 0.002, 0.12, vol * 0.1);
    }
    function woodKnock(at, vol, f) {
      const t = ac.currentTime + at; f = f || 210;
      osc('sine', f, t, 0.002, 0.075, vol, f * 0.72); osc('sine', f * 2.6, t, 0.001, 0.035, vol * 0.35);
      hiss(t, 0.001, 0.02, vol * 0.35, 'bandpass', 1300, 1.2);
    }
    const bubble = (at, vol, f) => osc('sine', f, ac.currentTime + at, 0.006, rand(0.035, 0.075), vol, f * rand(1.5, 2.1));

    return {
      button: () => woodKnock(0, 0.36),
      // plus le flacon est plein, plus il sonne grave
      pick: fill => glass(note(9 - (fill || 0)), 0, 0.12, 0.6),
      drop: () => { woodKnock(0, 0.22, 180); glass(note(5), 0.01, 0.06, 0.3); },
      no: () => { woodKnock(0, 0.2, 150); woodKnock(0.11, 0.16, 130); glass(note(0), 0, 0.05, 0.16); },
      // l'eau monte dans le flacon : le son devient plus aigu, comme en vrai
      pour(secs, from, to) {
        const t = ac.currentTime, d = Math.max(0.25, secs), pitch = v => 420 + v * 210;
        const b = hiss(t, 0.06, d + 0.1, 0.16, 'bandpass', pitch(from), 3.5);
        b.frequency.setValueAtTime(pitch(from), t); b.frequency.linearRampToValueAtTime(pitch(to), t + d);
        hiss(t, 0.05, d, 0.02, 'highpass', 3800);
        for (let x = 0.02; x < d; x += rand(0.022, 0.055)) bubble(x, rand(0.04, 0.11), pitch(from + (to - from) * x / d) * rand(0.75, 1.5));
        for (let i = 0; i < 3; i++) bubble(d + i * 0.06, 0.06 - i * 0.015, pitch(to) * rand(1, 1.5)); // dernières gouttes
      },
      // bouchon puis trois notes, un peu plus haut à chaque flacon terminé
      cork(done) {
        const t = ac.currentTime, up = Math.min(5, Math.max(0, (done || 1) - 1));
        osc('sine', 260, t, 0.002, 0.07, 0.4, 900); hiss(t, 0.001, 0.03, 0.2, 'bandpass', 900, 1.5);
        [0, 2, 3].forEach((n, i) => bell(note(5 + up + n), 0.09 + i * 0.085, 0.13, 1));
        glass(note(13 + up), 0.36, 0.03, 0.9);
      },
      undo: () => { [7, 5].forEach((n, i) => glass(note(n), i * 0.075, 0.08, 0.35)); bubble(0.02, 0.07, 700); bubble(0.09, 0.06, 520); },
      hint: () => [10, 12, 14, 13, 15].forEach((n, i) => bell(note(n), i * 0.065, 0.06, 0.8)), // Luma scintille
      extra: () => { woodKnock(0, 0.24, 170); glass(note(5), 0.015, 0.12, 0.9); glass(note(8), 0.12, 0.07, 0.8); },
      // mélange : ça tourne et ça bulle, puis la nouvelle couleur tinte
      mix() {
        for (let i = 0; i < 9; i++) bubble(i * 0.05, 0.08, 380 + i * 70);
        [0, 3, 5, 7].forEach((n, i) => bell(note(5 + n), 0.22 + i * 0.07, 0.11, 0.9));
        glass(note(15), 0.52, 0.05, 1);
      },
      // feu d'artifice : bouchon et goutte qui file, puis éclat de verre et pluie de paillettes
      rocket: () => { const t = ac.currentTime; osc('sine', 260, t, 0.002, 0.07, 0.22, 900); osc('sine', 380, t + 0.03, 0.12, 0.45, 0.025, 1500); hiss(t, 0.05, 0.5, 0.025, 'bandpass', 2200, 1.5); },
      burst(n) {
        const t = ac.currentTime;
        osc('sine', 150, t, 0.003, 0.2, 0.22, 60); hiss(t, 0.002, 0.28, 0.1, 'lowpass', 1100);
        glass(note(5 + n % 6), 0, 0.09, 0.8);
        for (let i = 0; i < 6; i++) glass(note(10 + Math.floor(rand(0, 8))), 0.1 + i * rand(0.05, 0.1), 0.018, 0.25);
      },
      win(stars, rankUp) {
        [0, 2, 3, 5, 7, 8, 10].forEach((n, i) => bell(note(n), i * 0.085, 0.12, 1.4)); // harpe
        for (let i = 0; i < stars; i++) { glass(note([10, 12, 15][i]), 0.75 + i * 0.2, 0.11, 1.3); woodKnock(0.75 + i * 0.2, 0.08, 240); }
        [-5, 0, 2, 3].forEach(n => osc('sine', note(n), ac.currentTime + 0.7, 0.25, 2.1, 0.055)); // accord doux
        if (rankUp) [5, 7, 8, 10, 12, 13, 15].forEach((n, i) => bell(note(n), 1.6 + i * 0.075, 0.09, 1.5));
      }
    };
  }

  /* ---------- Contexte audio : un téléphone ne l'autorise qu'après un premier toucher ---------- */
  let ac = null, sounds = null, on = { sound: true, music: true };
  const LOCAL = location.protocol === 'file:';
  function wake() {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sounds = kit(ac); }
      if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
    } catch (e) { /* pas de son : tant pis */ }
  }
  function play(name, ...args) {
    if (!on.sound || document.hidden) return;
    wake();
    try { if (sounds) sounds[name](...args); } catch (e) { /* tant pis */ }
  }

  /* ---------- Musique ----------
     Un morceau est téléchargé seulement quand son tour vient, puis gardé par sw.js. */
  const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  let el = null, gain = null, url = '', turn = Math.floor(Math.random() * TRACKS.length), loading = false, failed = -1e9, backT = 0;
  function volume(v, secs) {
    if (!gain) { if (el) el.volume = v; return; }
    const t = ac.currentTime, now = gain.gain.value;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(now, t); gain.gain.linearRampToValueAtTime(v, t + secs);
  }
  function resume() { if (el && url && on.music && !document.hidden) el.play().then(() => volume(MUSIC, 2.5)).catch(() => { /* on réessaie au prochain toucher */ }); }

  async function load() {
    if (loading) return;
    loading = true;
    for (let i = 0; i < TRACKS.length; i++) { // hors connexion : essaie les autres morceaux déjà gardés
      const src = TRACKS[turn++ % TRACKS.length];
      try {
        let next = src;
        if (!LOCAL) { const r = await fetch(src); if (!r.ok) throw 0; next = URL.createObjectURL(await r.blob()); }
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
        url = next; el.src = url; loading = false; volume(0, 0); resume();
        return;
      } catch (e) { /* morceau suivant */ }
    }
    loading = false; failed = performance.now();
  }
  function startMusic() {
    if (!on.music || document.hidden) return;
    wake();
    if (!el) {
      el = new Audio(); el.preload = 'auto';
      el.addEventListener('ended', () => { if (url) { if (on.music) setTimeout(load, 1500); else url = ''; } });
      // Le réglage du volume passe par le contexte audio (iPhone ignore `volume`), sauf en ouvrant le fichier directement
      if (!LOCAL && ac) { gain = ac.createGain(); gain.gain.value = 0; ac.createMediaElementSource(el).connect(gain); gain.connect(ac.destination); }
      el.src = SILENCE; el.play().catch(() => {}); // « débloque » le lecteur pendant le toucher
    }
    if (!url) { if (performance.now() - failed > 30000) load(); } else if (el.paused && !el.ended) resume();
  }
  // Baisse la musique le temps d'une petite mélodie
  function duck(secs) {
    if (!el || !url || el.paused) return;
    volume(DUCKED, 0.25); clearTimeout(backT); backT = setTimeout(() => volume(MUSIC, 1.5), secs * 1000);
  }

  function set(sound, music) {
    on = { sound, music };
    if (!music && el) el.pause();
  }
  for (const e of ['click', 'touchend', 'keydown']) document.addEventListener(e, () => { if (on.sound || on.music) wake(); startMusic(); }, true);
  // Silence complet quand le jeu passe en arrière-plan
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (el) el.pause(); if (ac) ac.suspend().catch(() => {}); }
    else if (ac) { wake(); resume(); }
  });

  root.Sound = { TRACKS, play, set, duck, startMusic, kit, state: () => ({ playing: !!(el && url && !el.paused), track: TRACKS[(turn - 1 + TRACKS.length) % TRACKS.length], time: el ? el.currentTime : 0 }) };
})(this);
