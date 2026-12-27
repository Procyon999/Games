/* Met les indices et les explications en français. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined', D = node ? require('./data.js') : root.Data;
  const COL = 'ABCDEFGHI';
  const b = s => `<b>${s}</b>`;
  const vowel = s => /^[AEIOUYH]/.test(s.normalize('NFD').toUpperCase());
  const que = s => (vowel(s) ? "qu'" : 'que ') + b(s), de = s => (vowel(s) ? "d'" : 'de ') + b(s);
  const un = t => (D.OBJ[t].f ? 'une ' : 'un ') + D.OBJ[t].n;
  const num = ['zéro', 'une', 'deux', 'trois', 'quatre'];
  const line = (w, v) => w === 'row' ? `la ligne ${v + 1}` : `la colonne ${COL[v]}`;
  const cell = (n, c) => COL[c % n] + ((c / n | 0) + 1);

  // « J'étais… »
  const WHERE = {
    room: (z, a) => b(D.ROOMS[z.rooms[a[1]]].at),
    on: (z, a) => `${D.OBJ[a[1]].sit} ${b(un(a[1]))}`,
    near: (z, a) => `à côté d'${b(un(a[1]))}`,
    row: (z, a) => `sur ${b(line('row', a[1]))}`,
    col: (z, a) => `dans ${b(line('col', a[1]))}`,
    corner: () => `dans ${b('un coin')} de ma pièce`,
    free: () => `debout, sur une case ${b('sans objet')}`,
    same: (z, a, q) => `dans la même pièce ${que(q)}`,
    up: (z, a, q) => `${b('plus haut')} sur le plan ${que(q)}`,
    down: (z, a, q) => `${b('plus bas')} sur le plan ${que(q)}`,
    left: (z, a, q) => `${b('plus à gauche')} ${que(q)}`,
    right: (z, a, q) => `${b('plus à droite')} ${que(q)}`,
    dy: (z, a, q) => `exactement ${b(num[Math.abs(a[2])] + (Math.abs(a[2]) > 1 ? ' lignes' : ' ligne') + (a[2] < 0 ? ' plus haut' : ' plus bas'))} ${que(q)}`,
    dx: (z, a, q) => `exactement ${b(num[Math.abs(a[2])] + (Math.abs(a[2]) > 1 ? ' colonnes' : ' colonne') + (a[2] < 0 ? ' plus à gauche' : ' plus à droite'))} ${que(q)}`,
    alone: (z, a, q, g) => `${b(g === 'f' ? 'seule' : 'seul')} dans ma pièce`,
  };
  const SIGN = { m: 'un autre homme', f: 'une autre femme', moustache: 'une moustache', barbe: 'une barbe', lunettes: 'des lunettes', chapeau: 'un chapeau' };
  const FULL = {
    nroom: (z, a) => `Je n'étais pas ${b(D.ROOMS[z.rooms[a[1]]].at)}.`,
    has: (z, a) => `Dans ma pièce, il y avait ${b(un(a[1]))}.`,
    nsame: (z, a, q) => `${b(q)} n'était pas dans ma pièce.`,
    diag: (z, a, q) => `Ma case touchait celle ${de(q)} ${b('par un coin')}.`,
    count: (z, a) => `Nous étions exactement ${b(num[a[1] + 1])} dans ma pièce, moi compris·e.`,
    tag: (z, a, q, g) => a[1] === 'm' || a[1] === 'f' ? `Dans ma pièce, il y avait ${b(a[1] === g ? SIGN[a[1]] : SIGN[a[1]].replace('autre ', ''))}.` : `Dans ma pièce, quelqu'un d'autre avait ${b(SIGN[a[1]])}.`,
  };
  /* Témoignage de p. `names[q]` : comment appeler chacun ; `g` : genre de p. */
  function clue(z, p, names, g) {
    const w = [], f = [];
    const rank = a => ['on', 'free', 'near', 'corner', 'room', 'row', 'col', 'alone'].indexOf(a[0]) + 1 || 9;
    const list = z.clues[p].slice().sort((a, c) => rank(a) - rank(c)), room = list.length > 1 && list[1][0] === 'room'; // « sur une chaise, dans la cuisine »
    list.forEach(a => { const q = typeof a[1] === 'number' ? names[a[1]] : ''; if (WHERE[a[0]]) w.push(WHERE[a[0]](z, a, q, g)); else f.push(FULL[a[0]](z, a, q, g).replace('compris·e', g === 'f' ? 'comprise' : 'compris')); });
    return (w.length ? [`J'étais ${w.join(room ? ', ' : ' et ')}.`] : []).concat(f).join(' ');
  }

  // définitions, montrées à la première apparition d'un indice et dans les règles
  const GLOSSARY = [
    [['near'], 'À côté', "La case juste au-dessus, au-dessous, à gauche ou à droite, dans la même pièce. Pas en diagonale, pas à travers un mur."],
    [['corner'], 'Dans un coin', "Une case dont deux côtés qui se touchent sont des murs."],
    [['free'], 'Sans objet', "Une case vide : ni siège, ni tapis, ni meuble."],
    [['up', 'down', 'left', 'right', 'dy', 'dx'], 'Plus haut, plus à gauche…', "On compare les lignes ou les colonnes du plan, même d'une pièce à l'autre."],
    [['diag'], 'Par un coin', "Les deux cases se touchent en diagonale. Un mur peut passer entre les deux."],
    [['alone', 'count'], 'Seul, à deux, à trois', "On compte tout le monde dans la pièce, la victime aussi."],
    [['has'], 'Il y avait un objet', "L'objet est quelque part dans la pièce, pas forcément à côté."],
    [['tag'], 'Moustache, lunettes…', "Les signes de chacun sont écrits sous son nom. La victime compte aussi."],
  ];
  const TAG = { m: 'homme', f: 'femme', moustache: 'moustache', barbe: 'barbe', lunettes: 'lunettes', chapeau: 'chapeau' };

  /* Explique, étape par étape, pourquoi p est à sa place. */
  function explain(z, steps, p, names) {
    const out = [], v = z.n - 1, say = s => { if (!out.includes(s)) out.push(s); };
    steps.filter(s => s.p === p).forEach(s => {
      const a = s.a || [];
      switch (s.k) {
        case 'clue': say(`Son témoignage laisse ${s.left > 1 ? b(s.left + ' cases') + ' possibles' : b('une seule case') + ' possible'}.`); break;
        case 'seen': say(`${b(names[a[0]])} occupe déjà une ligne et une colonne.`); break;
        case 'line': say(`${b(names[a[0]])} est forcément sur ${b(line(a[1], a[2]))}. Cette place est prise.`); break;
        case 'only': say(`C'est la seule personne qui peut occuper ${b(line(a[0], a[1]))}.`); break;
        case 'rel': say(a[1] ? `Le témoignage ${de(names[a[0]])} parle d'elle ou de lui : des cases ne vont plus.` : `Son témoignage parle ${de(names[a[0]])} : des cases ne vont plus.`); break;
        case 'cell': say(`Sur ${b(line(a[0], a[1]))}, seule ${b(line(a[0] === 'row' ? 'col' : 'row', a[2]))} reste possible. Cela élimine d'autres cases.`); break;
        case 'room': say(a[0] === v ? (p === v ? 'La victime était avec une seule personne : des pièces sont trop pleines, ou trop vides.' : 'La victime était avec une seule personne : comptez qui peut être dans sa pièce.') : `Comptez les personnes dans la pièce ${de(names[a[0]])}.`); break;
        case 'tag': say(`Cherchez qui correspond au signe donné par ${b(names[a[0]])}.`); break;
        case 'group': say(`${a[0].map(q => b(names[q])).join(' et ')} se partagent les mêmes ${a[1] === 'row' ? 'lignes' : 'colonnes'} : personne d'autre ne peut y être.`); break;
        case 'test': say(`Si ${b(names[p])} était en ${b(cell(z.n, a[0]))}, un autre témoignage deviendrait impossible.`); break;
      }
    });
    return out.slice(0, 5);
  }

  const api = { clue, explain, GLOSSARY, TAG, COL, cell, un };
  if (node) module.exports = api; else root.Text = api;
})(this);
