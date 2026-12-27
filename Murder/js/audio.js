/* Musique et bruitages.
   Pour ajouter des morceaux : déposer les MP3 dans `musics/`, puis écrire leurs noms (sans .mp3) dans TRACKS.
   Ils passent à tour de rôle. Tant que la liste est vide, une ambiance est jouée par le code. */
(function (root) {
  'use strict';
  const TRACKS = ['Quai_de_la_melancolie', 'Midnight_on_the_Riviera', 'Le_dernier_bal_de_minuit', 'Champagne_on_the_Seine'];
  const KEY = -1; // les notes sont écrites en ré mineur, puis décalées : -1 = do# mineur, juste avec des morceaux en mi majeur
  const MUSIC = 0.2, AMBIENT = 0.5, EFFECTS = 0.8, DUCK = 0.35; // volumes

  let ac, master, fx, mus, room, noise, on = { music: true, sound: true }, started = false, timer = 0, el = null, track = Math.floor(Math.random() * TRACKS.length); // un morceau différent d'une fois à l'autre
  const f = m => 440 * Math.pow(2, (m + KEY - 69) / 12), rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];

  function init() {
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return false;
    ac = new AC(); master = ac.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 5; master.connect(ac.destination);
    fx = ac.createGain(); fx.gain.value = EFFECTS; mus = ac.createGain(); mus.gain.value = 0;
    room = ac.createConvolver(); const wet = ac.createGain(); wet.gain.value = 0.5;
    const sr = ac.sampleRate, len = Math.floor(sr * 3.2), ir = ac.createBuffer(2, len, sr); // grande pièce vide, un peu sombre
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < len; i++) { y += (Math.random() * 2 - 1 - y) * 0.3; d[i] = y * Math.pow(1 - i / len, 2.8); } }
    room.buffer = ir; room.connect(wet); wet.connect(master);
    [fx, mus].forEach(g => { g.connect(master); }); 
    noise = ac.createBuffer(1, sr * 2, sr); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return true;
  }

  /* ---------- Briques ---------- out : fx ou mus ; w : part d'écho */
  function env(t, a, d, v, out, w) {
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    g.connect(out); if (w) { const s = ac.createGain(); s.gain.value = w * (out.gain.value || 0.4); g.connect(s); s.connect(room); }
    return g;
  }
  function osc(type, hz, t, a, d, v, out, w, to) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(hz, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + a + d); o.connect(env(t, a, d, v, out, w)); o.start(t); o.stop(t + a + d + 0.05); return o; }
  function hiss(t, a, d, v, type, hz, q, out, w, to) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(hz, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + a + d); b.Q.value = q || 1; s.connect(b); b.connect(env(t, a, d, v, out, w)); s.start(t, Math.random()); s.stop(t + a + d + 0.05); }
  function vibes(m, t, v, out, d) { d = d || 2.6; osc('sine', f(m), t, 0.004, d, v, out, 0.8); osc('sine', f(m) * 4, t, 0.002, d * 0.22, v * 0.22, out, 0.5); osc('sine', f(m) * 9.8, t, 0.001, 0.07, v * 0.08, out); }
  function bass(m, t, v, out) { osc('triangle', f(m) * 1.02, t, 0.008, 1.1, v, out, 0.12, f(m)); osc('sine', f(m), t, 0.01, 1.6, v * 0.9, out); hiss(t, 0.001, 0.03, v * 0.2, 'bandpass', 900, 2, out); }
  function pad(ms, t, d, v, out) { ms.forEach((m, i) => [-4, 5].forEach(c => { const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = f(m); o.detune.value = c + i; b.type = 'lowpass'; b.frequency.setValueAtTime(220, t); b.frequency.linearRampToValueAtTime(620, t + d * 0.5); b.frequency.linearRampToValueAtTime(240, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.linearRampToValueAtTime(0, t + d * 1.1); o.connect(b); b.connect(g); g.connect(out); g.connect(room); o.start(t); o.stop(t + d * 1.1 + 0.05); })); }

  /* ---------- Ambiance de secours ---------- contrebasse, vibraphone, nappe et tic-tac */
  const CHORDS = [[38, [53, 57, 60, 64]], [34, [53, 57, 58, 62]], [43, [53, 58, 62, 65]], [33, [55, 58, 61, 64]], [38, [53, 57, 60, 67]], [41, [52, 57, 60, 64]], [40, [55, 58, 62, 64]], [33, [55, 58, 61, 65]]];
  const BEAT = 60 / 68; let bar = 0, next = 0;
  function schedule() {
    if (!on.music || TRACKS.length || !ac) return;
    while (next < ac.currentTime + 1.2) {
      const [root1, ch] = CHORDS[bar % CHORDS.length], t = next;
      pad([ch[0] - 12, ch[1], ch[2]], t, BEAT * 4, 0.014, mus);
      bass(root1, t, 0.2, mus); if (Math.random() < 0.6) bass(root1 + pick([7, 12, 10]), t + BEAT * 2.5, 0.13, mus); if (Math.random() < 0.3) bass(root1 + 11, t + BEAT * 3.5, 0.1, mus);
      for (let i = 0; i < 4; i++) { hiss(t + i * BEAT, 0.002, 0.03, i % 2 ? 0.02 : 0.012, 'highpass', 6500, 1, mus, 0.2); if (i % 2) hiss(t + i * BEAT + BEAT * 0.02, 0.05, 0.22, 0.012, 'bandpass', 3200, 0.7, mus, 0.2); }
      if (bar % 8 > 1) { const k = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < k; i++) vibes(pick(ch) + 12, t + BEAT * (0.5 + i * pick([0.66, 1, 1.33])), rand(0.03, 0.055), mus); }
      if (bar % 16 === 13) vibes(ch[3] + 24, t + BEAT * 3, 0.025, mus, 4);
      next += BEAT * 4; bar++;
    }
  }
  /* ---------- Morceaux ---------- */
  async function playTrack() {
    if (!TRACKS.length || !on.music) return;
    const url = `musics/${TRACKS[track % TRACKS.length]}.mp3`;
    if (!el) { el = new Audio(); el.addEventListener('ended', () => { track++; playTrack(); }); try { ac.createMediaElementSource(el).connect(mus); } catch (e) { el.volume = MUSIC; } }
    try { const b = await (await fetch(url)).blob(); if (el.src) URL.revokeObjectURL(el.src); el.src = URL.createObjectURL(b); } catch (e) { el.src = url; }
    if (on.music) el.play().catch(() => {});
  }
  const level = () => TRACKS.length ? MUSIC : AMBIENT;
  function fade(v, s) { if (!ac) return; const g = mus.gain; g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(v, ac.currentTime, s || 0.6); }
  function begin() {
    if (!started) { if (!init()) return; started = true; next = ac.currentTime + 0.2; timer = setInterval(schedule, 400); schedule(); playTrack(); fade(on.music ? level() : 0, 1.5); }
    if (ac.state !== 'running') ac.resume();
  }
  function sleep(hidden) { if (!started) return; if (hidden) { ac.suspend(); if (el) el.pause(); } else { ac.resume(); if (el && on.music) el.play().catch(() => {}); } }
  function setMusic(v) { on.music = v; if (!started) return; fade(v ? level() : 0, 0.3); if (v) { next = Math.max(next, ac.currentTime + 0.1); schedule(); if (el) el.play().catch(() => {}); else playTrack(); } else if (el) el.pause(); }
  // baisse la musique pendant un moment fort
  function duck(s) { if (!on.music || !started) return; fade(level() * DUCK, 0.1); mus.gain.setTargetAtTime(level(), ac.currentTime + s, 0.8); }

  /* ---------- Bruitages ---------- */
  const FX = {
    tap: t => { osc('sine', 330, t, 0.002, 0.05, 0.16, fx, 0.1, 240); hiss(t, 0.001, 0.015, 0.06, 'bandpass', 2400, 1, fx); },
    select: t => { osc('sine', f(74), t, 0.003, 0.16, 0.1, fx, 0.5); hiss(t, 0.001, 0.02, 0.05, 'highpass', 4000, 1, fx); },
    place: (t, k) => { osc('sine', 120, t, 0.002, 0.16, 0.5, fx, 0.15, 62); hiss(t, 0.001, 0.05, 0.14, 'lowpass', 900, 1, fx, 0.2); vibes([62, 65, 69, 72, 74, 77, 81, 84, 86][k || 0] || 86, t + 0.05, 0.09, fx, 1.4); },
    lift: t => { hiss(t, 0.02, 0.1, 0.09, 'bandpass', 900, 1.2, fx, 0.1, 2200); },
    pencil: t => { hiss(t, 0.01, 0.05, 0.12, 'bandpass', 3600, 2.5, fx); hiss(t + 0.07, 0.01, 0.07, 0.1, 'bandpass', 3000, 2.5, fx); },
    cross: t => { [0, 0.09].forEach(x => hiss(t + x, 0.008, 0.06, 0.14, 'bandpass', 2600, 2, fx, 0, 1700)); },
    no: t => { osc('triangle', 98, t, 0.004, 0.2, 0.3, fx, 0.2); osc('triangle', 104, t, 0.004, 0.2, 0.22, fx, 0.2); },
    page: t => { hiss(t, 0.06, 0.16, 0.11, 'bandpass', 1500, 0.8, fx, 0.15, 4200); hiss(t + 0.15, 0.01, 0.07, 0.07, 'highpass', 3500, 1, fx); },
    hint: t => [69, 72, 76, 81].forEach((m, i) => vibes(m, t + i * 0.09, 0.09, fx, 1.6)),
    wrong: t => { duck(1.5); [50, 51, 56].forEach(m => osc('sawtooth', f(m), t, 0.02, 0.9, 0.05, fx, 0.7)); osc('sine', 70, t, 0.005, 0.6, 0.45, fx, 0.2, 42); },
    tension: t => { duck(4); [38, 45, 50, 51].forEach((m, i) => osc('sawtooth', f(m), t, 1.3 + i * 0.2, 1.8, 0.028, fx, 0.8)); [0, 0.24, 1.1, 1.34, 2.2, 2.44].forEach(x => osc('sine', 62, t + x, 0.006, 0.2, 0.5, fx, 0.1, 44)); },
    reveal: t => { duck(3.5); osc('sine', 82, t, 0.004, 1.6, 0.6, fx, 0.4, 36); hiss(t, 0.002, 1.1, 0.14, 'lowpass', 2600, 0.7, fx, 0.8, 300); [50, 57, 62, 65, 69].forEach((m, i) => osc('sawtooth', f(m), t + i * 0.012, 0.008, 0.7, 0.045, fx, 0.9)); vibes(81, t + 0.5, 0.09, fx, 3); vibes(77, t + 0.8, 0.08, fx, 3); vibes(74, t + 1.15, 0.1, fx, 4); },
    stamp: t => { osc('sine', 95, t, 0.001, 0.14, 0.7, fx, 0.2, 48); hiss(t, 0.001, 0.05, 0.28, 'lowpass', 1500, 1, fx, 0.3); },
    star: (t, k) => { vibes([74, 77, 81][k || 0], t, 0.13, fx, 2); vibes([81, 84, 86][k || 0], t + 0.06, 0.07, fx, 2); },
    unlock: t => { hiss(t, 0.001, 0.03, 0.25, 'bandpass', 2200, 4, fx, 0.3); osc('square', 180, t + 0.09, 0.001, 0.04, 0.1, fx, 0.3, 120); [62, 69, 74, 77, 81].forEach((m, i) => vibes(m, t + 0.25 + i * 0.1, 0.1, fx, 2.4)); },
  };
  function play(name, k) { if (!on.sound) return; begin(); if (ac && FX[name]) FX[name](ac.currentTime + 0.005, k); }

  root.Sound = { begin, play, sleep, setMusic, setSound: v => { on.sound = v; }, init: o => { on = { music: o.music, sound: o.sound }; }, names: Object.keys(FX) };
})(this);
