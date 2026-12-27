// Mesure le générateur : node tools/mesure.js
const L = require('../js/logic.js'), D = require('../js/data.js');
const ids = Object.keys(D.CAST).filter(i => !D.RESERVED.includes(i)), places = Object.keys(D.PLACES);
L.LEVELS.forEach((lv, i) => {
  const t = Date.now(), S = [], T = {}, K = {}; let tries = 0, worst = 0, atoms = 0;
  while (Date.now() - t < 6000 && S.length < 60) {
    const r = L.rng(tries * 7 + 1), place = r.pick(places.filter(p => D.PLACES[p].rooms.length >= lv.k)), who = r.shuffle(ids).slice(0, lv.n);
    const t1 = Date.now(), z = L.attempt({ place, tags: who.map(q => D.person(q).tags) }, lv, tries++);
    worst = Math.max(worst, Date.now() - t1);
    if (z) { S.push(z.score); T[z.tier] = (T[z.tier] || 0) + 1; z.clues.flat().forEach(a => { K[a[0]] = (K[a[0]] || 0) + 1; atoms++; }); }
  }
  S.sort((a, b) => a - b);
  console.log(`palier ${i} n=${lv.n} : ${S.length} énigmes / ${tries} essais, ${((Date.now() - t) / S.length).toFixed(0)} ms chacune, essai le plus long ${worst} ms, score ${S[0]} / ${S[S.length >> 1]} / ${S[S.length - 1]}, déductions ${JSON.stringify(T)}, indices par suspect ${(atoms / S.length / (lv.n - 1)).toFixed(2)}`, JSON.stringify(K));
});
