/* Planète des nombres : les quatre missions et leurs textes. Les jeux sont dans nombre.js. */
(function () {
  'use strict';
  const J = typeof module !== 'undefined' ? require('./nombre.js') : JeuxNombre;
  const missions = [{
    title: 'Le marché des nombres', teinte: ['#f7c443', '#4d2c6e'], format: 'Calculer et dessiner', pitch: 'Fabrique le nombre demandé avec ceux que tu as, puis dessine des multiplications.',
    steps: [
      { t: 'dit', l: [['joie', 'Bienvenue sur Numéria ! Ici, on paie avec des nombres.'], ['oups', 'Un marchand me demande 14. Moi, j’ai un 8, un 2 et un 4.'], ['pense', 'Il doit bien y avoir un moyen…']] },
      { t: 'concept', id: 'calculs', draw: 'calculs', title: 'Les nombres se montent et se démontent', text: 'Un même nombre a mille visages : 12, c’est 10 + 2, mais aussi 3 × 4, ou 20 − 8. Quand on sait le <b>démonter</b>, on calcule plus vite. Pour 9 + 7, pense à 10 + 6 !' },
      { t: 'jeu', f: J.compte, name: 'Le compte est bon' },
      { t: 'fait', id: 'zero', draw: 'zero', title: 'Le zéro a dû être inventé', text: 'Les Romains n’avaient pas de chiffre pour dire « rien ». Il y a environ <b>1 500 ans</b>, des savants indiens ont fait du <b>zéro</b> un vrai nombre, avec lequel on peut calculer.', plus: 'Grâce au zéro, dix signes suffisent pour écrire tous les nombres, même les plus gigantesques. Ces chiffres sont venus d’Inde jusqu’en Europe grâce aux savants du monde arabe. C’est pour cela qu’on les appelle les chiffres arabes !' },
      { t: 'dit', l: [['oh', 'Le marchand vend aussi des champs. Il me propose « un champ de 12 cases ».'], ['', 'Mais de quelle <b>forme</b> ? Il y en a plusieurs !']] },
      { t: 'concept', id: 'rectangles', draw: 'rectangles', title: 'Voir une multiplication', text: '3 × 4, c’est <b>3 rangées de 4</b> : un rectangle ! Tourne-le, et tu obtiens 4 × 3. Le nombre de cases n’a pas changé. Voilà pourquoi, dans les tables, tu n’as que la moitié à apprendre.' },
      { t: 'jeu', f: J.rectangles, name: 'Les champs rectangles' },
    ],
    bonus: { f: J.compte2, name: 'Le grand marchandage', text: 'Des nombres plus grands, avec quatre puis cinq jetons.', concept: { id: 'viser', draw: 'viser', title: 'Viser à côté, puis corriger', text: 'Pour atteindre un grand nombre, cherche d’abord une multiplication qui tombe <b>tout près</b>. Il faut 58 ? 6 × 10 = 60, c’est presque ça ! Il ne reste qu’à enlever 2. Les champions du calcul font exactement pareil.' } },
    real: { title: 'Les tables sur les doigts', draw: 'vraiDoigts', text: 'Pour la table de 9, ouvre tes dix doigts. Pour 9 × 4, baisse le 4ᵉ doigt en partant de la gauche. Compte les doigts avant, puis les doigts après : 3 et 6. Essaie avec 9 × 7 !', answer: 'Ça donne 36, puis 63 ! Ça marche parce que 9, c’est 10 moins 1. À chaque fois, on gagne une dizaine et on perd une unité : 9, 18, 27, 36… Et l’addition des deux chiffres fait toujours 9.' },
    asks: [
      ['Quel est le plus grand nombre ?', 'Il n’y en a pas ! Si tu m’en donnes un, je peux toujours ajouter 1. On dit que les nombres sont <b>infinis</b>.'],
      ['Pourquoi compte-t-on de dix en dix ?', 'Sans doute parce qu’on a <b>dix doigts</b>. D’autres peuples comptaient de vingt en vingt, avec les orteils ! Il en reste une trace : « quatre-vingts », c’est quatre fois vingt.'],
      ['Les animaux savent-ils compter ?', 'Un peu ! Des poussins distinguent deux objets de trois, et des lionnes écoutent combien de rivales rugissent avant d’oser s’approcher. Mais compter loin, avec des mots, seuls les humains le font.'],
    ],
    quiz: [
      ['calculs', 'Pour calculer 9 + 7 facilement, à quoi peut-on penser ?', ['10 + 6', '9 × 7', '9 − 7'], 'On prend 1 au 7 pour compléter le 9.'],
      ['zero', 'Où le zéro est-il devenu un vrai nombre ?', ['En Inde', 'À Rome', 'Sur la Lune'], 'Il y a environ 1 500 ans.'],
      ['zero', 'Quel chiffre manquait aux Romains ?', ['Zéro', 'Dix', 'Cinq'], 'Ils avaient V pour cinq et X pour dix, mais rien pour dire « rien ».'],
      ['rectangles', '4 rangées de 6 cases, c’est…', ['4 × 6', '4 + 6', '6 − 4'], 'Cela fait 24 cases.'],
      ['rectangles', 'Avec 7 cases, combien de rectangles différents peut-on faire ?', ['Un seul', 'Trois', 'Sept'], '7 est un nombre premier : il n’y a que 1 × 7.'],
      ['viser', 'Il faut 58. Quel calcul tombe tout près ?', ['6 × 10', '5 + 8', '2 × 10'], '60, puis on enlève 2.'],
    ],
  }, {
    title: 'Le palais des miroirs', format: 'Dessiner et assembler', pitch: 'Termine des dessins avec un miroir, puis pose le sol du palais sans laisser un seul trou.',
    steps: [
      { t: 'dit', l: [['oh', 'Regarde ce palais ! À gauche, tout est décoré. À droite… rien.'], ['', 'L’architecte est parti au milieu du travail. Il a juste laissé un mot : « Le reste est <b>pareil</b>, mais <b>à l’envers</b>. »']] },
      { t: 'concept', id: 'symetrie', draw: 'symetrie', title: 'Le pli magique', text: 'Une figure est <b>symétrique</b> si, en la pliant sur une ligne, les deux côtés se recouvrent parfaitement. Cette ligne s’appelle l’<b>axe</b>. Chaque point et son reflet sont à la <b>même distance</b> de l’axe.' },
      { t: 'jeu', f: J.miroir, name: 'L’autre moitié' },
      { t: 'fait', id: 'flocon', draw: 'flocon', title: 'Tous les flocons ont six branches', text: 'Regarde un flocon de neige à la loupe : il a <b>six branches</b>, qui se ressemblent. C’est parce que l’eau, en gelant, range ses molécules en <b>hexagones</b>.', plus: 'Un Américain, Wilson Bentley, a photographié plus de 5 000 flocons, il y a plus de cent ans. Il n’en a jamais trouvé deux pareils ! Chaque flocon traverse des nuages un peu différents, et grandit à sa façon.' },
      { t: 'dit', l: [['', 'Les murs sont finis. Il reste le <b>sol</b>.'], ['oups', 'J’ai les carreaux, mais ils ont des formes bizarres. Et il ne doit rester aucun trou !']] },
      { t: 'concept', id: 'pavage', draw: 'pavage', title: 'Remplir sans laisser de trou', text: 'Recouvrir une surface sans trou et sans superposer, c’est faire un <b>pavage</b>. On y arrive avec des carrés, des triangles ou des <b>hexagones</b>. Les abeilles l’ont bien compris ! Mais avec des ronds, il reste toujours des trous.' },
      { t: 'jeu', f: J.pavage, name: 'Le sol du palais' },
    ],
    bonus: { f: J.miroir2, name: 'Le kaléidoscope', text: 'Deux miroirs à la fois, et même un miroir en diagonale.', concept: { id: 'kaleido', draw: 'kaleido', title: 'Des miroirs qui se répondent', text: 'Avec deux miroirs, chaque morceau se reflète, et le reflet se reflète aussi ! Un seul petit coin suffit alors pour tout dessiner. C’est le secret du <b>kaléidoscope</b>. Travaille un miroir à la fois.' } },
    real: { title: 'Le flocon en papier', draw: 'vraiFlocon', text: 'Plie une feuille carrée en deux, puis encore en deux, puis en triangle. Découpe des petits morceaux sur les bords, sans couper tout un côté. Devine ce que ça va donner… puis déplie !', answer: 'Chaque pli est un axe de symétrie : un seul coup de ciseaux fait huit trous ! Essaie de prévoir où ils seront avant d’ouvrir. C’est un excellent entraînement pour ton cerveau.' },
    asks: [
      ['Notre visage est-il symétrique ?', 'Presque, mais pas tout à fait ! Un sourcil est souvent plus haut que l’autre. Et à l’intérieur, c’est encore moins symétrique : le cœur penche à gauche, et le foie est à droite.'],
      ['Pourquoi les abeilles font-elles des hexagones ?', 'C’est la forme qui contient le plus de miel avec le <b>moins de cire</b>, sans laisser de trou. Des cercles perdraient de la place, des carrés demanderaient plus de cire.'],
      ['Pourquoi « AMBULANCE » est-il écrit à l’envers sur certains camions ?', 'Pour que les conducteurs le lisent à l’endroit dans leur <b>rétroviseur</b> ! Le miroir retourne le mot une deuxième fois, et tout redevient normal.'],
    ],
    quiz: [
      ['symetrie', 'Comment vérifier qu’une figure est symétrique ?', ['En la pliant sur l’axe', 'En la pesant', 'En la coloriant'], 'Les deux côtés doivent se recouvrir.'],
      ['symetrie', 'Une case est à 2 pas du miroir. Où est son reflet ?', ['À 2 pas, de l’autre côté', 'À 4 pas, du même côté', 'Collé au miroir'], 'Même distance, de l’autre côté.'],
      ['flocon', 'Combien de branches a un flocon de neige ?', ['Six', 'Quatre', 'Dix'], 'À cause de la façon dont l’eau gèle.'],
      ['pavage', 'Avec quelle forme ne peut-on pas paver le sol sans trou ?', ['Des ronds', 'Des carrés', 'Des hexagones'], 'Entre les ronds, il reste toujours des trous.'],
      ['pavage', 'Quel animal construit des hexagones ?', ['L’abeille', 'Le castor', 'L’escargot'], 'Ce sont les alvéoles de la ruche.'],
      ['kaleido', 'Avec deux miroirs en croix, combien de fois voit-on le même coin ?', ['Quatre fois', 'Une fois', 'Cent fois'], 'L’original, et trois reflets.'],
    ],
  }, {
    title: 'La machine secrète', teinte: ['#4fc3b0', '#1d3a5c'], format: 'Raisonner', pitch: 'Une grille à compléter sans deviner, et une machine dont il faut percer la règle.',
    steps: [
      { t: 'dit', l: [['', 'Derrière cette porte, il y a une machine secrète. Mais la serrure est une <b>grille de fruits</b>.'], ['pense', 'J’ai essayé de deviner. Il y a des milliards de possibilités… mauvaise idée.'], ['joie', 'Avec de la <b>logique</b>, on n’a jamais besoin de deviner !']] },
      { t: 'concept', id: 'logique', draw: 'logique', title: 'Ne devine pas, déduis !', text: 'Dans une grille logique, chaque case n’a qu’une seule bonne réponse. Élimine ce qui est <b>impossible</b> : déjà dans la ligne, la colonne ou le bloc. S’il ne reste qu’une possibilité, c’est elle. C’est <b>sûr et certain</b> !' },
      { t: 'jeu', f: J.sudoku, name: 'La serrure aux fruits' },
      { t: 'fait', id: 'gauss', draw: 'gauss', title: 'L’élève qui calculait trop vite', text: 'On raconte qu’un maître a demandé à sa classe d’additionner tous les nombres de 1 à 100. Le petit <b>Carl Gauss</b> a répondu presque aussitôt : <b>5 050</b> !', plus: 'Il avait vu une astuce : 1 + 100 = 101, 2 + 99 = 101, 3 + 98 = 101… Il y a 50 paires, donc 50 × 101 = 5 050. Chercher une bonne idée avant de calculer, c’est ça, faire des mathématiques. Gauss est devenu l’un des plus grands mathématiciens de l’histoire.' },
      { t: 'dit', l: [['oh', 'La porte s’ouvre ! Et voici la machine. Je mets un 3, il sort un 6.'], ['', 'Mais… je mets un 5, il sort un 10. Que fait-elle là-dedans ?']] },
      { t: 'concept', id: 'regle', draw: 'regle', title: 'Trouver la règle cachée', text: 'Un nombre entre, un autre sort, toujours selon la <b>même règle</b>. Pour la découvrir, fais comme les savants : <b>essaie</b>, note les résultats, imagine une règle… puis vérifie qu’elle marche <b>à chaque fois</b>.' },
      { t: 'jeu', f: J.machine, name: 'La machine mystère' },
    ],
    bonus: { f: J.sudoku2, name: 'La grande serrure', text: 'Une grille de six sur six, avec six dessins.', concept: { id: 'croiser', draw: 'croiser', title: 'Croiser les lignes', text: 'Quand une case résiste, change de question. Ne demande plus « que mettre ici ? », mais « <b>où peut aller</b> la fraise dans ce bloc ? » Regarde les lignes et les colonnes qui la contiennent déjà : elles barrent des cases.' } },
    real: { title: 'Devine ma règle', draw: 'vraiRegleSecrete', text: 'Pense à une règle secrète : ajouter 4, doubler, enlever 1… Quelqu’un te dit un nombre, et tu réponds avec ta règle. En combien d’essais trouve-t-il ? Ensuite, échangez !', answer: 'Les règles les plus difficiles ne sont pas toujours avec des calculs. Essaie « le nombre de lettres du mot » : 3 donne 5, car « trois » a cinq lettres. Et 4 donne 6 !' },
    asks: [
      ['Un ordinateur est-il intelligent ?', 'Il suit des règles, très vite et sans se fatiguer. Certains programmes apprennent à partir de millions d’exemples, et le résultat est impressionnant. Mais il ne ressent rien, et il peut se tromper : garde toujours ton esprit critique.'],
      ['Y a-t-il des problèmes que personne n’a résolus ?', 'Oui, beaucoup ! Certains sont si célèbres qu’on offre <b>un million de dollars</b> à qui trouvera la solution. Des enfants peuvent en comprendre la question… mais personne n’a encore la réponse.'],
      ['Qui a inventé le sudoku ?', 'La version moderne vient d’un Américain, Howard Garns, en 1979. Mais c’est au Japon que le jeu a trouvé son nom et son succès, avant de faire le tour du monde.'],
    ],
    quiz: [
      ['logique', 'Dans une grille logique, que faut-il faire ?', ['Éliminer ce qui est impossible', 'Deviner au hasard', 'Remplir très vite'], 'Quand il ne reste qu’une possibilité, c’est la bonne.'],
      ['gauss', 'Comment Gauss a-t-il additionné les nombres de 1 à 100 ?', ['En faisant des paires de 101', 'En comptant sur ses doigts', 'Avec une calculatrice'], '50 paires de 101, cela fait 5 050.'],
      ['regle', 'La machine change 2 en 6 et 3 en 9. Quelle est sa règle ?', ['Multiplier par 3', 'Ajouter 4', 'Ajouter 6'], '2 + 4 font bien 6, mais 3 + 4 font 7 : ça ne marche pas à chaque fois.'],
      ['regle', 'Comment être sûr d’une règle ?', ['On la vérifie sur plusieurs essais', 'On la dit très fort', 'Un seul essai suffit'], 'Un seul exemple peut tromper.'],
      ['croiser', 'Une case résiste. Quelle question peut aider ?', ['Où peut aller la fraise dans ce bloc ?', 'Quelle heure est-il ?', 'Quel fruit est le meilleur ?'], 'Changer de question débloque souvent un problème.'],
    ],
  }, {
    title: 'La pizzeria du hasard', teinte: ['#f4774e', '#5c2a1f'], format: 'Partager et parier', pitch: 'Coupe des pizzas en parts égales, puis découvre que le hasard a ses propres lois.',
    steps: [
      { t: 'dit', l: [['joie', 'Capitaine, j’ai ouvert une pizzeria ! Le premier client veut « trois quarts » de pizza.'], ['oups', 'J’ai compris « trois <b>cars</b> ». J’ai préparé à manger pour cent cinquante personnes.']] },
      { t: 'concept', id: 'fraction', draw: 'fraction', title: 'Une fraction, c’est un partage', text: 'Dans <b>trois quarts</b>, le nombre du <b>bas</b> (4) dit en combien de parts <b>égales</b> on coupe. Celui du <b>haut</b> (3) dit combien on en prend. Plus le nombre du bas est grand, plus les parts sont… petites !' },
      { t: 'jeu', f: J.pizza, name: 'La pizzeria de Boulon' },
      { t: 'fait', id: 'memoire', draw: 'memoire', title: 'Le dé n’a pas de mémoire', text: 'Tu viens de faire trois fois 6. Le prochain lancer a-t-il moins de chances de donner 6 ? <b>Non !</b> Le dé ne se souvient de rien. C’est toujours une chance sur six.', plus: 'Beaucoup de grandes personnes se trompent là-dessus ! Mais si on lance le dé 6 000 fois, on obtient environ 1 000 fois chaque face. On ne peut pas prévoir un lancer, mais on peut prévoir ce que donnent des milliers de lancers.' },
      { t: 'dit', l: [['', 'Pour le dessert, j’ai organisé une <b>tombola</b>. Deux sacs, des boules rouges et blanches.'], ['pense', 'On tire les yeux fermés. Mais… un sac est peut-être meilleur que l’autre ?']] },
      { t: 'concept', id: 'chances', draw: 'chances', title: 'Mesurer la chance', text: 'Une boule rouge parmi deux : <b>1 chance sur 2</b>. Une parmi dix : <b>1 chance sur 10</b>. On ne sait jamais ce qui va sortir, mais on peut savoir ce qui sort <b>le plus souvent</b>. Ce qui compte, c’est la <b>part</b> de rouges.' },
      { t: 'jeu', f: J.hasard, name: 'Les sacs surprises' },
    ],
    bonus: { f: J.pizza2, name: 'Les clients compliqués', text: 'La moitié, plus un quart… Il faut additionner des parts !', concept: { id: 'memepart', draw: 'memepart', title: 'Des fractions qui se déguisent', text: 'Un demi, deux quarts, quatre huitièmes : c’est <b>exactement</b> la même quantité de pizza ! Pour mélanger une moitié et un quart, coupe tout en quarts : deux quarts plus un quart, cela fait trois quarts.' } },
    real: { title: 'La course des dés', draw: 'vraiDes', text: 'Écris les nombres de 2 à 12 sur une feuille. Lance deux dés, additionne-les, et mets une croix à côté du résultat. Avant de commencer, parie : quel nombre aura dix croix le premier ?', answer: 'Souvent, c’est le <b>7</b> ! Il y a six façons de le faire (1 et 6, 2 et 5, 3 et 4, et l’inverse), mais une seule de faire 2 ou 12. Ce n’est pas de la chance, c’est des mathématiques.' },
    asks: [
      ['Peut-on gagner au loto ?', 'C’est possible, mais presque impossible : au loto français, il y a environ <b>1 chance sur 19 millions</b> de trouver tous les bons numéros. C’est comme deviner une seconde choisie au hasard dans sept mois !'],
      ['Comment la météo sait-elle qu’il y a « 70 % de risque de pluie » ?', 'Les ordinateurs calculent plein de futurs possibles à partir du temps d’aujourd’hui. S’il pleut dans 70 futurs sur 100, on annonce 70 %. Ce n’est pas une certitude, c’est une chance mesurée.'],
      ['Qui a inventé la pizza ?', 'On mangeait des galettes garnies il y a déjà des milliers d’années. Mais la pizza à la tomate est née à <b>Naples</b>, en Italie. La tomate, elle, vient d’Amérique : pas de pizza rouge avant le voyage de Christophe Colomb !'],
    ],
    quiz: [
      ['fraction', 'Dans trois quarts, que dit le nombre du bas ?', ['En combien de parts on coupe', 'Combien de parts on prend', 'Le prix de la pizza'], 'Ici, on coupe en 4 parts égales.'],
      ['fraction', 'Quelle part de pizza est la plus grande ?', ['Un demi', 'Un quart', 'Un huitième'], 'Plus on coupe en parts nombreuses, plus elles sont petites.'],
      ['memoire', 'Tu as fait trois 6 de suite. Le prochain lancer…', ['a toujours 1 chance sur 6 de faire 6', 'ne peut plus faire 6', 'fera forcément 6'], 'Le dé n’a pas de mémoire.'],
      ['chances', 'Quel sac donne le plus de chances de tirer une rouge ?', ['3 rouges sur 4 boules', '4 rouges sur 10 boules', '1 rouge sur 4 boules'], 'C’est la part de rouges qui compte, pas leur nombre.'],
      ['memepart', 'Quelle fraction est égale à un demi ?', ['Deux quarts', 'Un quart', 'Deux tiers'], 'Deux parts sur quatre, c’est la moitié.'],
      ['memepart', 'La moitié plus un quart, cela fait…', ['Trois quarts', 'Deux sixièmes', 'Une pizza entière'], 'La moitié, c’est deux quarts. Et un de plus : trois.'],
    ],
  }];
  if (typeof module !== 'undefined') module.exports = missions; else missions.forEach(m => Mondes.add('nombre', m));
})();
