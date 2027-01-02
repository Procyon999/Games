/* Ambiance musicale inventée en direct, et bruitages accordés avec elle.
   Pour utiliser de vrais morceaux : déposer les MP3 dans musics/ et écrire leurs noms (sans .mp3) dans TRACKS. */
(function () {
  'use strict';
  const TRACKS = [];
  const MUSIC = 0.5, SFX = 0.55;
  // ré majeur pentatonique : toutes les notes vont ensemble
  const SCALE = [0, 2, 4, 7, 9], ROOT = 50;
  const note = n => 440 * Math.pow(2, (ROOT + 12 * Math.floor(n / 5) + SCALE[((n % 5) + 5) % 5] - 69) / 12);
  const MOODS = { // wave : timbre, gap : secondes entre les notes, oct : hauteur, chords : basses
    carte: { wave: 'sine', gap: 0.9, lo: 5, hi: 15, chords: [0, 3, 1, 4] }, techno: { wave: 'sine', gap: 1.1, lo: 7, hi: 17, chords: [0, 4, 3, 1] },
    bio: { wave: 'triangle', gap: 0.6, lo: 6, hi: 14, chords: [0, 1, 3, 1] }, temps: { wave: 'triangle', gap: 0.5, lo: 4, hi: 12, chords: [0, 0, 3, 4] },
    enquete: { wave: 'triangle', gap: 0.75, lo: 2, hi: 9, chords: [4, 3, 4, 1] }, nombre: { wave: 'square', gap: 0.4, lo: 6, hi: 13, chords: [0, 3, 0, 4] },
    langue: { wave: 'sine', gap: 0.55, lo: 6, hi: 14, chords: [0, 1, 4, 3] },
    station: { wave: 'sine', gap: 0.7, lo: 6, hi: 15, chords: [0, 3, 4, 3] },
  };
  let ctx = null, out, music, sfx, echo, opt = { music: true, sound: true }, mood = 'carte', timer = 0, next = 0, step = 0, last = 9, el = null, track = 0;

  function start() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ctx = new C(); out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
      music = ctx.createGain(); sfx = ctx.createGain(); music.connect(out); sfx.connect(out);
      const d = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter(); d.delayTime.value = 0.37; fb.gain.value = 0.42; lp.type = 'lowpass'; lp.frequency.value = 2200;
      echo = ctx.createGain(); echo.gain.value = 0.5; echo.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(music);
      apply(); timer = setInterval(tick, 200);
    }
    if (ctx.state !== 'running') ctx.resume();
    playTrack();
  }
  function apply() { if (!ctx) return; music.gain.setTargetAtTime(opt.music ? MUSIC : 0, ctx.currentTime, 0.2); sfx.gain.setTargetAtTime(opt.sound ? SFX : 0, ctx.currentTime, 0.02); if (el) { if (opt.music && !document.hidden) el.play().catch(() => {}); else el.pause(); } }
  function playTrack() {
    if (!TRACKS.length || el) return;
    el = new Audio(); el.volume = 0.4; const go = () => { el.src = `musics/${TRACKS[track++ % TRACKS.length]}.mp3`; if (opt.music) el.play().catch(() => {}); };
    el.onended = go; go();
  }
  function tone(f, t, dur, vol, wave, dest, to) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = wave || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfx); o.start(t); o.stop(t + dur + 0.05); return g;
  }
  function noise(t, dur, vol, freq, q, type, to) {
    const n = Math.max(1, ctx.sampleRate * dur | 0), b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = type || 'bandpass'; f.Q.value = q || 1; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(sfx); s.start(t);
  }
  // musique : une nappe de basse toutes les 8 notes, une mélodie qui marche au hasard, avec des silences
  function tick() {
    if (!opt.music || TRACKS.length || document.hidden || ctx.state !== 'running') return;
    const m = MOODS[mood] || MOODS.carte; if (next < ctx.currentTime) next = ctx.currentTime + 0.1;
    while (next < ctx.currentTime + 0.5) {
      if (step % 8 === 0) { const c = m.chords[(step / 8 | 0) % m.chords.length], len = m.gap * 8.6; [c - 5, c, c + 2, c + 4].forEach((n, i) => pad(note(n), next, len, i ? 0.035 : 0.075)); }
      if (Math.random() < (step % 2 ? 0.42 : 0.72)) {
        last += Math.round((Math.random() - 0.5) * 5); if (last < m.lo) last = m.lo + 1; if (last > m.hi) last = m.hi - 1;
        const v = m.wave === 'square' ? 0.022 : m.wave === 'triangle' ? 0.06 : 0.075, g = tone(note(last), next, m.gap * 2.4, v * (0.7 + Math.random() * 0.5), m.wave, music); g.connect(echo);
      }
      next += m.gap; step++;
    }
  }
  function pad(f, t, dur, vol) {
    const o = ctx.createOscillator(), p = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = 'sine'; p.type = 'triangle'; o.frequency.value = f; p.frequency.value = f * 1.004; l.type = 'lowpass'; l.frequency.value = 700;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(l); p.connect(l); l.connect(g); g.connect(music); o.start(t); p.start(t); o.stop(t + dur + 0.1); p.stop(t + dur + 0.1);
  }
  const FX = {
    tap: t => tone(note(12), t, 0.09, 0.16, 'triangle'),
    talk: t => { for (let i = 0; i < 3; i++) tone(note(9 + Math.random() * 6 | 0), t + i * 0.07, 0.07, 0.07, 'square'); },
    brick: t => { noise(t, 0.05, 0.5, 2600, 2); tone(190, t, 0.07, 0.35, 'triangle', null, 120); },
    unbrick: t => { noise(t, 0.06, 0.35, 1400, 2); tone(260, t, 0.1, 0.2, 'triangle', null, 420); },
    good: t => [10, 12, 14].forEach((n, i) => tone(note(n), t + i * 0.08, 0.35, 0.2, 'triangle')),
    win: t => [5, 7, 10, 12, 15].forEach((n, i) => { tone(note(n), t + i * 0.1, 0.7, 0.2, 'triangle'); tone(note(n + 5), t + i * 0.1, 0.5, 0.06, 'sine'); }),
    piece: t => { [10, 15, 12, 17, 20].forEach((n, i) => tone(note(n), t + i * 0.07, 0.6, 0.14, 'sine')); noise(t, 0.7, 0.08, 5000, 1, 'highpass'); },
    soft: t => { tone(note(6), t, 0.22, 0.16, 'triangle'); tone(note(4), t + 0.12, 0.3, 0.14, 'triangle'); },
    whoosh: t => noise(t, 0.6, 0.35, 300, 0.8, 'bandpass', 1800),
    launch: t => { noise(t, 0.5, 0.5, 700, 0.7, 'lowpass', 120); tone(150, t, 0.35, 0.3, 'sine', null, 60); },
    thud: t => { noise(t, 0.16, 0.4, 260, 0.8, 'lowpass'); tone(110, t, 0.16, 0.35, 'sine', null, 55); },
    beat: t => { tone(72, t, 0.13, 0.7, 'sine', null, 46); tone(60, t + 0.15, 0.15, 0.5, 'sine', null, 40); },
    bubble: t => tone(note(8 + Math.random() * 7 | 0), t, 0.12, 0.2, 'sine', null, note(17)),
    bip: t => tone(740, t, 0.16, 0.25, 'sine'), biip: t => tone(740, t, 0.5, 0.25, 'sine'),
    clic: t => noise(t, 0.03, 0.5, 3200, 3),
    water: t => { for (let i = 0; i < 4; i++) tone(600 + Math.random() * 500, t + i * 0.06, 0.08, 0.1, 'sine', null, 1400); },
  };
  const Sound = {
    init(o) { opt = o; }, start, apply, mood(m) { mood = m; },
    // lit un texte à voix haute avec la voix de l'appareil, si elle existe ('en-GB', 'fr-FR')
    dire(txt, lang) { const S = window.speechSynthesis; if (!S || !opt.sound) return; try { S.cancel(); const u = new SpeechSynthesisUtterance(txt), v = S.getVoices().filter(q => q.lang.replace('_', '-').startsWith(lang.slice(0, 2))); u.lang = lang; u.rate = 0.82; u.voice = v.find(q => q.localService && q.lang.replace('_', '-') === lang) || v.find(q => q.localService) || null; S.speak(u); } catch (e) { /* pas de voix */ } },
    fx(n) { if (ctx && opt.sound && ctx.state === 'running' && FX[n]) FX[n](ctx.currentTime + 0.005); },
  };
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { ctx.suspend(); if (el) el.pause(); } else { ctx.resume(); apply(); } });
  // iPhone : le son ne démarre qu'après un vrai appui, et peut être coupé par un appel
  ['pointerup', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, () => start(), { passive: true }));
  window.Sound = Sound;
})();
