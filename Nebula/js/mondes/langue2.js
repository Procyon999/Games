/* Planète des langues : les quatre missions et leurs textes. Les jeux sont dans langue.js. */
(function () {
  'use strict';
  const J = typeof module !== 'undefined' ? require('./langue.js') : JeuxLangue;
  const missions = [{
    title: 'L’atelier des mots', format: 'Fabriquer et trier', pitch: 'Colle des morceaux pour fabriquer des mots, puis range-les dans les bonnes boîtes.',
    steps: [
      { t: 'dit', l: [['joie', 'Bienvenue sur Babélia, la planète où les mots poussent !'], ['oups', 'J’ai voulu voir ce qu’il y a dans un mot. Je l’ai dévissé. Puis un autre…'], ['', 'Maintenant, j’ai des morceaux partout. Tu m’aides à les remonter ?']] },
      { t: 'concept', id: 'morceaux', draw: 'morceaux', title: 'Les mots sont des constructions', text: 'Beaucoup de mots se montent comme des briques. Au milieu, le <b>radical</b> porte le sens. Devant, un <b>préfixe</b> peut le changer : <b>re</b>faire. Derrière, un <b>suffixe</b> aussi : chant<b>eur</b>.' },
      { t: 'jeu', f: J.mots, name: 'L’usine à mots' },
      { t: 'fait', id: 'oiseau', draw: 'oiseau', title: 'Le mot qui ne se prononce pas', text: 'Regarde bien le mot <b>oiseau</b>. On n’entend ni le O, ni le I, ni le S, ni le E, ni le A, ni le U : aucune lettre ne fait son bruit habituel ! On dit « wazo ».', plus: 'En français, les lettres travaillent souvent en équipe : « oi » fait « wa », « eau » fait « o », et un « s » entre deux voyelles fait « z ». Ce n’est pas de la magie, c’est du travail de groupe !' },
      { t: 'dit', l: [['oh', 'Les mots sont réparés ! Mais ils courent dans tous les sens.'], ['', 'Chaque mot a un <b>métier</b> dans la phrase. Il faut les ranger par métier.']] },
      { t: 'concept', id: 'metiers', draw: 'metiers', title: 'Chaque mot a un métier', text: 'Le <b>nom</b> désigne une chose ou un être : un robot. Le <b>verbe</b> dit ce qu’il fait : il danse. L’<b>adjectif</b> dit comment il est : il est petit. Avec les trois, tu peux raconter presque tout !' },
      { t: 'jeu', f: J.natures, name: 'La gare de tri' },
    ],
    bonus: { f: J.double, name: 'Les mots à deux métiers', text: 'Des mots farceurs, qui changent de métier selon la phrase.', concept: { id: 'contexte', draw: 'contexte', title: 'La phrase décide', text: 'Certains mots ont deux métiers. Dans « la <b>ferme</b> », c’est un nom. Dans « il <b>ferme</b> la porte », c’est un verbe ! Pour savoir, regarde les voisins, ou mets la phrase au passé : seul le verbe change.' } },
    real: { title: 'Le mot-valise', draw: 'vraiValise', text: 'Choisis deux animaux et colle leurs noms : un éléphant et un perroquet font un « éléphoquet ». Dessine-le, puis écris sa définition comme dans un vrai dictionnaire.', answer: 'De vrais mots sont nés comme ça ! « Informatique » vient d’« information » et « automatique ». Et en anglais, « brunch » mélange « breakfast » et « lunch ».' },
    asks: [
      ['Quel est le plus long mot du dictionnaire ?', 'On cite souvent « anticonstitutionnellement » : 25 lettres ! C’est une vraie construction, avec un préfixe (anti-) et des suffixes (-elle, -ment). Les scientifiques fabriquent des mots encore plus longs pour nommer des molécules.'],
      ['Qui invente les nouveaux mots ?', 'Tout le monde ! Quand beaucoup de gens utilisent un mot nouveau, les dictionnaires finissent par l’ajouter. Chaque année, plus de cent mots, expressions ou nouveaux sens entrent dans les grands dictionnaires.'],
      ['Y a-t-il des mots qui se lisent dans les deux sens ?', 'Oui, ce sont des <b>palindromes</b> : radar, kayak, été, rêver. Il existe même des phrases, comme « Ésope reste ici et se repose », si on oublie les accents et les espaces.'],
    ],
    quiz: [
      ['morceaux', 'Que veut dire le petit morceau « re- » dans « refaire » ?', ['À nouveau', 'Jamais', 'Très vite'], 'Refaire, relire, remonter : on recommence.'],
      ['morceaux', 'Comment s’appelle le morceau qui porte le sens, au cœur du mot ?', ['Le radical', 'Le point', 'La majuscule'], 'Dans « chanteur », c’est « chant ».'],
      ['oiseau', 'Pourquoi le mot « oiseau » est-il étonnant ?', ['Aucune lettre n’y fait son bruit habituel', 'Il n’a pas de voyelle', 'Il est anglais'], 'Les lettres y travaillent toutes en équipe.'],
      ['metiers', 'Quel est le métier du mot « danser » ?', ['Verbe', 'Nom', 'Adjectif'], 'Il dit ce qu’on fait.'],
      ['metiers', 'Dans « une fusée rapide », quel mot est l’adjectif ?', ['rapide', 'fusée', 'une'], 'Il dit comment est la fusée.'],
      ['contexte', 'Dans « Papa vide le sac », quel est le métier de « vide » ?', ['Verbe', 'Nom', 'Adjectif'], 'Hier, papa vidait le sac : le mot change, c’est un verbe.'],
    ],
  }, {
    title: 'La phrase en panne', format: 'Ordonner et accorder', pitch: 'Des phrases sont tombées en panne. Remets-les en ordre, puis accorde tous les mots ensemble.',
    steps: [
      { t: 'dit', l: [['oups', 'Aïe. J’ai reçu un message : « lit dort. Le chat sur le ».'], ['pense', 'Tous les mots sont là. Alors pourquoi je ne comprends rien ?']] },
      { t: 'concept', id: 'phrase', draw: 'phrase', title: 'L’ordre change tout', text: '« Le chien mord le facteur » et « Le facteur mord le chien » ont les mêmes mots. Mais ce n’est pas la même histoire ! Une phrase commence par une <b>majuscule</b>, finit par un <b>point</b>, et ses mots suivent un <b>ordre</b>.' },
      { t: 'jeu', f: J.phrases, name: 'Les phrases renversées' },
      { t: 'fait', id: 'voyageurs', draw: 'voyageurs', title: 'Des mots venus de très loin', text: 'Le mot <b>chocolat</b> vient du Mexique, <b>sucre</b> a voyagé par l’arabe, <b>kangourou</b> vient d’Australie. Et <b>robot</b> est né en 1920, dans une pièce de théâtre tchèque !', plus: 'Les mots voyagent avec les marchands, les marins et les livres. Quand on découvre une chose nouvelle, on garde souvent le nom que lui donnaient les gens du pays. Et des mots français sont partis ailleurs : en anglais, on dit « ballet » et « restaurant » !' },
      { t: 'dit', l: [['', 'Les mots sont dans l’ordre. Mais écoute : « Les petit robot danse ». Ça grince, non ?'], ['joie', 'Dans une phrase, les mots doivent se mettre d’<b>accord</b>.']] },
      { t: 'concept', id: 'accord', draw: 'accord', title: 'Des mots qui se mettent d’accord', text: 'Quand le nom passe au <b>pluriel</b>, toute l’équipe suit : le petit robot danse, le<b>s</b> petit<b>s</b> robot<b>s</b> danse<b>nt</b>. Pareil au <b>féminin</b> : un grand voisin, une grand<b>e</b> voisin<b>e</b>.' },
      { t: 'jeu', f: J.accords, name: 'Tous d’accord !' },
    ],
    bonus: { f: J.sons, name: 'Les mots jumeaux', text: 'Ils se prononcent pareil, mais ne s’écrivent pas pareil.', concept: { id: 'homophones', draw: 'homophones', title: 'Le truc du remplacement', text: '« a » et « à » font le même bruit. Pour choisir, <b>remplace</b> le mot par « avait » : « Il avait faim » marche, donc on écrit « Il <b>a</b> faim ». « Il va avait la mer » ne marche pas : on écrit « <b>à</b> la mer ».' } },
    real: { title: 'Le cadavre exquis', draw: 'vraiCadavre', text: 'À plusieurs, chacun écrit en secret un morceau de phrase, puis plie le papier et le passe. Dans l’ordre : un nom, un adjectif, un verbe, un autre nom. Dépliez et lisez à voix haute !', answer: 'Des poètes ont inventé ce jeu en 1925. Leur première phrase donnait : « Le cadavre exquis boira le vin nouveau ». Elle ne veut rien dire, mais sa construction est parfaite : chaque mot fait bien son métier !' },
    asks: [
      ['Pourquoi y a-t-il des lettres qu’on n’entend pas ?', 'Souvent, on les prononçait il y a très longtemps. D’autres montrent la famille du mot : le « t » muet de « chant » s’entend dans « chan<b>t</b>eur ».'],
      ['Depuis quand utilise-t-on des points et des virgules ?', 'Au début, lesmotsétaienttouscollés ! Les espaces sont devenus courants au Moyen Âge. Puis, avec l’imprimerie, les points et les virgules se sont installés pour aider le lecteur à respirer.'],
      ['À quoi sert l’accent circonflexe ?', 'Il garde souvent le souvenir d’une lettre disparue, le « s ». Forêt s’écrivait « forest », et hôpital « hospital ». En anglais, ce « s » est resté : « forest », « hospital » !'],
    ],
    quiz: [
      ['phrase', 'Par quoi commence une phrase ?', ['Une majuscule', 'Un point', 'Un verbe'], 'Et elle se termine par un point, un point d’interrogation ou un point d’exclamation.'],
      ['phrase', 'Si on change l’ordre des mots, que peut-il arriver ?', ['Le sens change', 'Rien du tout', 'Les lettres s’effacent'], 'Le chien mord le facteur, ou le facteur mord le chien !'],
      ['voyageurs', 'D’où vient le mot « robot » ?', ['D’une pièce de théâtre tchèque', 'D’un jeu vidéo', 'De la planète Mars'], 'Il a été inventé en 1920.'],
      ['accord', 'Quelle phrase est bien accordée ?', ['Les petits robots dansent', 'Les petit robot danse', 'Les petits robot dansent'], 'Avec « les », toute l’équipe passe au pluriel.'],
      ['accord', 'Quel est le pluriel de « un cheval » ?', ['Des chevaux', 'Des chevals', 'Des cheval'], 'Beaucoup de mots en « -al » font « -aux ».'],
      ['homophones', 'Comment vérifier s’il faut écrire « a » ou « à » ?', ['On remplace par « avait »', 'On compte les lettres', 'On tire au sort'], 'Si « avait » marche, c’est « a », sans accent.'],
    ],
  }, {
    title: 'Hello, little robot!', format: 'Écouter et associer', pitch: 'Un visiteur ne parle qu’anglais. Écoute ses ordres, et remplis ta valise de mots.',
    steps: [
      { t: 'dit', l: [['oh', 'Capitaine, un petit robot vient d’atterrir. Il dit « Hello! » et il me montre des animaux.'], ['', '« Hello », ça veut dire <b>bonjour</b>. Pour la suite… on va écouter ensemble.'], ['joie', 'Monte le son, et n’aie pas peur de répéter tout haut !']] },
      { t: 'concept', id: 'hello', draw: 'hello', title: 'Une langue pour se parler de loin', text: 'Plus d’<b>un milliard</b> de personnes parlent anglais. Pour beaucoup, ce n’est pas leur première langue : elles l’ont apprise, comme toi. Pas besoin de tout comprendre : repère d’abord les mots que tu connais.' },
      { t: 'jeu', f: J.ecouter, name: 'Touch the cat!' },
      { t: 'fait', id: 'cocorico', draw: 'cocorico', title: 'Les coqs anglais ne font pas cocorico', text: 'En anglais, le coq dit « <b>cock-a-doodle-doo</b> », le chien dit « <b>woof</b> » et le canard « <b>quack</b> ». Pourtant, ce sont les mêmes animaux !', plus: 'Chaque langue imite les bruits avec ses propres sons. En japonais, le chien fait « wan wan », et en espagnol, le coq chante « quiquiriquí ». Et toi, comment écrirais-tu le bruit d’une fusée ?' },
      { t: 'dit', l: [['', 'Le petit robot a une valise pleine de mots. Certains me disent quelque chose…'], ['oh', '« Banana », « guitar », « lion »… Mais je les connais, ceux-là !']] },
      { t: 'concept', id: 'cousins', draw: 'cousins', title: 'Des mots cousins', text: 'En 1066, un duc de Normandie, <b>Guillaume le Conquérant</b>, devient roi d’Angleterre. À sa cour, on parle français ! C’est une des raisons pour lesquelles tant de mots se ressemblent : « table », « fruit », « animal »…' },
      { t: 'jeu', f: J.paires, name: 'La valise de mots' },
    ],
    bonus: { f: J.ecouter2, name: 'Big, small… or not!', text: 'Des ordres plus longs, avec un petit mot qui change tout.', concept: { id: 'notbig', draw: 'notbig', title: 'Un petit mot très puissant', text: '<b>Big</b> veut dire grand, <b>small</b> veut dire petit. Et <b>not</b> veut dire « pas » : il retourne toute la phrase ! « It is red » : c’est rouge. « It is <b>not</b> red » : ce n’est pas rouge. Écoute toujours jusqu’au bout.' } },
    real: { title: 'La maison en anglais', draw: 'vraiMaison', text: 'Écris des mots anglais sur des petits papiers : door (porte), chair (chaise), table, bed (lit), window (fenêtre). Colle-les sur les vrais objets. Chaque fois que tu passes devant, lis le mot à voix haute !', answer: 'Au bout d’une semaine, enlève les papiers et redis tous les mots. Revoir un mot un petit peu chaque jour marche bien mieux que l’apprendre vingt fois le même jour.' },
    asks: [
      ['Pourquoi les Anglais disent-ils « I » avec une majuscule ?', 'Le « i » tout seul était si petit qu’on le voyait mal dans les vieux manuscrits. Les copistes l’ont allongé, et l’habitude est restée. « I », c’est « je », toujours en majuscule.'],
      ['Est-ce plus facile d’apprendre une langue quand on est enfant ?', 'Pour les sons et l’accent, oui : ton oreille s’adapte mieux. Mais on peut apprendre une langue à tout âge ! Ce qui compte le plus, c’est d’en écouter et d’en parler souvent.'],
      ['Les animaux ont-ils une langue ?', 'Ils communiquent, mais autrement. L’abeille danse pour indiquer où sont les fleurs. Chez certains singes, il existe un cri d’alarme pour l’aigle et un autre pour le léopard !'],
    ],
    quiz: [
      ['hello', 'Que veut dire « Hello » ?', ['Bonjour', 'Au revoir', 'Merci'], 'Au revoir se dit « goodbye », et merci « thank you ».'],
      ['hello', 'Dans « the blue fish », que veut dire « blue » ?', ['Bleu', 'Poisson', 'Grand'], 'Et « fish » veut dire poisson.'],
      ['cocorico', 'Que dit le chien en anglais ?', ['Woof', 'Cocorico', 'Quack'], '« Quack », c’est le canard !'],
      ['cousins', 'Pourquoi beaucoup de mots anglais ressemblent-ils au français ?', ['Des rois d’Angleterre parlaient français', 'Par pur hasard', 'À cause d’Internet'], 'Tout a commencé en 1066, avec Guillaume le Conquérant.'],
      ['cousins', 'Que veut dire « milk » ?', ['Lait', 'Pain', 'Mille'], 'Le pain se dit « bread ».'],
      ['notbig', 'Que veut dire « It is not big » ?', ['Ce n’est pas grand', 'C’est très grand', 'C’est une note'], '« Not » veut dire « pas ».'],
    ],
  }, {
    title: 'Simon says…', format: 'Bouger et construire', pitch: 'Joue au plus célèbre jeu des cours de récré anglaises, puis construis tes propres phrases.',
    steps: [
      { t: 'dit', l: [['joie', 'Le petit robot veut jouer ! Chez lui, tous les enfants connaissent ce jeu : « <b>Simon says</b> ».'], ['', 'Chez nous, c’est « <b>Jacques a dit</b> ». Lève-toi, on va bouger pour de vrai !']] },
      { t: 'concept', id: 'simonsays', draw: 'simonsays', title: 'Apprendre avec tout son corps', text: '« <b>Touch your nose!</b> » : touche ton nez ! Quand tu bouges en même temps que tu écoutes, ton cerveau range le mot à plusieurs endroits à la fois. Il le retrouve ensuite bien plus facilement.' },
      { t: 'jeu', f: J.simon, name: 'Simon says' },
      { t: 'fait', id: 'septmille', draw: 'septmille', title: 'Il existe 7 000 langues', text: 'On parle environ <b>7 000 langues</b> sur la Terre. Une seule île, la Nouvelle-Guinée, en compte plus de mille ! Certaines n’ont plus que quelques personnes pour les parler.', plus: 'Sur une île d’Espagne, La Gomera, on peut même discuter… en <b>sifflant</b> ! Le sifflet traverse les vallées jusqu’à plusieurs kilomètres. Les enfants l’apprennent à l’école.' },
      { t: 'dit', l: [['pense', 'Il m’a dit « a red car ». J’ai traduit mot à mot : « une rouge voiture ».'], ['oh', 'Les mots anglais ne se rangent pas comme les nôtres !']] },
      { t: 'concept', id: 'redcar', draw: 'redcar', title: 'La couleur passe devant', text: 'En français, on dit « une voiture <b>rouge</b> ». En anglais, l’adjectif se place <b>avant</b> le nom : « a <b>red</b> car ». Et bonne nouvelle, il ne change jamais : « two <b>red</b> cars », sans s à « red » !' },
      { t: 'jeu', f: J.anglais, name: 'Le train des mots anglais' },
    ],
    bonus: { f: J.questions, name: 'Any questions?', text: 'Poser de vraies questions en anglais, et dire ce qu’on n’aime pas.', concept: { id: 'doyou', draw: 'doyou', title: 'Le petit mot qui pose la question', text: 'Pour poser une question, l’anglais ajoute souvent un petit mot tout devant : <b>do</b>. « You like apples » devient « <b>Do</b> you like apples? ». Pour demander où, quoi ou comment : <b>where</b>, <b>what</b>, <b>how</b>.' } },
    real: { title: 'Simon says, en vrai', draw: 'vraiSimon', text: 'À toi d’être Simon ! Donne des ordres en anglais à ta famille : « Simon says: touch your head! », « Jump! » (saute), « Clap your hands! » (tape dans tes mains). Ceux qui bougent sans « Simon says » ont un gage.', answer: 'Essaie d’aller de plus en plus vite. Tu verras : au bout d’un moment, tu n’as plus besoin de traduire dans ta tête. C’est exactement ça, parler une langue !' },
    asks: [
      ['Quelle est la langue la plus parlée du monde ?', 'L’anglais, si on compte tous ceux qui l’ont appris. Mais pour la langue apprise en premier, à la maison, c’est le chinois mandarin. Le français est parlé sur les cinq continents.'],
      ['Comment parle-t-on quand on n’entend pas ?', 'Avec une langue des signes : les mains, le visage et le corps forment des mots et de vraies phrases. Il y en a plus de cent dans le monde, et la langue des signes française n’est pas la même que l’américaine.'],
      ['Peut-on inventer une langue ?', 'Oui ! L’<b>espéranto</b> a été inventé en 1887 pour que tout le monde puisse se comprendre, et des gens le parlent encore. D’autres langues ont été créées pour des films ou des romans.'],
    ],
    quiz: [
      ['simonsays', 'Que veut dire « Touch your nose » ?', ['Touche ton nez', 'Ferme les yeux', 'Lève le pied'], '« Nose », c’est le nez.'],
      ['simonsays', 'Comment dit-on « la main » en anglais ?', ['Hand', 'Foot', 'Head'], '« Foot », c’est le pied, et « head » la tête.'],
      ['septmille', 'Combien de langues parle-t-on sur la Terre ?', ['Environ 7 000', 'Environ 50', 'Une seule'], 'Et plus de mille rien qu’en Nouvelle-Guinée.'],
      ['redcar', 'Comment dit-on « une voiture rouge » ?', ['A red car', 'A car red', 'A red dog'], 'L’adjectif passe devant le nom.'],
      ['redcar', 'Que devient « red » quand il y a deux voitures ?', ['Il ne change pas', 'Il devient « reds »', 'Il disparaît'], 'On dit « two red cars ».'],
      ['doyou', 'Quel petit mot commence la question « … you like apples? »', ['Do', 'Red', 'Simon'], '« Do you like apples? » : aimes-tu les pommes ?'],
    ],
  }];
  if (typeof module !== 'undefined') module.exports = missions; else missions.forEach(m => Mondes.add('langue', m));
})();
