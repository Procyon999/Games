// Affiche les témoignages de l'histoire, pour relecture : node tools/textes.js [numéro d'affaire]
const Z = require('../js/puzzles.js'), D = require('../js/data.js'), T = require('../js/text.js'), S = require('../js/story.js');
const only = +process.argv[2];
Z.forEach((z, i) => {
  if (only && only !== i + 1) return;
  const names = z.who.map(q => D.CAST[q][0]).concat('la victime');
  console.log(`\n${i + 1}. ${S.CHAPTERS[i / 10 | 0].cases[i % 10][0]}`);
  z.who.forEach((q, p) => console.log(`  ${names[p]} : ${T.clue(z, p, names, D.CAST[q][2]).replace(/<\/?b>/g, '')}`));
});
