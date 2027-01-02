/* Les mondes, et les textes qui ne dépendent pas d'une mission. Les missions sont dans js/mondes/. */
(function () {
  'use strict';
  // gains : pièce spéciale de chaque défi, dans l'ordre des missions. reserve : pièces gardées pour de futures missions, cachées tant qu'on ne les a pas
  const WORLDS = [
    { id: 'techno', name: 'Turbina', genre: 'Planète des machines et de l’espace', hook: 'Pourquoi la Lune ne nous tombe pas dessus ?', c: '#4aa3e0', d: '#12365c', gains: ['reacteur', 'planete', 'robot', 'helice'], reserve: ['parabole', 'dome', 'engrenage', 'ampoule'] },
    { id: 'bio', name: 'Vivalia', genre: 'Planète du vivant', hook: 'De quoi un arbre est-il fait ? Et toi ?', c: '#62b866', d: '#1b4a38', gains: ['tournesol', 'abeille', 'globule', 'bulles'], reserve: ['arbre', 'fleurs', 'coeur', 'os'] },
    { id: 'enquete', name: 'Énigma', genre: 'Planète des détectives', hook: 'Qui a croqué la comète en sucre ?', c: '#e06a52', d: '#5a2430', gains: ['telescope', 'hublot', 'phare', 'balance'], reserve: ['lampe', 'porte', 'coffret', 'fantome'] },
    { id: 'langue', name: 'Babélia', genre: 'Planète des langues', hook: 'How do you do? Et comment naissent les mots ?', c: '#ef8fb0', d: '#5c2347', gains: ['lettre', 'plume', 'bus', 'perroquet'], reserve: ['livre', 'bulle', 'cabine', 'tasse'] },
    { id: 'nombre', name: 'Numéria', genre: 'Planète des nombres et des formes', hook: 'Peut-on voir une multiplication ?', c: '#a679dd', d: '#40265f', gains: ['boulier', 'spirale', 'cubes', 'pizza'], reserve: ['toupie', 'pyramide', 'infini', 'de'] },
    { id: 'temps', name: 'Chronoterra', genre: 'Planète de l’histoire et de la géographie', hook: 'Qui était là en premier : toi, la tour Eiffel ou le T. rex ?', c: '#efb335', d: '#5b3d17', gains: ['dino', 'globe', 'boussole', 'chateau'], reserve: ['sablier', 'voilier', 'moulin', 'temple'] },
  ];
  // version 2 du jeu : cinq mondes. Chacun est devenu une partie d'une planète : [planète, numéro de sa première mission]
  const ANCIEN = { espace: ['techno', 0], invention: ['techno', 2], plantes: ['bio', 0], corps: ['bio', 2] };
  // 'espace.1.3' devient 'techno.1.3', 'corps.0d' devient 'bio.2d'
  const cle = k => { const p = k.split('.'), a = ANCIEN[p[0]]; return a ? [a[0], p[1].replace(/^\d+/, n => +n + a[1]), ...p.slice(2)].join('.') : k; };
  const Mondes = {
    all: {}, // all[monde] : ses missions, dans l'ordre
    add(id, m) { (this.all[id] = this.all[id] || []).push(m); },
    // jeux à refaire. Si la mission a une `chaine` (son nom), ses jeux sont les étapes d'une même histoire : ils se refont d'affilée.
    jeux(m) { const l = m.steps.map((s, i) => i).filter(i => m.steps[i].t === 'jeu'); return m.chaine ? [{ name: m.chaine, l }] : l.map(i => ({ name: m.steps[i].name, l: [i] })); },
  };

  const INTRO = [
    ['oh', 'Bip ! Quelqu’un ! Enfin quelqu’un !'],
    ['', 'Je m’appelle <b>Boulon</b>. Ici, c’était la station Nébula, pleine de gens qui posaient des questions toute la journée.'],
    ['oups', 'Une tempête d’étoiles l’a éparpillée en mille briques sur six planètes. Il ne reste que cette dalle… et moi.'],
    ['pense', 'Sur chaque planète, il y a des mystères. Je crois que les pièces reviennent quand on commence à comprendre.'],
    ['joie', 'Tu veux bien être capitaine ? Tu choisis où on va, et tu reconstruis la station <b>comme tu veux</b>.'],
  ];
  const CREDITS = [
    ['Station spatiale internationale', 'NASA, équipage de STS-132', 'domaine public'], ['Curiosity sur Mars', 'NASA', 'domaine public'],
    ['Cellules du sang', 'Bruce Wetzel et Harry Schaefer, National Cancer Institute', 'domaine public'], ['Dionée', 'Noah Elhardt', 'CC BY-SA 2.5'],
    ['Koala', 'Diliff', 'CC BY-SA 3.0'], ['Machine d’Anticythère', 'Marsyas', 'CC BY 2.5'],
  ];
  const Data = { WORLDS, ANCIEN, cle, INTRO, CREDITS, world: id => WORLDS.find(w => w.id === id) };
  if (typeof module !== 'undefined') module.exports = { Data, Mondes }; else { window.Data = Data; window.Mondes = Mondes; }
})();
