/* La seconde histoire, « Les couleurs inventées » : elle s'ouvre après le chapitre 4 de la première,
   au pied du volcan (réglage FORK de game.js). Elle doit donc se comprendre avant comme après la fin de
   l'histoire 1 : ne pas y montrer Ambroise, ni dire que la Brume devient gentille. Même principe que story.js, avec des niveaux de mélange (règles dans mix.js). */
(function (root) {
  'use strict';
  const S = typeof module !== 'undefined' ? require('./story.js') : root.Story;

  /* b = couleurs à trier, o = couleurs à fabriquer, l = couleurs de b qui ont une étiquette,
     e = flacons vides (2 par défaut), m = couches mystère, v = recettes effacées, à retrouver
     s = énigme choisie pour sa difficulté : à refaire si on change b, o, l ou e
     0 rouge, 1 bleu, 2 jaune, 3 vert, 4 orange, 5 violet, 6 rose, 7 turquoise, 8 marron, 9 citron,
     10 blanc, 11 noir, 12 lilas, 13 menthe, 14 gris perle */
  const CHAPTERS = [
    {
      title: 'Le laboratoire secret', gate: 0, tint: ['#6a4a2c', '#24333a'],
      levels: [{ b: [0, 1, 2, 6], l: [1, 6], e: 1, s: 30000 }, { b: [0, 1, 2], o: [4], s: 30100 }, { b: [0, 1, 2, 7], o: [4], e: 1, s: 30224 }, { b: [0, 1, 2, 6, 7], o: [4], l: [6], e: 0, s: 30355 }, { b: [0, 1, 2, 7, 6, 3], o: [4], e: 1, s: 30408 }],
      intro: [
        'Au pied du volcan, Safran gratte la roche… et une porte s’ouvre ! Derrière, un laboratoire secret d’Ambroise. Un petit nuage tout blanc sort d’un bocal : « Je m’appelle Flocon ! Mon rêve, c’est d’inventer une couleur que personne n’a jamais vue. »',
        'Sur la table, des flacons à étiquette attendent. « Ce sont des commandes », lit Luma. « Chacun n’accepte que la couleur de son étiquette, et il ne la rend plus. »'
      ],
      beats: [
        'Premières commandes remplies ! Un placard s’ouvre et Flocon en sort un drôle de ballon rond : « Et maintenant, le plus amusant. On va mélanger ! »',
        'Rouge et jaune tournent dans le ballon… et voilà de l’orange ! Flocon en fait des bulles de joie.',
        'Safran trempe sa patte dans l’orange. « Pile ma couleur ! » Il laisse des empreintes partout.',
        'Au dos d’une étiquette, Luma lit une signature à l’encre pâle : « É. » Qui passe donc ces commandes ?',
        'La dernière étiquette se décolle toute seule et s’envole par un tunnel, vers une forêt inconnue.'
      ],
      outro: 'Le laboratoire ronronne et bouillonne. « Suivons cette étiquette ! » dit Flocon. « Et emportons le ballon rond : sans lui, pas de mélange ! »'
    },
    {
      title: 'La serre suspendue', gate: 8, tint: ['#2c6a48', '#123028'],
      levels: [{ b: [0, 1, 2, 6], o: [3], e: 1, s: 30501 }, { b: [0, 1, 2, 6, 7], o: [3], e: 1, s: 30647 }, { b: [0, 1, 2, 6], o: [4, 3], e: 1, s: 30702 }, { b: [0, 1, 2, 6], o: [4, 3], e: 0, s: 30805 }, { b: [0, 1, 2, 7, 6], o: [3, 4], e: 0, s: 30932 }],
      intro: [
        'Entre deux grands chênes pend une serre de verre. Ses graines n’attendent qu’un peu de vert pour pousser, mais il n’en reste plus une goutte.',
        '« Du bleu, du jaune, et le ballon fera le reste ! » dit Luma. « Mais ne range pas tout trop vite : certaines couleurs servent encore aux recettes. »'
      ],
      beats: [
        'Une pousse sort de terre, regarde autour d’elle, et salue poliment.',
        'Une fleur s’ouvre en faisant « pop ». Elle sent la tarte aux pommes.',
        'Deux commandes d’un coup ! Flocon note tout sur un bout de brouillard pour ne rien oublier.',
        'Aucun flacon vide au départ… et tu y arrives quand même. Luma n’en revient pas.',
        'Sous une feuille géante, une autre étiquette signée « É. » : « Rendez-vous au marché. »'
      ],
      outro: 'La serre déborde de plantes que personne n’avait jamais vues. L’une d’elles tend une feuille vers la ville : on y entend déjà de la musique.'
    },
    {
      title: 'Le marché des teinturiers', gate: 17, tint: ['#7a4668', '#2c1a38'],
      levels: [{ b: [0, 1, 2, 10, 6], o: [5], e: 1, s: 31068 }, { b: [0, 1, 2, 6], o: [5, 4], e: 0, s: 31177 }, { b: [0, 1, 2, 6, 7], o: [4, 3, 5], e: 0, s: 31278 }, { b: [1, 2, 7, 8], o: [3, 5], e: 0, m: 1, s: 31363 }, { b: [0, 1, 2, 6, 7], o: [4, 5], e: 0, s: 31409 }],
      intro: [
        'Sur la grande place, des centaines de tissus flottent au vent. Mais les teinturiers se grattent la tête : la reine veut du violet, et ils ont perdu la recette.',
        '« Du rouge et du bleu », chuchote Flocon. « Je le sais, je suis tombé dedans quand j’étais petit ! » Tout le marché éclate de rire.'
      ],
      beats: [
        'Le premier foulard violet s’envole. Il se pose sur la tête de la statue du roi.',
        'Une marchande t’offre une brioche. Safran l’a mangée avant que tu dises merci.',
        'Orange, vert, violet : trois commandes à la fois ! Les teinturiers t’applaudissent.',
        '« Une petite ombre est passée », raconte un vendeur. « Elle a demandé si le noir était une couleur. »',
        'Sur le sol, de minuscules traces d’encre noire filent vers la montagne.'
      ],
      outro: 'La reine porte une cape violette et le marché danse. Mais toi, tu regardes les traces d’encre. Qui a si peur qu’on ne l’invite pas ?'
    },
    {
      title: 'Les monts de Nacre', gate: 27, tint: ['#4f7696', '#1b2c48'],
      levels: [{ b: [0, 1, 2, 10, 7], o: [6], e: 1, s: 31548 }, { b: [0, 1, 3, 10], o: [6, 13], e: 0, s: 31620 }, { b: [1, 2, 10, 11, 0], o: [6, 3], e: 0, s: 31709 }, { b: [1, 2, 3, 11, 7], o: [13, 5], e: 1, m: 1, s: 31800 }, { b: [0, 1, 2, 10, 11, 7], o: [6, 4], e: 0, s: 31922 }],
      intro: [
        'Là-haut, tout est blanc : la neige, les sapins, et même les marmottes. « C’est joli », dit Flocon, « mais on se cogne partout ! »',
        'Une marmotte tend une poignée de neige : « Le blanc rend les couleurs plus douces. Avec du rouge, il donne du rose. Avec du vert… essaie donc ! »'
      ],
      beats: [
        'Un nuage rose se forme au-dessus de vous. Il a un goût de fraise.',
        'Vert et blanc : Flocon saute partout ! « Personne n’avait jamais vu ça ! Je l’appelle… menthe ! »',
        'Les marmottes ont maintenant des écharpes de toutes les couleurs. Elles ne se cognent plus.',
        'Dans la neige, quelqu’un a dessiné un soleil tout noir, avec un petit sourire.',
        'Du sommet, vous voyez un phare. Sa lumière clignote comme un appel.'
      ],
      outro: 'La menthe est la première couleur inventée par Flocon. Il en garde une goutte précieuse dans un flacon. « Pour É. », dit-il. « Peut-être que ça lui plaira. »'
    },
    {
      title: 'Le phare des reflets', gate: 38, tint: ['#1f7680', '#0d2a40'],
      levels: [{ b: [0, 1, 2, 6], o: [8], e: 1, s: 32081 }, { b: [1, 2, 6, 10], o: [7, 4], e: 1, s: 22123 }, { b: [0, 2, 11, 10, 1], o: [9, 5], e: 1, s: 22206 }, { b: [0, 1, 2, 10], o: [8, 13, 6], e: 1, s: 22302 }, { b: [0, 1, 2, 11, 6], o: [12, 9], e: 2, m: 1, s: 22432 }],
      intro: [
        'Le gardien du phare se lamente : ses vitraux ont perdu leurs teintes les plus rares. « Celles-là, on ne les fait pas en une seule fois ! »',
        '« Il faut mélanger un mélange », comprend Luma. « Par exemple : d’abord de l’orange, puis de l’orange avec du bleu. Sors la première couleur du ballon avant de continuer. »'
      ],
      beats: [
        'Du marron ! La barque du gardien retrouve sa belle couleur de bois.',
        'Un vitrail turquoise s’allume. Au large, Ondine répond par un grand jet d’eau.',
        'Le citron est si vif que les mouettes mettent des lunettes de soleil.',
        'Trois vitraux d’un coup ! Le gardien pleure de joie dans sa barbe.',
        'Violet et blanc : du lilas ! Le faisceau du phare se pose sur une île couverte de livres.'
      ],
      outro: 'Le phare éclaire la mer de mille reflets. Dans la lumière, une petite ombre détale et disparaît dans une immense bibliothèque.'
    },
    {
      title: 'La bibliothèque effacée', gate: 50, tint: ['#5a4038', '#1c1826'],
      levels: [{ b: [10, 11, 0, 1], o: [14], e: 0, v: 1, s: 22577 }, { b: [10, 11, 1, 2, 0], o: [14, 5], e: 0, v: 1, s: 22670 }, { b: [0, 1, 2, 10, 11], o: [7, 14], e: 1, v: 1, s: 22712 }, { b: [0, 1, 3, 10, 11], o: [14, 6, 13], e: 0, v: 1, m: 1, s: 22847 }, { b: [0, 1, 2, 10, 11, 6], o: [14, 8], e: 1, v: 1, s: 22907 }],
      intro: [
        'Ici dorment toutes les recettes du monde. Mais quelqu’un les a effacées ! À leur place, il n’y a que des points d’interrogation.',
        '« Tu en connais déjà beaucoup », dit Luma. « Pour les autres, essaie dans le ballon : il refuse les mauvais mélanges, tu ne risques rien. »'
      ],
      beats: [
        'Noir et blanc : un gris doux et brillant comme une perle. « On dirait la Brume », murmure Flocon. « Moi, je la trouve belle, cette couleur. »',
        'Une petite voix sort d’entre les livres : « Tu… tu trouves ça beau, toi, le gris ? »',
        'Elle s’appelle Éclipse. C’est une ombre haute comme trois pommes, et c’est elle qui signait « É. ».',
        '« J’ai effacé les recettes parce qu’aucune n’avait besoin de noir », avoue-t-elle. « Je croyais qu’on ne voulait pas de moi. »',
        'Flocon lui tend sa goutte de menthe : « Moi aussi, on me trouvait trop pâle. Viens, on répare tout ensemble ! »'
      ],
      outro: 'Éclipse et Flocon réécrivent les recettes à quatre mains. Sur la première page, en lettres brillantes : « Gris perle : un peu d’ombre, un peu de lumière. »'
    },
    {
      title: 'Le bal des couleurs', gate: 60, tint: ['#6a3f86', '#1c1440'],
      levels: [{ b: [0, 1, 2, 10, 11], o: [12, 9], e: 1, s: 23011 }, { b: [0, 1, 2, 10, 6, 11], o: [13, 8, 5], e: 1, s: 23103 }, { b: [0, 1, 2, 10], o: [12, 9, 14, 6], e: 1, m: 1, s: 23252 }, { b: [0, 1, 2, 10, 6], o: [14, 12, 9], e: 1, v: 1, s: 23311 }, { b: [0, 1, 2, 10, 7], o: [8, 12, 13], e: 1, s: 23403 }],
      intro: [
        'Ce soir, la reine donne un grand bal des couleurs ! Éclipse n’a jamais été invitée nulle part. Elle a peur de tacher le parquet.',
        '« On va préparer les plus belles couleurs du monde », décide Flocon. « Et il y en aura une pour chacun. » Il te tend le ballon rond : « À toi l’honneur ! »'
      ],
      beats: [
        'Les lanternes lilas s’allument. Le parquet brille comme un lac.',
        'Ondine arrive en retard, évidemment, avec un nœud papillon couleur menthe.',
        'Safran invite Éclipse à danser. Ils tournent si vite qu’ils font un tourbillon gris perle.',
        'Tous ceux que tu as aidés sont là : la reine, les teinturiers, le gardien du phare, et même les marmottes en écharpe.',
        'Pour le dernier flacon, Flocon et Éclipse versent ensemble. Tout le monde retient son souffle…'
      ],
      outro: 'Le ciel s’illumine de couleurs qui n’ont pas encore de nom. « C’est à toi de les baptiser », dit Flocon. Éclipse te serre la main très fort : « Personne n’est trop gris pour être aimé. » Garde bien cette phrase, elle te servira en voyage. Bravo, grand maître des mélanges !'
    }
  ];
  CHAPTERS.forEach(c => { c.book = 1; });

  // Rangs de la seconde histoire (elle ajoute 105 étoiles)
  const RANKS = [
    { at: 108, name: 'Apprenti mélangeur' }, { at: 122, name: 'Dompteur de ballons' }, { at: 138, name: 'Marieur de teintes' },
    { at: 156, name: 'Inventeur de nuances' }, { at: 176, name: 'Maître de la palette' }, { at: 198, name: 'Grand maître des mélanges' }
  ];

  /* ---------- Décors (SVG 400 x 220) ---------- */
  const { p, c, r, bottle, tree, shroom, isle, stars } = S.draw;
  const line = (d, col, w, x) => p(d, 'none', Object.assign({ stroke: col, 'stroke-width': w || 2, 'stroke-linecap': 'round' }, x));
  // le ballon rond ; (x, y) = bas du ballon
  const ballon = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-22" r="22" fill="#fff" fill-opacity=".2" stroke="#f6f0dc" stroke-opacity=".8" stroke-width="2"/>`
    + p('M-20 -24 Q0 -18 20 -24 A20 20 0 0 1 -20 -24z', col) + '<path d="M-6 -43V-74H6V-43" fill="#fff" fill-opacity=".2" stroke="#f6f0dc" stroke-opacity=".8" stroke-width="2"/>'
    + '<path d="M-14 -30q3 -8 9 -10" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round" opacity=".8"/>' + r(-15, -3, 30, 6, '#b9822f', 3) + '</g>';
  const cone = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -60V-40L-22 -4Q-23 0 -18 0H18Q23 0 22 -4L6 -40V-60z" fill="#fff" fill-opacity=".2" stroke="#f6f0dc" stroke-opacity=".8" stroke-width="2"/>` + p('M-12 -26H12L21 -4Q21 -1 17 -1H-17Q-21 -1 -21 -4z', col) + r(-8, -21, 16, 12, '#f5e2b4', 2) + '</g>';
  const fir = (x, y, s, col) => r(x - 3 * s, y - 10 * s, 6 * s, 12 * s, '#6b4226') + [0, 1, 2].map(i => p(`M${x - (26 - i * 6) * s} ${y - (8 + i * 17) * s}L${x} ${y - (38 + i * 17) * s}L${x + (26 - i * 6) * s} ${y - (8 + i * 17) * s}z`, col) + p(`M${x - (9 - i * 2) * s} ${y - (28 + i * 17) * s}L${x} ${y - (38 + i * 17) * s}L${x + (9 - i * 2) * s} ${y - (28 + i * 17) * s}z`, '#ffffff')).join('');
  const nuage = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g fill="#fff" fill-opacity=".95"><circle cx="-24" cy="6" r="18"/><circle r="26"/><circle cx="26" cy="5" r="19"/></g><g fill="#443a7c"><circle cx="-8" cy="-2" r="3"/><circle cx="10" cy="-2" r="3"/></g>` + line('M-6 7q7 7 14 0', '#443a7c', 2.5) + '</g>';
  const eclipse = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-20" r="27" fill="#ffe9a8" opacity=".35"/>` + p('M-18 0Q-20 -40 0 -42Q20 -40 18 0q-5 -5 -9 0q-5 -5 -9 0q-5 -5 -9 0q-5 -5 -9 0z', '#2a2540') + '<g fill="#fff6d2"><circle cx="-6" cy="-24" r="4"/><circle cx="7" cy="-24" r="4"/></g>' + line('M-4 -14q4.500 4 9 0', '#fff6d2', 2) + '</g>';
  const lamp = (x, y, col) => line(`M${x} ${y - 14}V${y - 8}`, '#6b3f12', 2) + c(x, y, 8, col) + c(x, y, 16, col, { opacity: 0.25 });
  const HUES = ['#dc2438', '#f5761a', '#f6bd22', '#1f9c4a', '#2360dc', '#7d3fd2', '#f56fbd', '#22bfd6', '#a9efcf', '#c3a0f5'];

  S.SCENES.push(
    // laboratoire
    () => r(0, 0, 400, 220, '#4d5a5e') + [0, 1, 2, 3, 4, 5].map(i => [0, 1, 2, 3, 4, 5, 6].map(j => r(j * 62 - (i % 2) * 30, i * 30, 59, 27, (i + j) % 3 ? '#5a686b' : '#536165', 3)).join('')).join('')
      + p('M150 176V70a50 50 0 0 1 100 0V176z', '#3a2212') + p('M158 176V72a42 42 0 0 1 84 0V176z', '#ffd98a') + p('M158 176V72a42 42 0 0 1 84 0V176z', '#f5a83a', { opacity: 0.35 })
      + r(18, 76, 112, 8, '#6b4226', 3) + bottle(26, 76, '#dc2438') + bottle(62, 76, '#f6bd22') + bottle(98, 76, '#2360dc') + r(272, 76, 112, 8, '#6b4226', 3) + bottle(280, 76, '#f56fbd') + bottle(316, 76, '#22bfd6') + bottle(352, 76, '#1f9c4a')
      + r(0, 172, 400, 48, '#8a5a35') + r(0, 172, 400, 5, '#c98d55') + ballon(200, 174, 1.15, '#f5761a') + cone(90, 174, 1, '#dc2438') + cone(310, 174, 1, '#f6bd22')
      + line('M212 88C240 60 280 96 302 116', '#d9a64c', 5) + [[186, 62, 5], [204, 48, 7], [220, 66, 4]].map(b => c(b[0], b[1], b[2], '#ffc083', { opacity: 0.8 })).join(''),
    // serre
    () => r(0, 0, 400, 220, '#9fe0d0') + c(60, 40, 20, '#fff0a8') + tree(20, 190, 1.7, '#2f9e5b') + tree(384, 190, 1.7, '#278a50')
      + p('M90 176V90Q200 -30 310 90V176z', '#d9fff2', { opacity: 0.55 }) + [90, 134, 178, 222, 266, 310].map((x, i) => line(`M${x} 176V${[90, 58, 41, 41, 58, 90][i]}`, '#8a6a3a', 3)).join('') + line('M90 90Q200 -30 310 90M90 132H310', '#8a6a3a', 4)
      + r(80, 174, 240, 12, '#8a5a35', 4) + line('M110 60L70 0M290 60L330 0', '#6b4226', 3)
      + [[118, '#f56fbd', 60], [160, '#f6bd22', 84], [240, '#7d3fd2', 78], [284, '#f5761a', 54]].map(f => line(`M${f[0]} 174Q${f[0] - 12} ${174 - f[2] / 2} ${f[0]} ${174 - f[2]}`, '#1f9c4a', 4) + [0, 1, 2, 3, 4, 5].map(i => c(f[0] + Math.cos(i * 1.047) * 9, 174 - f[2] + Math.sin(i * 1.047) * 9, 7, f[1])).join('') + c(f[0], 174 - f[2], 5.5, '#fff0a8') + p(`M${f[0]} ${174 - f[2] / 3}q18 -14 24 4q-14 8 -24 -4z`, '#3fb46a')).join('')
      + ballon(200, 174, 1, '#1f9c4a') + p('M0 200 Q200 176 400 200 V220 H0z', '#1f7a4a') + shroom(60, 212, '#dc2438') + shroom(344, 214, '#7d3fd2'),
    // marché
    () => r(0, 0, 400, 220, '#ffd9a0') + c(200, 70, 42, '#fff0c0') + [[0, 60, 70, '#b98a5c'], [66, 40, 60, '#c79a6c'], [270, 46, 62, '#b98a5c'], [330, 66, 70, '#c79a6c']].map(h => r(h[0], h[1], h[2], 150, h[3]) + p(`M${h[0] - 6} ${h[1]}L${h[0] + h[2] / 2} ${h[1] - 34}L${h[0] + h[2] + 6} ${h[1]}z`, '#a5463c') + r(h[0] + h[2] / 2 - 8, h[1] + 22, 16, 22, '#5b3820', 7)).join('')
      + line('M0 34Q200 92 400 30', '#6b4226', 2) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const x = 24 + i * 47, y = 41 + 24 * Math.sin((x / 400) * Math.PI); return p(`M${x} ${y}h30q-4 24 2 46q-16 -8 -32 0q5 -24 0 -46z`, HUES[i]); }).join('')
      + r(0, 184, 400, 36, '#b07c4c') + [[40, '#7d3fd2'], [160, '#1f9c4a'], [280, '#f5761a']].map(q => r(q[0], 158, 84, 36, '#8a5a35', 3) + r(q[0] + 2, 118, 5, 44, '#6b4226') + r(q[0] + 77, 118, 5, 44, '#6b4226') + [0, 1, 2, 3, 4, 5].map(i => p(`M${q[0] - 4 + i * 15.3} 110h15.300v14a7.600 8 0 0 1 -15.300 0z`, i % 2 ? '#fff4dc' : q[1])).join('') + cone(q[0] + 24, 160, 0.55, q[1]) + cone(q[0] + 58, 160, 0.55, q[1])).join(''),
    // monts de Nacre
    () => r(0, 0, 400, 220, '#a8cdec') + c(330, 44, 20, '#fff6d2') + p('M-20 190L80 50L160 150L230 34L330 160L380 90L430 190z', '#8fa9cf') + p('M80 50L52 90L72 84L84 98L98 82L112 90zM230 34L196 90L216 82L232 100L248 80L272 88zM380 90L362 116L378 112L392 122L404 116z', '#ffffff')
      + p('M0 170Q100 130 210 162T400 146V220H0z', '#e6f0fb') + fir(50, 178, 1, '#2d7a5a') + fir(108, 168, 0.7, '#3a8a68') + fir(346, 178, 1.1, '#2d7a5a') + fir(290, 166, 0.7, '#3a8a68')
      + p('M0 196Q200 168 400 196V220H0z', '#ffffff') + nuage(196, 100, 0.9) + p('M150 60q10 -20 30 -12q20 -12 34 4q18 0 14 14h-72q-10 0 -6 -6z', '#f56fbd', { opacity: 0.85 })
      + [[168, '#dc2438'], [226, '#1f9c4a']].map(m => `<g transform="translate(${m[0]} 200)">` + p('M-13 0Q-16 -34 0 -36Q16 -34 13 0z', '#b98a5c') + c(-8, -34, 4, '#8a5f38') + c(8, -34, 4, '#8a5f38') + c(-5, -26, 2, '#222') + c(5, -26, 2, '#222') + r(-13, -19, 26, 7, m[1], 3) + r(4, -14, 7, 14, m[1], 2) + '</g>').join('')
      + '<g fill="#fff">' + Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 83 + 20) % 400}" cy="${(i * 47 + 10) % 170}" r="${1.2 + i % 3 * 0.6}"/>`).join('') + '</g>',
    // phare
    () => r(0, 0, 400, 220, '#2f5f86') + stars + p('M200 58L-20 10V96z', '#fff0a8', { opacity: 0.5 }) + p('M200 58L420 20V104z', '#a9efcf', { opacity: 0.5 })
      + p('M0 150q25 -16 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V220H0z', '#1f7ea0') + isle(200, 176, 74)
      + p('M176 172L184 74H216L224 172z', '#f4ead2') + p('M181 112L183 92H217L219 112zM178 150L180 130H220L222 150z', '#dc2438') + r(178, 68, 44, 8, '#6b4226', 2) + r(186, 44, 28, 26, '#fff0a8', 3) + ['#22bfd6', '#f6bd22', '#c3a0f5', '#b4e645'].map((q, i) => r(187 + i * 7, 46, 5.5, 22, q)).join('') + p('M180 44L200 24L220 44z', '#7d3fd2') + r(193, 154, 14, 20, '#5b3820', 7)
      + p('M282 168H346Q340 188 322 188H302Q288 188 282 168z', '#7c4526') + line('M312 168V128', '#5b3820', 4) + p('M316 130Q344 146 316 162z', '#fff4dc')
      + p('M40 176Q50 140 92 146Q122 150 124 172Q134 172 138 160Q146 172 138 182Q128 192 104 192H60Q42 192 40 176z', '#2b62c9') + c(62, 166, 3.2, '#fff') + c(62, 166, 1.8, '#123') + line('M84 142q-4 -14 -14 -14M84 142q2 -14 14 -14', '#cfe6ff', 3)
      + p('M0 188q25 -14 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V220H0z', '#155f82'),
    // bibliothèque
    () => r(0, 0, 400, 220, '#4a3226') + [0, 1, 2].map(s => [[8, 132], [260, 132]].map(q => r(q[0], 20 + s * 52, q[1], 48, '#2a1a12') + Array.from({ length: 11 }, (_, i) => { const h = 30 + (i * 7 + s * 5) % 13; return r(q[0] + 5 + i * 11.2, 66 + s * 52 - h, 9.6, h, HUES[(i * 3 + s * 4 + (q[0] > 99 ? 2 : 0)) % 10], 1.5); }).join('') + r(q[0] - 4, 66 + s * 52, q[1] + 8, 6, '#8a5a35')).join('')).join('')
      + p('M156 176V74a44 44 0 0 1 88 0V176z', '#1c2348') + c(200, 78, 20, '#fff1c2') + c(209, 72, 18, '#1c2348') + [[172, 60], [226, 108], [182, 120], [232, 66]].map(q => c(q[0], q[1], 1.8, '#fff3c4')).join('')
      + r(0, 178, 400, 42, '#8a5a35') + r(0, 178, 400, 4, '#c98d55') + p('M96 196Q124 182 150 194Q176 182 204 196V210Q176 198 150 208Q124 198 96 210z', '#f5e2b4') + line('M150 195V207M108 198q16 -6 32 1M162 199q16 -6 32 -1', '#8a6a3a', 1.5)
      + eclipse(244, 206, 1.05) + nuage(318, 184, 0.8) + ballon(60, 206, 0.8, '#8d93a3'),
    // bal
    () => r(0, 0, 400, 220, '#2f2560') + stars + HUES.map((h, i) => c(200, 236, 226 - i * 7, 'none', { stroke: h, 'stroke-width': 7, opacity: 0.55 })).join('')
      + [[70, 52], [330, 46], [200, 34]].map((f, k) => Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7, R = 26; return line(`M${f[0] + Math.cos(a) * 9} ${f[1] + Math.sin(a) * 9}L${f[0] + Math.cos(a) * R} ${f[1] + Math.sin(a) * R}`, HUES[(i + k * 3) % 10], 2.5) + c(f[0] + Math.cos(a) * R, f[1] + Math.sin(a) * R, 2.2, '#fff6d2'); }).join('')).join('')
      + p('M0 160Q200 140 400 160V220H0z', '#a8703f') + p('M60 190Q200 164 340 190Q200 214 60 190z', '#e0ad55', { opacity: 0.6 })
      + r(14, 74, 12, 104, '#cdb9dc') + r(374, 74, 12, 104, '#cdb9dc') + line('M20 82Q110 132 200 96T380 82', '#d9a64c', 2) + [[60, 104, '#f56fbd'], [110, 114, '#f6bd22'], [156, 112, '#a9efcf'], [250, 84, '#c3a0f5'], [300, 78, '#f5761a'], [344, 79, '#22bfd6']].map(q => lamp(q[0], q[1] + 10, q[2])).join('')
      + nuage(150, 172, 0.8) + eclipse(212, 196, 1)
      + p('M262 196q-4 -26 16 -26l4 -12 8 9 8 -9 3 14q6 24 -10 26z', '#f27b2c') + c(286, 172, 1.8, '#222') + c(295, 172, 1.8, '#222') + p('M262 196q-30 2 -28 -20q10 12 30 6z', '#f27b2c') + cone(84, 200, 0.7, '#c3a0f5') + ballon(336, 202, 0.75, '#a9efcf')
  );

  S.CHAPTERS.push(...CHAPTERS); S.RANKS.push(...RANKS);
  S.BOOKS = ['Les couleurs perdues', 'Les couleurs inventées'];
})(this);
