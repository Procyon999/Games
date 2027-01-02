/* Les mondes, et les textes qui ne dépendent pas d'une mission. Les missions sont dans js/mondes/. */
(function () {
  'use strict';
  // gains : pièces spéciales, dans l'ordre : mission 1, défi 1, mission 2, défi 2
  const WORLDS = [
    { id: 'espace', name: 'La station spatiale', hook: 'Pourquoi la Lune ne nous tombe pas dessus ?', c: '#4aa3e0', d: '#12365c', gains: ['parabole', 'reacteur', 'dome', 'planete'] },
    { id: 'plantes', name: 'Le labo des plantes', hook: 'De quoi un arbre est-il fait ?', c: '#62b866', d: '#1b4a38', gains: ['arbre', 'tournesol', 'fleurs', 'abeille'] },
    { id: 'corps', name: 'Le labo du corps humain', hook: 'Que se passe-t-il sous ta peau quand tu cours ?', c: '#a679dd', d: '#40265f', gains: ['coeur', 'globule', 'os', 'bulles'] },
    { id: 'enquete', name: 'Le bureau des détectives', hook: 'Qui a croqué la comète en sucre ?', c: '#e06a52', d: '#5a2430', gains: ['lampe', 'telescope', 'porte', 'hublot'] },
    { id: 'invention', name: 'L’atelier des inventeurs', hook: 'Comment faire obéir une machine ?', c: '#efb335', d: '#5b3d17', gains: ['engrenage', 'robot', 'ampoule', 'helice'] },
  ];
  const Mondes = {
    all: {}, // all[monde] : ses missions, dans l'ordre
    add(id, m) { (this.all[id] = this.all[id] || []).push(m); },
    // jeux à refaire. Si la mission a une `chaine` (son nom), ses jeux sont les étapes d'une même histoire : ils se refont d'affilée.
    jeux(m) { const l = m.steps.map((s, i) => i).filter(i => m.steps[i].t === 'jeu'); return m.chaine ? [{ name: m.chaine, l }] : l.map(i => ({ name: m.steps[i].name, l: [i] })); },
  };

  const INTRO = [
    ['oh', 'Bip ! Quelqu’un ! Enfin quelqu’un !'],
    ['', 'Je m’appelle <b>Boulon</b>. Ici, c’était la station Nébula, pleine de gens qui posaient des questions toute la journée.'],
    ['oups', 'Une tempête d’étoiles l’a éparpillée en mille briques sur cinq mondes. Il ne reste que cette dalle… et moi.'],
    ['pense', 'Dans chaque monde, il y a un mystère. Je crois que les pièces reviennent quand on commence à comprendre.'],
    ['joie', 'Tu veux bien être capitaine ? Tu choisis où on va, et tu reconstruis la station <b>comme tu veux</b>.'],
  ];
  const CREDITS = [
    ['Station spatiale internationale', 'NASA, équipage de STS-132', 'domaine public'], ['Curiosity sur Mars', 'NASA', 'domaine public'],
    ['Cellules du sang', 'Bruce Wetzel et Harry Schaefer, National Cancer Institute', 'domaine public'], ['Dionée', 'Noah Elhardt', 'CC BY-SA 2.5'],
    ['Koala', 'Diliff', 'CC BY-SA 3.0'], ['Machine d’Anticythère', 'Marsyas', 'CC BY 2.5'],
  ];
  const Data = { WORLDS, INTRO, CREDITS, world: id => WORLDS.find(w => w.id === id) };
  if (typeof module !== 'undefined') module.exports = { Data, Mondes }; else { window.Data = Data; window.Mondes = Mondes; }
})();
