/* Planète du temps et des cartes : les quatre missions et leurs textes. Les jeux sont dans temps.js. */
(function () {
  'use strict';
  const J = typeof module !== 'undefined' ? require('./temps.js') : JeuxTemps;
  const missions = [{
    title: 'La machine à remonter le temps', format: 'Classer et fouiller', pitch: 'Remets les grands moments du passé dans l’ordre, puis fouille la terre à la recherche d’objets perdus.',
    steps: [
      { t: 'dit', l: [['joie', 'Bienvenue sur Chronoterra ! Ma machine à remonter le temps est prête.'], ['oups', 'Enfin… elle l’était. J’ai éternué sur le tableau de bord, et toutes les dates se sont mélangées.'], ['pense', 'Le T. rex est-il passé avant ou après les châteaux forts ?']] },
      { t: 'concept', id: 'frise', draw: 'frise', title: 'Ranger le temps sur une ligne', text: 'Une <b>frise</b> range les événements dans l’ordre : le plus ancien d’abord, le plus récent à la fin. Pas besoin de connaître toutes les dates ! Il suffit souvent de savoir ce qui s’est passé <b>avant</b> ou <b>après</b>.' },
      { t: 'jeu', f: J.frise, name: 'La frise renversée' },
      { t: 'fait', id: 'cleopatre', draw: 'cleopatre', title: 'Cléopâtre est plus proche de toi', text: 'La reine <b>Cléopâtre</b> a vécu il y a environ 2 000 ans. La grande pyramide, elle, a 4 600 ans. Cléopâtre est donc plus proche <b>des téléphones</b> que de la construction des pyramides !', plus: 'Et si toute l’histoire de la Terre tenait dans une seule journée ? Les dinosaures arriveraient vers 23 heures. Et les humains comme nous, seulement dans les <b>six dernières secondes</b> avant minuit !' },
      { t: 'dit', l: [['', 'Mais comment connaît-on des gens qui n’ont rien écrit ?'], ['oh', 'Par ce qu’ils ont perdu, cassé ou jeté ! Une poubelle préhistorique, c’est un <b>trésor</b>.']] },
      { t: 'concept', id: 'couches', draw: 'couches', title: 'La terre est un livre', text: 'Année après année, la poussière, les feuilles et la boue recouvrent le sol. Les objets perdus s’enfoncent. Alors, plus on creuse <b>profond</b>, plus on remonte <b>loin dans le temps</b>, comme si on tournait les pages à l’envers.' },
      { t: 'jeu', f: J.fouille, name: 'Le chantier de fouilles' },
    ],
    bonus: { f: J.frise2, name: 'La course aux inventions', text: 'De la roue au téléphone : deux grandes frises d’inventions.', concept: { id: 'inventions', draw: 'inventions', title: 'Une invention en cache une autre', text: 'Pas de cinéma sans <b>photographie</b>, pas de Web sans <b>ordinateur</b> ! Pour ranger des inventions, demande-toi de quoi chacune avait besoin pour exister. Et remarque bien : elles arrivent de plus en plus vite.' } },
    real: { title: 'Ta propre frise', draw: 'vraiFrise', text: 'Sur une longue bande de papier, trace un trait par année de ta vie. Note tes grands moments : premier pas, première dent perdue, naissance, déménagement… Demande de l’aide à ta famille pour les débuts.', answer: 'Essaie ensuite avec la vie d’un grand-parent, à la même échelle. Ta frise tiendra dans un petit coin de la sienne ! C’est un très bon moyen de poser plein de questions.' },
    asks: [
      ['Les humains ont-ils connu les dinosaures ?', 'Jamais ! Les derniers grands dinosaures ont disparu il y a 66 millions d’années, bien avant les premiers humains. Mais tu vois leurs cousins tous les jours : les <b>oiseaux</b> descendent de petits dinosaures.'],
      ['Comment sait-on l’âge d’un os ?', 'Les êtres vivants contiennent un peu de <b>carbone 14</b>, qui disparaît lentement après leur mort. En mesurant ce qui reste, on calcule l’âge, jusqu’à environ 50 000 ans. Pour les dinosaures, on date les roches autour.'],
      ['Pourquoi compte-t-on les années à partir de Jésus ?', 'C’est un moine, Denys le Petit, qui a proposé ce départ il y a environ 1 500 ans. D’autres calendriers ont un autre point de départ : le calendrier juif, musulman ou chinois donnent chacun une autre année !'],
    ],
    quiz: [
      ['frise', 'Sur une frise, qu’est-ce qui vient en premier ?', ['Le plus ancien', 'Le plus récent', 'Le plus grand'], 'On avance vers aujourd’hui.'],
      ['frise', 'Qu’est-ce qui est le plus ancien ?', ['La grande pyramide', 'La tour Eiffel', 'Un château fort'], 'Elle a environ 4 600 ans.'],
      ['cleopatre', 'De quoi Cléopâtre était-elle la plus proche dans le temps ?', ['De nous', 'De la construction des pyramides', 'Des dinosaures'], 'Environ 2 000 ans contre 2 500.'],
      ['couches', 'En fouillant, où trouve-t-on en général les objets les plus anciens ?', ['Tout au fond', 'À la surface', 'Dans les arbres'], 'Les couches s’empilent avec le temps.'],
      ['couches', 'Pourquoi une vieille poubelle est-elle un trésor pour les savants ?', ['Elle raconte comment on vivait', 'Elle est en or', 'Elle sent bon'], 'Os, coquilles et pots cassés disent ce qu’on mangeait et utilisait.'],
      ['inventions', 'De quoi le cinéma avait-il besoin pour exister ?', ['De la photographie', 'Du Web', 'De l’avion'], 'Un film, c’est une suite de photos qui défilent très vite.'],
    ],
  }, {
    title: 'Le tour du monde', teinte: ['#4aa3e0', '#123b57'], format: 'Placer et chercher', pitch: 'Pose les continents et les océans à leur place, puis retrouve des animaux et des monuments.',
    steps: [
      { t: 'dit', l: [['oups', 'J’ai lavé ma carte du monde. Elle est très propre. Mais tous les noms sont partis.'], ['', 'Touche les étiquettes : elles savent un peu où elles habitent.']] },
      { t: 'concept', id: 'continents', draw: 'continents', title: 'De grands morceaux de Terre', text: 'Les <b>continents</b> sont d’immenses terres, séparées presque partout par des <b>océans</b>. L’eau recouvre plus des deux tiers de la planète. Vue de l’espace, la Terre est donc surtout… <b>bleue</b> !' },
      { t: 'jeu', f: J.continents, name: 'La carte toute blanche' },
      { t: 'fait', id: 'pangee', draw: 'pangee', title: 'Les continents voyagent', text: 'Regarde l’Afrique et l’Amérique du Sud : on dirait deux pièces de puzzle ! Il y a 250 millions d’années, toutes les terres étaient <b>collées</b>. On appelle ce géant la <b>Pangée</b>.', plus: 'Les continents bougent encore, de quelques centimètres par an : à peu près la vitesse à laquelle poussent tes ongles ! C’est aussi ce qui fait trembler la Terre et grandir les montagnes, comme l’Himalaya.' },
      { t: 'dit', l: [['joie', 'Tout est en place ! On peut partir.'], ['oh', 'J’ai une liste d’amis à saluer : un lama, un panda, un manchot… Tu me guides ?']] },
      { t: 'concept', id: 'cardinaux', draw: 'cardinaux', title: 'Nord, sud, est, ouest', text: 'Pour se repérer, tout le monde utilise les mêmes <b>quatre directions</b>. Sur la plupart des cartes, le <b>nord</b> est en haut, le <b>sud</b> en bas, l’<b>est</b> à droite et l’<b>ouest</b> à gauche. Le Soleil se lève du côté de l’est.' },
      { t: 'jeu', f: J.lieux, name: 'Où habitent-ils ?' },
    ],
    bonus: { f: J.phares, name: 'Les bateaux perdus', text: 'Retrouver cinq bateaux grâce à deux nombres, comme les marins.', concept: { id: 'coordonnees', draw: 'coordonnees', title: 'Une adresse pour chaque point', text: 'Les marins ont tracé des lignes imaginaires. L’<b>équateur</b> coupe la Terre en deux : on compte vers le nord ou vers le sud. Une autre ligne passe par <b>Greenwich</b>, à Londres : on compte vers l’est ou vers l’ouest. Deux nombres suffisent !' } },
    real: { title: 'La Terre est une orange', draw: 'vraiOrange', text: 'Dessine les continents sur une orange, au feutre. Puis épluche-la en un seul morceau, et essaie de l’aplatir sur la table. Que se passe-t-il ?', answer: 'Ça se déchire ! Impossible d’aplatir une boule sans l’abîmer. Toutes les cartes du monde <b>trichent</b> donc un peu. Sur beaucoup d’entre elles, le Groenland paraît aussi grand que l’Afrique. En vrai, l’Afrique est quatorze fois plus grande !' },
    asks: [
      ['Pourquoi fait-il nuit en Australie quand il fait jour ici ?', 'Le Soleil n’éclaire qu’une moitié de la Terre à la fois. Comme elle tourne sur elle-même en 24 heures, chacun passe au soleil à son tour. C’est pour cela qu’il existe des <b>fuseaux horaires</b>.'],
      ['Quel est l’endroit le plus profond de la Terre ?', 'La <b>fosse des Mariannes</b>, dans l’océan Pacifique : presque 11 kilomètres de profondeur ! Si on y posait l’Everest, son sommet serait encore sous l’eau.'],
      ['Pourquoi fait-il froid aux pôles ?', 'Là-bas, le Soleil reste bas et ses rayons arrivent <b>penchés</b> : ils s’étalent et chauffent peu. En plus, la neige blanche renvoie une grande partie de la lumière.'],
    ],
    quiz: [
      ['continents', 'Qu’est-ce qui recouvre la plus grande partie de la Terre ?', ['L’eau', 'Le sable', 'Les villes'], 'Plus des deux tiers de la planète.'],
      ['continents', 'Quel est le plus grand océan ?', ['Le Pacifique', 'L’Atlantique', 'L’océan Indien'], 'Il couvre à lui seul un tiers de la Terre.'],
      ['pangee', 'Comment s’appelle l’ancien continent géant ?', ['La Pangée', 'L’Atlantide', 'La Lune'], 'Toutes les terres étaient collées.'],
      ['pangee', 'À quelle vitesse bougent les continents ?', ['Quelques centimètres par an', 'Un kilomètre par jour', 'Ils ne bougent plus'], 'Comme tes ongles qui poussent !'],
      ['cardinaux', 'Sur la plupart des cartes, où est l’est ?', ['À droite', 'À gauche', 'En haut'], 'Et l’ouest est à gauche.'],
      ['coordonnees', 'Comment s’appelle la ligne qui coupe la Terre en deux, entre le nord et le sud ?', ['L’équateur', 'La frontière', 'L’horizon'], 'Il y fait chaud toute l’année.'],
    ],
  }, {
    title: 'La France en morceaux', teinte: ['#62b866', '#1b4a45'], format: 'Se repérer', pitch: 'Retrouve la place des villes, puis suis une boussole jusqu’au trésor.',
    steps: [
      { t: 'dit', l: [['', 'Rentrons un peu chez nous. Voici la France, avec ses fleuves en bleu.'], ['oups', 'Mais les villes sont tombées de la carte. Lyon est dans ma poche, et Brest sous mon pied.']] },
      { t: 'concept', id: 'hexagone', draw: 'hexagone', title: 'Un pays à six côtés', text: 'On surnomme la France « l’<b>Hexagone</b> », car on peut la dessiner avec six côtés. Trois touchent la mer, trois touchent surtout la terre. Et il ne faut pas oublier la <b>Corse</b>, ni les îles et terres d’<b>outre-mer</b>, très loin d’ici !' },
      { t: 'jeu', f: J.villes, name: 'Les villes tombées' },
      { t: 'fait', id: 'fleuves', draw: 'fleuves', title: 'Pourquoi les villes aiment l’eau', text: 'Paris est sur la <b>Seine</b>, Lyon sur le <b>Rhône</b>, Nantes sur la <b>Loire</b>, Bordeaux sur la <b>Garonne</b>. Ce n’est pas un hasard ! L’eau donnait à boire, faisait tourner les moulins et portait les bateaux.', plus: 'Avant les camions et les trains, transporter du vin ou des pierres par bateau était bien plus facile que par la route. Beaucoup de villes sont nées à l’endroit où l’on pouvait traverser le fleuve : près d’une île ou d’un pont.' },
      { t: 'dit', l: [['oh', 'Regarde ce que j’ai trouvé au fond de ma poche : une <b>carte au trésor</b> !'], ['', 'Il y a des ordres bizarres : « 3 cases vers le nord »… Sors la boussole !']] },
      { t: 'concept', id: 'boussole', draw: 'boussole', title: 'L’aiguille qui montre le nord', text: 'L’aiguille d’une <b>boussole</b> est un petit aimant. Et la Terre se comporte comme un aimant géant ! L’aiguille se tourne donc toujours vers le <b>nord</b>. Quand on connaît le nord, on retrouve toutes les autres directions.' },
      { t: 'jeu', f: J.boussole, name: 'La carte au trésor' },
    ],
    bonus: { f: J.boussole2, name: 'La carte de travers', text: 'Des diagonales, et une carte dont le nord n’est plus en haut.', concept: { id: 'orienter', draw: 'orienter', title: 'Le nord n’est pas toujours en haut', text: 'Le haut d’une carte, c’est juste une <b>habitude</b>. Pour t’en servir dehors, tourne la carte jusqu’à ce que son nord montre le vrai nord. Cherche toujours la <b>rose des vents</b> avant de partir. Entre le nord et l’est se cache le <b>nord-est</b>.' } },
    real: { title: 'La boussole flottante', draw: 'vraiBoussole', text: 'Avec un adulte, frotte une aiguille à coudre trente fois sur un aimant, toujours dans le même sens. Pose-la sur une rondelle de bouchon, dans un bol d’eau. Attends qu’elle ne bouge plus. Tourne le bol : que fait-elle ?', answer: 'Elle revient toujours dans la même direction : nord et sud ! En la frottant, tu l’as transformée en aimant. Il y a environ mille ans, des marins chinois naviguaient déjà avec ce genre d’aiguille.' },
    asks: [
      ['Comment le téléphone sait-il où je suis ?', 'Il écoute des <b>satellites</b>, à 20 000 kilomètres au-dessus de ta tête. Chacun envoie l’heure exacte. En comparant le temps mis par quatre signaux, le téléphone calcule sa position à quelques mètres près !'],
      ['Comment se repérait-on sans boussole ?', 'La nuit, l’<b>étoile Polaire</b> indique toujours le nord. Le jour, le Soleil est au sud à midi, chez nous. Les marins polynésiens, eux, lisaient les vagues, les oiseaux et les étoiles.'],
      ['Quel est le plus long fleuve de France ?', 'La <b>Loire</b> : environ 1 000 kilomètres ! Elle naît dans les montagnes d’Ardèche et finit dans l’océan Atlantique. Elle traverse le pays des grands châteaux.'],
    ],
    quiz: [
      ['hexagone', 'Comment surnomme-t-on la France ?', ['L’Hexagone', 'Le Triangle', 'La Botte'], 'Un hexagone a six côtés. La Botte, c’est l’Italie !'],
      ['hexagone', 'Quelle grande île française est dans la Méditerranée ?', ['La Corse', 'L’Islande', 'Madagascar'], 'Ajaccio est l’une de ses villes.'],
      ['fleuves', 'Quel fleuve traverse Paris ?', ['La Seine', 'Le Rhône', 'La Garonne'], 'Le Rhône passe à Lyon, la Garonne à Bordeaux.'],
      ['fleuves', 'Pourquoi a-t-on construit des villes près des fleuves ?', ['Pour boire, transporter et commercer', 'Pour faire du ski', 'Par hasard'], 'L’eau rendait mille services.'],
      ['boussole', 'Que montre l’aiguille d’une boussole ?', ['Le nord', 'L’heure', 'La ville la plus proche'], 'Elle est attirée par l’aimant géant qu’est la Terre.'],
      ['orienter', 'Que faut-il chercher en premier sur une carte ?', ['Où est le nord', 'La plus jolie couleur', 'Le prix'], 'Le nord n’est pas toujours en haut !'],
    ],
  }, {
    title: 'L’atelier des anciens', teinte: ['#e08a5a', '#4d2a2a'], format: 'Graver et trier', pitch: 'Grave des nombres comme un Romain, puis aide un chevalier perdu à notre époque.',
    steps: [
      { t: 'dit', l: [['oh', 'Une pierre ! Il y a écrit « <b>XII</b> ». Ce n’est pas un mot, ça…'], ['pense', 'Je l’ai déjà vu sur de vieilles horloges. Ce seraient des <b>nombres</b> ?']] },
      { t: 'concept', id: 'romains', draw: 'romains', title: 'Compter avec des lettres', text: 'Les Romains écrivaient les nombres avec des lettres : <b>I</b> vaut 1, <b>V</b> vaut 5, <b>X</b> vaut 10. On les met de la plus grande à la plus petite, et on additionne : XVII, c’est 10 + 5 + 1 + 1, donc 17.' },
      { t: 'jeu', f: J.romains, name: 'Le graveur romain' },
      { t: 'fait', id: 'mots-romains', draw: 'motsromains', title: 'Tu dis du latin tous les jours', text: 'Les Romains parlaient <b>latin</b>, et le français en vient. <b>Lundi</b> est le jour de la Lune, <b>mardi</b> celui de Mars, <b>mercredi</b> celui de Mercure. Et « <b>agenda</b> » veut dire, en latin, « ce qu’il faut faire » !', plus: 'Le mois de juillet porte le nom de <b>Jules</b> César, et août celui de l’empereur <b>Auguste</b>. L’espagnol, l’italien, le portugais et le roumain viennent aussi du latin. Ce sont les langues sœurs du français.' },
      { t: 'dit', l: [['oups', 'Aïe aïe aïe. Ma machine a ramené un <b>chevalier</b> du Moyen Âge dans ma cuisine.'], ['', 'Il a très peur du grille-pain. Aide-moi à trier ce qu’il connaît déjà.']] },
      { t: 'concept', id: 'epoques', draw: 'epoques', title: 'De grandes périodes', text: 'On découpe le passé en grandes périodes. La <b>Préhistoire</b>, avant l’écriture. L’<b>Antiquité</b>, avec les Égyptiens et les Romains. Le <b>Moyen Âge</b> des châteaux forts. Puis les temps modernes, jusqu’à nous.' },
      { t: 'jeu', f: J.epoques, name: 'Le chevalier perdu' },
    ],
    bonus: { f: J.romains2, name: 'Les nombres rusés', text: 'Écrire 4, 9, et même 49 : il faut enlever au lieu d’ajouter.', concept: { id: 'soustraire', draw: 'soustraire', title: 'Une petite lettre devant', text: 'Les Romains évitaient d’écrire quatre fois la même lettre. Ils plaçaient une petite valeur <b>devant</b> une grande, pour l’<b>enlever</b> : IV, c’est 5 − 1, donc 4. IX, c’est 10 − 1, donc 9. Et XL, 50 − 10, donc 40.' } },
    real: { title: 'Le message des grottes', draw: 'vraiMain', text: 'Pose ta main à plat sur une feuille. Mélange un peu de peinture avec de l’eau, trempe une vieille brosse à dents, et gratte-la pour éclabousser tout autour. Retire ta main : que reste-t-il ?', answer: 'Ta main en négatif ! Des humains ont fait exactement ça dans des grottes, il y a plus de <b>30 000 ans</b>, en soufflant de la couleur. On ne sait pas vraiment pourquoi. Peut-être pour dire : « J’étais là. »' },
    asks: [
      ['Comment vivaient les enfants au Moyen Âge ?', 'La plupart aidaient leurs parents aux champs ou à l’atelier, dès 6 ou 7 ans. Peu allaient à l’école. Mais ils jouaient aussi : poupées, billes, toupies et petits chevaliers, on en a retrouvé dans la terre !'],
      ['Qui écrivait avec des dessins ?', 'Les Égyptiens ! Leurs <b>hiéroglyphes</b> mêlaient des dessins-mots et des dessins-sons. Plus personne ne savait les lire, jusqu’à ce que Champollion perce leur secret en 1822.'],
      ['Pourquoi les châteaux forts ont-ils des tours rondes ?', 'Les premières étaient souvent carrées. Mais les <b>tours rondes</b> résistent mieux : les boulets glissent dessus, et il n’y a pas de coin facile à casser ni d’angle où se cacher.'],
    ],
    quiz: [
      ['romains', 'Combien vaut X chez les Romains ?', ['10', '5', '1'], 'V vaut 5, et I vaut 1.'],
      ['romains', 'Quel nombre est gravé : XVI ?', ['16', '14', '61'], '10 + 5 + 1.'],
      ['mots-romains', 'De qui le mois de juillet porte-t-il le nom ?', ['Jules César', 'Louis XIV', 'Un chevalier'], 'Et août vient de l’empereur Auguste.'],
      ['epoques', 'Quelle période vient avant l’invention de l’écriture ?', ['La Préhistoire', 'Le Moyen Âge', 'L’Antiquité'], 'C’est justement ce qui la définit.'],
      ['epoques', 'Qu’est-ce qui existait déjà au Moyen Âge en Europe ?', ['Les moulins', 'Les tomates', 'Les ampoules'], 'La tomate est arrivée d’Amérique après 1492.'],
      ['soustraire', 'Comment un Romain écrit-il souvent 9 ?', ['IX', 'VIIII', 'XI'], '10 − 1. Et XI, c’est 11.'],
    ],
  }];
  if (typeof module !== 'undefined') module.exports = missions; else missions.forEach(m => Mondes.add('temps', m));
})();
