/* Le monde du jeu : objets, pièces, lieux et suspects. Rien ici ne dépend de l'écran. */
(function (root) {
  'use strict';

  /* ---------- Objets ----------
     n : nom, f : féminin, sit : on peut s'y trouver (préposition), sizes : tailles possibles [largeur, hauteur] en cases,
     wall : toujours adossé au mur du haut, max : nombre par pièce. */
  const OBJ = {
    // occupables
    chaise: { n: 'chaise', f: 1, sit: 'sur', max: 3 },
    tabouret: { n: 'tabouret', sit: 'sur', max: 2 },
    fauteuil: { n: 'fauteuil', sit: 'dans', max: 2 },
    canape: { n: 'canapé', sit: 'sur', sizes: [[2, 1]] },
    banquette: { n: 'banquette', f: 1, sit: 'sur', sizes: [[2, 1]], max: 2 },
    tapis: { n: 'tapis', sit: 'sur', sizes: [[2, 2], [2, 1], [3, 1], [3, 2], [1, 2]] },
    lit: { n: 'lit', sit: 'sur', sizes: [[1, 2]], wall: 1, max: 2 },
    banc: { n: 'banc', sit: 'sur', sizes: [[2, 1]], max: 2 },
    transat: { n: 'transat', sit: 'sur', max: 3 },
    baignoire: { n: 'baignoire', f: 1, sit: 'dans', sizes: [[2, 1]] },
    foin: { n: 'botte de foin', f: 1, sit: 'sur', max: 2 },
    // non occupables
    table: { n: 'table', f: 1, sizes: [[2, 1], [1, 1]] },
    bureau: { n: 'bureau', sizes: [[2, 1]] },
    armoire: { n: 'armoire', f: 1, wall: 1 },
    etagere: { n: 'étagère', f: 1, sizes: [[2, 1], [1, 1]], wall: 1, max: 2 },
    plante: { n: 'plante verte', f: 1, max: 2 },
    piano: { n: 'piano', sizes: [[2, 1]] },
    cuisiniere: { n: 'cuisinière', f: 1, wall: 1 },
    evier: { n: 'évier', wall: 1 },
    lavabo: { n: 'lavabo', wall: 1 },
    caisse: { n: 'caisse', f: 1, max: 2 },
    tonneau: { n: 'tonneau', max: 2 },
    statue: { n: 'statue', f: 1 },
    armure: { n: 'armure', f: 1 },
    cheminee: { n: 'cheminée', f: 1, sizes: [[2, 1], [1, 1]], wall: 1 },
    lampe: { n: 'lampadaire' },
    horloge: { n: 'horloge', f: 1, wall: 1 },
    coffre: { n: 'coffre-fort', max: 2 },
    gramophone: { n: 'gramophone' },
    billard: { n: 'billard', sizes: [[2, 1]] },
    comptoir: { n: 'comptoir', sizes: [[2, 1], [3, 1]] },
    arbre: { n: 'arbre', max: 2 },
    buisson: { n: 'buisson', max: 2 },
    fontaine: { n: 'fontaine', f: 1 },
    voiture: { n: 'automobile', f: 1, sizes: [[2, 1]] },
    roulette: { n: 'table de roulette', f: 1, sizes: [[2, 1]] },
    vitrine: { n: 'vitrine', f: 1, sizes: [[2, 1], [1, 1]] },
    machine: { n: 'machine', f: 1 },
    malle: { n: 'malle', f: 1, max: 2 },
    fleurs: { n: 'parterre de fleurs', sizes: [[2, 1], [1, 1]] },
    chaudiere: { n: 'chaudière', f: 1, wall: 1 },
    canot: { n: 'canot', sizes: [[2, 1]] },
    globe: { n: 'globe terrestre' },
    four: { n: 'four à pain', wall: 1 },
    chevalet: { n: 'chevalet' },
    sarcophage: { n: 'sarcophage', wall: 1 },
    telescope: { n: 'télescope' },
    camera: { n: 'caméra', f: 1 },
    projecteur: { n: 'projecteur' },
    parasol: { n: 'parasol' },
    artichaut: { n: 'artichaut géant', max: 2 },
    coiffeuse: { n: 'coiffeuse', f: 1, wall: 1 },
    barre: { n: 'barre de navire', f: 1 },
  };

  /* ---------- Pièces ----------
     [nom sur le mur, « où », sol, couleur du mur, objets par ordre d'importance] */
  const R = (label, at, floor, wall, objs) => ({ label, at, floor, wall, objs: objs.split(' ') });
  const ROOMS = {
    cuisine: R('Cuisine', 'dans la cuisine', 'damier', '#4f8a86', 'cuisiniere table chaise evier tabouret chaise plante'),
    salon: R('Salon', 'dans le salon', 'parquet', '#8c3f4a', 'canape cheminee tapis fauteuil gramophone plante lampe'),
    chambre: R('Chambre', 'dans la chambre', 'parquet', '#54679c', 'lit armoire tapis chaise lampe'),
    bain: R('Salle de bains', 'dans la salle de bains', 'mosaique', '#3f8fa8', 'baignoire lavabo tabouret plante'),
    biblio: R('Bibliothèque', 'dans la bibliothèque', 'chevron', '#3f6a4c', 'etagere fauteuil tapis lampe globe etagere chaise'),
    cabinet: R('Cabinet', 'dans le cabinet de travail', 'chevron', '#7a5a34', 'bureau fauteuil etagere tapis coffre chaise'),
    manger: R('Salle à manger', 'dans la salle à manger', 'parquet', '#9a6a2e', 'table chaise chaise horloge tapis chaise plante'),
    cave: R('Cave', 'dans la cave', 'pave', '#5b5562', 'tonneau caisse tabouret etagere tonneau'),
    jardin: R('Jardin', 'dans le jardin', 'herbe', '#3c6b34', 'arbre banc fleurs buisson fontaine statue'),
    cour: R('Cour', 'dans la cour', 'pave', '#6d6a5a', 'arbre banc caisse tonneau'),
    garage: R('Garage', 'dans le garage', 'beton', '#5c6470', 'voiture tabouret caisse tonneau'),
    hall: R("Hall d'entrée", "dans le hall d'entrée", 'marbre', '#7d6a8e', 'tapis horloge plante fauteuil statue comptoir'),
    loge: R('Loge', 'dans la loge de la concierge', 'parquet', '#a0593c', 'fauteuil table tapis horloge chaise'),
    fournil: R('Fournil', 'dans le fournil', 'damier', '#a8703a', 'four table tabouret caisse'),
    boutique: R('Boutique', 'dans la boutique', 'damier', '#4a7f6a', 'comptoir tabouret etagere vitrine chaise'),
    reserve: R('Réserve', 'dans la réserve', 'planches', '#6b5a48', 'caisse etagere tabouret tonneau caisse'),
    scene: R('Scène', 'sur la scène', 'planches', '#9c2f3d', 'piano tabouret tapis gramophone projecteur'),
    salle: R('Salle', 'dans la salle de spectacle', 'moquette', '#7c2b4e', 'table chaise chaise lampe banquette'),
    bar: R('Bar', 'au bar', 'chevron', '#8a5a2a', 'comptoir tabouret tabouret table tonneau'),
    coulisses: R('Coulisses', 'dans les coulisses', 'planches', '#4c4a5e', 'malle caisse chaise armoire canape'),
    artistes: R('Loge des artistes', 'dans la loge des artistes', 'moquette', '#a34d72', 'coiffeuse canape armoire chaise plante'),
    atelier: R('Atelier', "dans l'atelier", 'planches', '#5f7f8c', 'chevalet tabouret table tapis statue'),
    galerie: R('Galerie', 'dans la galerie', 'marbre', '#7a4048', 'statue banc vitrine plante'),
    billard: R('Billard', 'dans la salle de billard', 'chevron', '#2f6b52', 'billard fauteuil lampe tapis'),
    serre: R('Serre', 'dans la serre', 'mosaique', '#4a8250', 'plante banc fleurs fontaine plante'),
    ecurie: R('Écurie', "dans l'écurie", 'paille', '#7d5630', 'foin tonneau caisse foin'),
    terrasse: R('Terrasse', 'sur la terrasse', 'dalles', '#8a8064', 'transat table chaise plante transat'),
    armes: R("Salle d'armes", "dans la salle d'armes", 'dalles', '#5a5f6e', 'armure tapis vitrine banc'),
    restaurant: R('Restaurant', 'dans le wagon-restaurant', 'moquette', '#8a3a34', 'table chaise chaise lampe comptoir'),
    bleu: R('Voiture bleue', 'dans la voiture bleue', 'moquette', '#35588f', 'banquette malle table banquette'),
    verte: R('Voiture verte', 'dans la voiture verte', 'moquette', '#3a7052', 'banquette table malle banquette'),
    couchette: R('Wagon-lit', 'dans le wagon-lit', 'parquet', '#6a4a86', 'lit malle tapis lavabo'),
    fourgon: R('Fourgon', 'dans le fourgon à bagages', 'planches', '#75603f', 'malle caisse tabouret tonneau foin'),
    loco: R('Locomotive', 'dans la locomotive', 'metal', '#3f434c', 'chaudiere tabouret caisse machine'),
    quai: R('Quai', 'sur le quai', 'dalles', '#667078', 'banc malle horloge lampe'),
    guichet: R('Guichets', 'dans le hall des guichets', 'marbre', '#8c7440', 'comptoir banc plante malle'),
    pont: R('Pont', 'sur le pont', 'planches', '#2f6d8a', 'transat canot banc caisse transat'),
    cabine: R('Cabine', 'dans la cabine', 'moquette', '#4a6fa0', 'lit malle tapis lavabo'),
    capitaine: R('Capitaine', 'dans le salon du capitaine', 'chevron', '#7a5230', 'bureau globe fauteuil tapis coffre'),
    machines: R('Machines', 'dans la salle des machines', 'metal', '#5a4640', 'chaudiere machine tabouret tonneau'),
    timonerie: R('Timonerie', 'dans la timonerie', 'planches', '#3f7f86', 'barre tabouret globe telescope'),
    piscine: R('Piscine', 'au bord de la piscine', 'mosaique', '#2f97b0', 'transat parasol transat plante banc'),
    bal: R('Salle de bal', 'dans la salle de bal', 'marbre', '#a5813a', 'piano banquette tapis plante lampe'),
    jeu: R('Salle de jeu', 'dans la salle de jeu', 'moquette', '#2f6448', 'roulette tabouret tabouret comptoir plante'),
    coffres: R('Coffres', 'dans la salle des coffres', 'metal', '#56606e', 'coffre chaise coffre caisse'),
    plage: R('Plage', 'sur la plage', 'sable', '#c08a4a', 'transat parasol canot transat'),
    suite: R('Suite royale', 'dans la suite royale', 'moquette', '#8a4a7c', 'lit canape coiffeuse tapis plante'),
    plateau: R('Plateau', 'sur le plateau de tournage', 'planches', '#454a68', 'camera chaise projecteur chaise caisse'),
    labo: R('Laboratoire', 'dans le laboratoire', 'damier', '#4f7f94', 'machine table tabouret evier etagere'),
    amphi: R('Amphithéâtre', "dans l'amphithéâtre", 'parquet', '#7d5a3a', 'bureau banc globe banc'),
    egypte: R('Égypte', 'dans la salle égyptienne', 'sable', '#b08038', 'sarcophage statue banc vitrine'),
    dino: R('Collections', 'dans la salle des collections', 'dalles', '#6a7a4c', 'vitrine banc statue globe'),
    observ: R('Observatoire', "dans l'observatoire", 'dalles', '#39466e', 'telescope fauteuil globe tapis'),
    archives: R('Archives', 'dans les archives', 'beton', '#6e6248', 'etagere chaise caisse lampe'),
    accueil: R('Accueil', "à l'accueil du commissariat", 'damier', '#44607a', 'comptoir banc plante horloge'),
    cellule: R('Cellule', 'dans la cellule', 'beton', '#575b62', 'lit tabouret lavabo'),
    crypte: R('Crypte', 'dans la crypte', 'pave', '#4a4658', 'sarcophage banc statue tonneau'),
    trone: R('Salle du trône', 'dans la salle du trône', 'marbre', '#5a7a34', 'fauteuil artichaut tapis armure artichaut'),
    champ: R("Champ d'artichauts", "dans le champ d'artichauts", 'herbe', '#4c7a3a', 'artichaut banc artichaut caisse buisson'),
    chai: R('Conserverie', 'dans la conserverie', 'metal', '#6d7a58', 'machine caisse tabouret tonneau'),
  };

  /* ---------- Lieux des enquêtes ---------- */
  const P = (name, rooms) => ({ name, rooms: rooms.split(' ') });
  const PLACES = {
    immeuble: P('Immeuble de la rue Mouffetarde', 'loge cuisine salon chambre cour cave bain'),
    boulangerie: P('Boulangerie du quartier', 'boutique fournil reserve cour cuisine chambre'),
    pension: P('Pension de famille', 'manger cuisine chambre jardin salon bain hall'),
    commissariat: P('Commissariat', 'accueil archives cellule cabinet cour garage cuisine cave'),
    cabaret: P('Cabaret', 'scene salle bar coulisses artistes cave cour'),
    theatre: P('Théâtre', 'scene coulisses artistes hall salle atelier reserve bar'),
    restaurant: P('Grand restaurant', 'manger cuisine cave bar terrasse reserve hall'),
    manoir: P('Manoir', 'salon biblio billard serre chambre hall manger jardin armes cuisine'),
    chateau: P('Château', 'armes galerie crypte ecurie jardin cuisine biblio chambre hall cave'),
    haras: P('Domaine de campagne', 'ecurie garage jardin salon cuisine cabinet cave chambre terrasse'),
    train: P('Le Désorient-Express', 'loco fourgon bleu verte restaurant couchette quai bar'),
    gare: P('Gare de province', 'quai guichet restaurant fourgon cabinet reserve bleu loco'),
    paquebot: P('Paquebot Le Normandingue', 'pont cabine capitaine machines timonerie bal bar piscine cuisine'),
    ponts: P('Paquebot, pont inférieur', 'machines cave cabine cuisine reserve pont restaurantmer coffres'),
    casino: P('Casino', 'jeu bar coffres hall terrasse bal cabinet cuisine jardin'),
    palace: P('Palace de la Riviera', 'suite piscine plage hall bar terrasse cuisine bal garage'),
    studio: P('Studios de cinéma', 'plateau artistes coulisses atelier bar garage cabinet reserve hall'),
    musee: P('Musée', 'egypte dino galerie hall archives atelier jardin cabinet cave'),
    universite: P('Université', 'amphi labo biblio observ cabinet jardin archives cour hall'),
    expo: P('Exposition universelle', 'galerie labo serre plateau restaurantexpo jardin hall observ atelier'),
    repaire: P('Repaire de Moriartichaut', 'trone champ chai labo crypte coffres serre hall cuisine archives'),
    abbaye: P('Abbaye abandonnée', 'crypte jardin champ biblio cave cuisine cellule ecurie armes cour'),
  };
  // même pièce, autre nom selon le lieu
  ROOMS.restaurantmer = Object.assign({}, ROOMS.manger, { label: 'Réfectoire', at: 'dans le réfectoire' });
  ROOMS.restaurantexpo = Object.assign({}, ROOMS.manger, { label: 'Restaurant', at: 'dans le restaurant' });

  /* ---------- Suspects ----------
     [prénom, nom, genre, métier, portrait]. Le portrait est expliqué en haut de portraits.js.
     Les signes « moustache », « barbe », « lunettes » et « chapeau » en sont déduits. */
  const CAST = {
    alain: ['Alain', 'Proviste', 'm', 'invité jamais prévenu', 's1 long;h:raie brun;b:fine;c:smoking #26304a;n:long;e:mi'],
    anna: ['Anna', 'Conda', 'f', 'charmeuse de serpents', 's3 fin;h:chignon noir;x:boucles;c:chale #3f8a5a;e:chat;m:rouge'],
    basile: ['Basile', 'Hic', 'm', 'curé de campagne', 's1 rond;h:couronne gris;g:rondes;c:soutane #20202a;n:gros;e:doux'],
    blanche: ['Blanche', 'Deneige', 'f', 'pâtissière', 's0 rond;h:carre noir;t:toque;c:tablier #dfe7ee;e:doux;m:rouge'],
    cecile: ['Cécile', 'Encieux', 'f', 'bibliothécaire', 's1 fin;h:chignon chatain;g:demi;c:col #5a6a4c;e:mi;n:fin'],
    camille: ['Camille', 'Onnette', 'f', 'chauffeuse de maître', 's2 carre;h:court roux;t:casquette #3a3f55;c:veste #3a3f55;e:vif'],
    dede: ['Dédé', 'Taillant', 'm', 'épicier', 's1 rond;h:chauve brun;b:gauloise;c:tablier #7a8f5a;n:gros;e:vif'],
    daisy: ['Daisy', 'Dratée', 'f', 'exploratrice du désert', 's3 fin;h:tresse blond;t:colonial;c:veste #b79a62;e:mi'],
    eva: ['Eva', 'Porée', 'f', 'parfumeuse', 's0 fin;h:cran blond;x:boucles;c:robe #a87ab8;e:chat;m:rouge'],
    edmond: ['Edmond', 'Tagne', 'm', 'alpiniste', 's2 carre;h:court brun;f:pleine;t:bonnet #b2433a;c:pull #48708a;e:vif'],
    felicie: ['Félicie', 'Tation', 'f', 'présidente de tout', 's1 rond;h:cran gris;t:bibi #7a3a6a;x:perles;c:robe #7a3a6a;e:vif;m:rouge'],
    franck: ['Franck', 'Ofile', 'm', 'professeur de français', 's1 long;h:raie gris;g:rondes;f:bouc;c:noeud #6b4a34;e:doux'],
    gerard: ['Gérard', 'Manvussa', 'm', 'témoin professionnel', 's2 carre;h:court gris;t:feutre #6d6252;b:brosse;c:impermeable #a8926a;e:mi'],
    ginette: ['Ginette', 'Oyage', 'f', 'femme de ménage', 's1 rond;h:chignon roux;t:foulard #c25548;c:tablier #6a94ad;e:vif'],
    henri: ['Henri', 'Golo', 'm', 'clown triste', 's0 rond;h:boucles roux;n:clown;t:melon #2c2c36;c:noeud #c9a032;e:triste'],
    helene: ['Hélène', 'Deutroie', 'f', 'mathématicienne', 's4 fin;h:carre noir;g:rondes;c:col #8a4a3a;e:mi'],
    isabelle: ['Isabelle', 'Auboisdormant', 'f', 'insomniaque', 's0 long;h:long blond;c:robe #7f93bf;e:triste;n:fin'],
    ignace: ['Ignace', 'Perge', 'm', 'maraîcher', 's2 long;h:court blond;t:paille;c:chemise #5f8a4a;n:long;e:doux'],
    jean: ['Jean', 'Bonneau', 'm', 'charcutier', 's1 rond;h:chauve roux;b:brosse;c:tablier #c06a68;n:gros;e:vif'],
    justine: ['Justine', 'Titegoutte', 'f', 'sommelière', 's1 carre;h:court chatain;c:noeud #6a2438;e:mi;m:rouge'],
    karl: ['Karl', 'Ifourchon', 'm', 'jockey', 's1 fin;h:court blond;t:bombe #2f5f94;c:casaque #d0a52e;e:vif'],
    lara: ['Lara', 'Clette', 'f', 'fromagère', 's1 rond;h:tresse blond;t:foulard #d9a83c;c:chemise #b5533c;e:doux'],
    leo: ['Léo', 'Pard', 'm', 'dompteur', 's3 carre;h:long brun;b:guidon;c:dompteur #a8322e;e:vif'],
    melusine: ['Mélusine', 'Agaz', 'f', 'ingénieure', 's2 fin;h:carre roux;g:aviateur;c:veste #6a5440;e:vif'],
    marc: ['Marc', 'Assin', 'm', 'chasseur bredouille', 's2 carre;h:court brun;f:pleine;t:tyrolien;c:veste #4c6040;n:gros;e:mi'],
    nestor: ['Nestor', 'Boyaux', 'm', 'distillateur', 's1 long;h:couronne blanc;b:gauloise;c:gilet #54703c;n:clairon;e:mi'],
    ninon: ['Ninon', 'Merci', 'f', 'contrôleuse', 's4 carre;h:chignon noir;t:casquette #2e4a72;c:veste #2e4a72;e:mi'],
    oscar: ['Oscar', 'Amel', 'm', 'confiseur', 's2 rond;h:banane brun;c:noeud #c06a2a;e:doux;b:fine'],
    ondine: ['Ondine', 'Cesoir', 'f', 'critique gastronomique', 's5 rond;h:afro noir;x:perles;c:robe #b0303c;e:chat;m:rouge'],
    paul: ['Paul', 'Hochon', 'm', 'marchand de literie', 's1 rond;h:court chatain;t:nuit #8aa5cf;c:pyjama #8aa5cf;e:triste'],
    paula: ['Paula', 'Roïd', 'f', 'photographe', 's4 fin;h:court noir;g:papillon;c:chale #b0683a;e:vif;m:rouge'],
    quentin: ['Quentin', 'Tamarre', 'm', 'poète incompris', 's0 long;h:long noir;c:lavalliere #3a3a52;e:triste;n:long'],
    remi: ['Rémi', 'Fasol', 'm', 'pianiste', 's5 long;h:court noir;g:rondes;c:smoking #1f2430;e:doux'],
    rose: ['Rose', 'Bif', 'f', 'touriste anglaise', 's0 long;h:cran roux;t:cloche #6f8f7a;c:col #c2566a;e:doux;n:long'],
    sarah: ['Sarah', 'Croche', 'f', 'opératrice du téléphone', 's3 carre;h:cran brun;c:col #3d7f8c;e:mi;m:rouge'],
    sacha: ['Sacha', 'Touille', 'm', 'masseur', 's4 carre;h:chauve noir;b:guidon;c:pull #d8d2c4;e:vif'],
    theo: ['Théo', 'Courant', 'm', 'électricien', 's1 fin;h:dresse blond;c:chemise #c98a2e;e:vif;n:fin'],
    therese: ['Thérèse', 'Ponsable', 'f', 'concierge', 's1 carre;h:bigoudis gris;c:tablier #a2688c;e:mi;n:gros'],
    ursula: ['Ursula', 'Vabo', 'f', 'plombière', 's0 carre;h:tresse roux;t:casquette #46698a;c:chemise #46698a;e:vif'],
    urbain: ['Urbain', 'Douche', 'm', 'maître-nageur', 's3 carre;h:banane noir;b:fine;c:marin;e:doux'],
    victor: ['Victor', 'Nado', 'm', 'météorologue', 's1 fin;h:dresse gris;f:bouc;g:rondes;c:impermeable #c4a83c;e:vif'],
    violette: ['Violette', 'Hampion', 'f', 'championne de tennis', 's5 fin;h:court noir;c:pull #efeadc;x:bandeau;e:vif'],
    walter: ['Walter', 'Closet', 'm', 'majordome anglais', 's0 long;h:raie gris;c:smoking #17181f;n:long;e:mi'],
    wanda: ['Wanda', 'Lismes', 'f', "artiste d'avant-garde", 's1 long;h:carre rouge;t:beret #22222c;c:pull #22222c;e:chat;m:rouge'],
    xavier: ['Xavier', 'Tige', 'm', 'trapéziste', 's2 fin;h:raie noir;b:guidon;c:casaque #9a3558;e:doux'],
    yvonne: ['Yvonne', 'Enbateau', 'f', 'navigatrice', 's2 carre;h:court gris;t:marin;c:marin;e:vif'],
    zoe: ['Zoé', 'Trope', 'f', 'cinéaste', 's1 fin;h:carre chatain;g:rondes;t:beret #8a3a3a;c:lavalliere #6b6f7c;e:vif'],
    zephyrin: ['Zéphyrin', 'Cage', 'm', 'blanchisseur', 's5 rond;h:court gris;f:pleine;c:chemise #d7dde6;e:doux'],
    // personnages réservés à l'histoire
    guy: ['Guy', 'Tare', 'm', 'commissaire', 's1 carre;h:raie gris;b:brosse;c:commissaire;n:gros;e:mi'],
    justin: ['Justin', 'Ptipeu', 'm', 'brigadier', 's1 rond;h:court roux;b:fine;t:kepi;c:brigadier;e:doux'],
    odette: ['Odette', 'Ective', 'f', 'détective', 's1 fin;h:carre brun;t:feutre #4a3a52;c:impermeable #b08a4e;e:vif;m:rouge'],
  };
  const RESERVED = ['guy', 'justin', 'odette'];

  function person(id) {
    const c = CAST[id];
    return { id, first: c[0], last: c[1], g: c[2], job: c[3], look: c[4], tags: tagsOf(c[4], c[2]) };
  }
  function tagsOf(look, g) {
    const t = [g];
    if (/;b:/.test(look)) t.push('moustache');
    if (/;f:/.test(look)) t.push('barbe');
    if (/;g:/.test(look)) t.push('lunettes');
    if (/;t:/.test(look)) t.push('chapeau');
    return t;
  }

  // portrait inventé pour une victime
  function randomLook(r, g) {
    const skin = 's' + r.pick([0, 1, 1, 2, 3, 4, 5]), col = '#' + r.pick(['7a3f4a', '3f5f7a', '5f7a4a', '8a6a3a', '5a4a7a', '3f7a72', '9a5a3a', '4a4f5c']);
    const p = [skin + ' ' + r.pick(['rond', 'fin', 'long', 'carre'])], hair = r.pick(['noir', 'brun', 'chatain', 'blond', 'roux', 'gris', 'blanc']);
    if (g === 'f') {
      p.push('h:' + r.pick(['chignon', 'carre', 'cran', 'long', 'tresse', 'court']) + ' ' + hair, 'c:' + r.pick(['robe', 'col', 'chale', 'veste', 'lavalliere']) + ' ' + col);
      if (r() < 0.6) p.push('m:rouge'); if (r() < 0.4) p.push('x:' + r.pick(['perles', 'boucles']));
      if (r() < 0.3) p.push('t:' + r.pick(['cloche', 'bibi']) + ' ' + col);
    } else {
      p.push('h:' + r.pick(['raie', 'court', 'couronne', 'chauve', 'banane', 'dresse']) + ' ' + hair, 'c:' + r.pick(['gilet', 'noeud', 'veste', 'smoking', 'chemise']) + ' ' + col);
      if (r() < 0.4) p.push('b:' + r.pick(['fine', 'brosse', 'guidon', 'gauloise'])); else if (r() < 0.35) p.push('f:' + r.pick(['bouc', 'pleine']));
      if (r() < 0.3) p.push('t:' + r.pick(['melon', 'feutre']) + ' #4a4038');
    }
    if (r() < 0.3) p.push('g:' + r.pick(['rondes', 'demi'])); if (r() < 0.4) p.push('n:' + r.pick(['gros', 'long', 'fin']));
    p.push('e:' + r.pick(['doux', 'vif', 'mi']));
    return p.join(';');
  }

  const api = { randomLook, OBJ, ROOMS, PLACES, CAST, RESERVED, person, tagsOf };
  if (typeof module !== 'undefined') module.exports = api; else root.Data = api;
})(this);
