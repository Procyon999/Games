/* L'histoire : 8 chapitres de 10 affaires, racontés par Odette Ective.
   Affaire : [titre, lieu, victime « Prénom|Nom », genre, métier, carnet d'Odette, aveux, options]
   Les aveux doivent convenir à n'importe quel coupable ; « ·e » s'affiche seulement pour une femme.
   Options : k = coupable imposé, w = suspects imposés. Après un changement de lieu, de victime ou d'option : `node tools/enigmes.js`. */
(function (root) {
  'use strict';
  const CHAPTERS = [
    {
      title: 'Les débuts', year: 'Paris, 1931', rank: 'Stagiaire', color: '#d8a648',
      intro: [
        ['odette', "Je m'appelle Odette Ective. Avec un nom pareil, j'avais le choix entre détective et rien du tout."],
        ['guy', "Commissaire Guy Tare. Bienvenue à la brigade, stagiaire. Ici, on arrête d'abord le coupable, et on déjeune ensuite."],
        ['justin', "Brigadier Justin Ptipeu. Je porterai votre loupe. Enfin, un petit peu."],
        ['guy', "Un conseil : dans cette ville, les suspects disent toujours la vérité, même l'assassin. Ils ont des principes. C'est juste que personne ne les écoute."],
      ],
      outro: [
        ['guy', "Dix affaires, dix coupables. Je n'avais jamais vu ça. D'habitude, on a dix affaires et un rhume."],
        ['justin', "Mademoiselle Ective, la prison de la Passoire vient d'appeler. Ils se sont tous évadés."],
        ['odette', "Tous ?"],
        ['guy', "C'est une vieille prison. Vous vous y ferez : ici, on arrête souvent les mêmes. Vous voilà enquêtrice."],
      ],
      cases: [
        ['Le mort du dimanche', 'immeuble', 'Aimé|Lasieste', 'm', 'rentier', "Ma première affaire. M. Lasieste a été assommé avec une baguette de l'avant-veille. L'arme du crime a cassé un carreau en tombant.", "Il passait l'aspirateur le dimanche à six heures. J'ai fait ça pour tout l'immeuble."],
        ['Pain, amour et préméditation', 'boulangerie', 'Mie|Depain', 'f', 'boulangère', "La boulangère a glissé sur une plaquette de beurre posée là exprès. Le beurre était demi-sel, ce qui prouve la cruauté du geste.", "Elle appelait ça un pain au chocolat. Chez moi, on dit chocolatine. Le ton est monté."],
        ['La soupe à la grimace', 'pension', 'Firmin|Lassiette', 'm', 'pensionnaire', "Le plus vieux client de la pension a piqué du nez dans son potage. D'après le brigadier Ptipeu, le potage est innocent.", "Vingt ans qu'il se resservait avant tout le monde. Vingt ans que je mange froid."],
        ['Qui a refroidi le concierge ?', 'immeuble', 'Hubert|Locataire', 'm', 'propriétaire', "Le propriétaire a reçu un pot de géraniums sur la tête. Les géraniums vont bien.", "Il a augmenté le loyer de la cave. J'habite la cave."],
        ['Un crime au levain', 'boulangerie', 'Gaston|Lagalette', 'm', 'apprenti', "Étouffé par une fève grosse comme le poing. Il avait eu la couronne, et visiblement quelqu'un la voulait.", "Il trichait à l'Épiphanie ! Chaque année, il se mettait sous la table et il choisissait sa part !"],
        ['Mort au commissariat', 'commissariat', 'Edith|Orial', 'f', 'journaliste', "Tuée chez nous, entre la machine à écrire et le porte-manteau. Le commissaire est vexé. Il a demandé que ça reste entre nous et les quarante lecteurs du journal.", "Elle allait écrire que je porte du 46. Je fais du 42. Un petit 42."],
        ['Le pensionnaire de trop', 'pension', 'Omer|Dalors', 'm', 'voyageur de commerce', "Il vendait des sonnettes à domicile. On a retrouvé sa valise de démonstration, et lui dessous.", "Il a sonné. J'ai ouvert. Il a dit : « C'était pour montrer. » Quarante fois."],
        ['La malédiction du troisième étage', 'immeuble', 'Lucette|Ampoule', 'f', 'voyante', "Elle avait prédit sa mort pour jeudi. On est mercredi. Le métier se perd.", "Elle m'avait prédit que je la tuerais. J'ai horreur de contrarier les gens."],
        ['Croissant fertile', 'boulangerie', 'Raoul|Leau', 'm', 'livreur de farine', "Enseveli sous un sac de farine de cinquante kilos. Le témoin principal affirme avoir vu un fantôme. C'était lui, qui éternuait.", "Il livrait en chantant. Toujours la même chanson. Il ne connaissait que le refrain."],
        ['La nuit des dossiers', 'commissariat', 'Agathe|Lablouse', 'f', 'archiviste', "L'archiviste a été écrasée par le dossier « Affaires sans importance ». Il pesait tout de même trente kilos.", "Mon dossier contenait une contravention de 1912. J'ai voulu le faire disparaître. Il est tombé du mauvais côté."],
      ],
    },
    {
      title: 'Paris la nuit', year: 'Montmartre, 1932', rank: 'Enquêtrice', color: '#c4476a',
      intro: [
        ['guy', "Ective, je vous mets de nuit. Les artistes meurent surtout après minuit, c'est une question de standing."],
        ['justin', "Je peux venir ? J'ai toujours rêvé de voir un cabaret. Pour l'enquête, bien sûr."],
        ['odette', "Gardez votre képi, brigadier. La dernière fois, on vous a pris pour un numéro."],
      ],
      outro: [
        ['odette', "Dix nuits blanches. Je commence à reconnaître les suspects à leurs chaussures."],
        ['justin', "On a trouvé ceci dans les coulisses, après la dernière affaire. Une feuille d'artichaut."],
        ['odette', "Une feuille d'artichaut dans un théâtre ? Quelqu'un signe ses crimes, Justin. Ou quelqu'un mange mal."],
      ],
      cases: [
        ['Rideau !', 'theatre', 'Sacha|Dansletrou', 'm', 'souffleur', "Le souffleur ne souffle plus. On l'a assommé avec les œuvres complètes de Racine, en édition reliée.", "Il soufflait trop fort. Le public applaudissait mes répliques avant que je les dise."],
        ['La revue déshabillée', 'cabaret', 'Lola|Rideau', 'f', 'meneuse de revue', "Étranglée par un boa. Le boa est en plumes, il a un alibi.", "Elle avait mille deux cents plumes, et moi trois. Trois ! J'avais l'air d'un pigeon malade."],
        ['Le grand magicien', 'cabaret', 'Abra|Cadavre', 'm', 'illusionniste', "Il devait disparaître à vingt-deux heures et réapparaître à vingt-deux heures cinq. Nous attendons toujours la seconde partie.", "Il me coupait en deux tous les soirs, depuis six ans. Et jamais un mot gentil pour la moitié du bas."],
        ['Faux départ', 'theatre', 'Phèdre|Oubien', 'f', 'tragédienne', "Elle mourait en scène tous les soirs. Il a fallu trois rappels pour comprendre que, cette fois, elle le pensait vraiment.", "Elle mettait vingt-cinq minutes à mourir. On ratait le dernier métro."],
        ['Addition salée', 'restaurant', 'Anselme|Decuisine', 'm', 'grand chef', "Le chef a été empoisonné avec sa propre spécialité. Les clients de la table 6 ont quand même demandé la recette.", "Il servait trois petits pois dans une assiette de quarante centimètres. J'avais FAIM."],
        ['Le tango de trop', 'cabaret', 'Ramon|Cheval', 'm', 'danseur mondain', "Il a tournoyé, il a tournoyé, puis il a traversé la fenêtre. Quelqu'un avait savonné la piste.", "Il m'a marché sur les pieds du 3 janvier au 14 mars. J'ai pris du 47."],
        ['Le critique est mort', 'theatre', 'Bertrand|Peudechose', 'm', 'critique dramatique', "Retrouvé sous le lustre. Il avait écrit que la pièce manquait d'éclat.", "Il avait écrit : « Un spectacle à dormir debout. » J'ai voulu l'allonger."],
        ['Coup de fourchette', 'restaurant', 'Prosper|Itérature', 'm', 'inspecteur des guides', "Il venait retirer une étoile au restaurant. Il en a vu trente-six.", "Il a demandé du ketchup. Avec la blanquette. Devant des enfants."],
        ['La diva a un chat dans la gorge', 'theatre', 'Aïda|Lagorge', 'f', 'cantatrice', "Elle visait le contre-ut. Une enclume l'a visée. L'enclume chantait plus juste, selon le pianiste.", "Son contre-ut a cassé mes lunettes, mes vitres et mon mariage."],
        ["Minuit, l'heure du crime", 'cabaret', 'Félix|Alarme', 'm', 'patron du cabaret', "Le patron est mort devant sa caisse, une feuille d'artichaut à la boutonnière. Personne ne sait d'où elle vient. Le brigadier l'a goûtée : ce n'est pas la saison.", "On m'a envoyé une lettre, signée d'un artichaut. Elle disait : « Il ne vous paiera jamais. » C'était vrai !"],
      ],
    },
    {
      title: 'La vie de château', year: 'Sologne, 1933', rank: 'Inspectrice adjointe', color: '#7fa05a',
      intro: [
        ['guy', "On vous demande à la campagne, Ective. Des gens très bien, qui s'assassinent entre eux depuis Louis XIV."],
        ['odette', "Et la feuille d'artichaut, commissaire ?"],
        ['guy', "Un artichaut n'a jamais tué personne. Oubliez ça. Vraiment. Oubliez."],
        ['justin', "J'ai pris des bottes, un filet à papillons et du saucisson. On ne sait jamais."],
      ],
      outro: [
        ['justin', "Quatre feuilles d'artichaut en dix affaires. J'ai commencé un herbier."],
        ['odette', "Chaque fois, une lettre pousse quelqu'un au crime. Quelqu'un dirige tout cela de loin. Un cerveau."],
        ['justin', "Ou un cœur. C'est le meilleur, dans l'artichaut."],
      ],
      cases: [
        ['Le colonel ne répond plus', 'manoir', 'Hippolyte|Desabreau', 'm', 'colonel en retraite', "Tué par une tête de cerf décrochée du mur. Le colonel l'avait chassé en 1902. Le cerf aura été patient.", "Il racontait la bataille de la Marne avec les petits-fours. Il ne restait jamais de petits-fours."],
        ['Partie de chasse', 'haras', 'Diane|Quatrechevaux', 'f', 'cavalière', "Elle a été désarçonnée par un ressort caché sous la selle. Le cheval a demandé un avocat.", "Son cheval avait sa chambre. Moi, je dormais sur la paille."],
        ["Le testament de l'oncle", 'chateau', 'Ildefonse|Deterre', 'm', 'oncle à héritage', "Il devait changer son testament à cinq heures. À cinq heures moins cinq, une armoire a eu un autre avis.", "Il me léguait sa collection de bouchons. SA COLLECTION DE BOUCHONS."],
        ['Garden-party', 'manoir', 'Capucine|Desprès', 'f', 'baronne', "Un maillet de croquet, un arceau tordu, une baronne étendue. Il lui restait un coup à jouer pour gagner.", "Elle déplaçait sa boule avec le pied. Tout le monde le voyait. Personne ne disait rien. J'ai craqué."],
        ['Le fantôme de la tour', 'chateau', 'Godefroy|Dehors', 'm', 'vicomte', "Selon la famille, c'est le fantôme. Selon moi, un fantôme ne laisse pas de miettes de biscotte.", "Il me réveillait la nuit en agitant des chaînes. Pour rire ! J'ai ri le dernier."],
        ['Le homard était presque parfait', 'manoir', 'Aliénor|Mandie', 'f', 'marquise', "La marquise a été pincée. Mortellement. Sur le buffet, quelqu'un a laissé une feuille d'artichaut à la vinaigrette.", "Elle m'a placé·e en bout de table, à côté du courant d'air. Et la lettre disait qu'elle recommencerait."],
        ['Botte secrète', 'haras', 'Lancelot|Dulavabo', 'm', "maître d'armes", "Percé à jour, puis percé tout court : une fourchette à escargots, plantée avec beaucoup d'élégance.", "En garde, il criait « Touché ! » avant même de toucher. À la longue, ça use."],
        ['Le tableau qui louchait', 'chateau', 'Rembrandt|Dargent', 'm', 'peintre officiel', "Il venait d'achever le portrait de famille. La famille s'est reconnue. C'est là que tout a basculé.", "Il m'a peint·e avec trois mentons. J'en ai deux, et un seul en semaine."],
        ['Thé, scones et arsenic', 'manoir', 'Millicent|Teapot', 'f', 'cousine anglaise', "Le thé avait un goût d'amande. La cousine l'a trouvé meilleur que d'habitude, ce qui en dit long sur l'habitude.", "Elle versait le lait AVANT le thé. Il y a des choses qu'on ne pardonne pas."],
        ['La nuit du gibier', 'chateau', 'Enguerrand|Père', 'm', 'duc', "Le duc est mort dans son plus beau costume, une couronne de feuilles d'artichaut sur la tête. Et cette fois, un mot : « À bientôt, Odette. M. »", "La lettre promettait le château à qui serait le plus rapide. Elle était signée M. Je n'ai pas demandé la suite, j'ai couru."],
      ],
    },
    {
      title: 'Le Désorient-Express', year: 'Paris-Istanbul, 1934', rank: 'Inspectrice', color: '#c9713a',
      intro: [
        ['odette', "« M. » m'écrit du Désorient-Express, le seul train qui ne sait pas où il va. J'ai pris deux billets."],
        ['justin', "J'ai la couchette du haut. J'ai aussi le mal des transports, je préfère le dire maintenant."],
        ['guy', "Revenez vite, Ective. Et surtout, ne trouvez rien. Je veux dire : ne trouvez rien de cassé."],
      ],
      outro: [
        ['odette', "Nous avons traversé onze pays, dont trois par erreur."],
        ['justin', "Le contrôleur m'a remis une enveloppe pour vous. Ça sent la vinaigrette."],
        ['moriartichaut', "Chère Odette, vous m'effeuillez, mais vous n'aurez pas mon cœur. Rendez-vous en mer. Professeur Moriartichaut."],
      ],
      cases: [
        ['Le train de minuit douze', 'gare', 'Désiré|Lalenteur', 'm', 'chef de gare', "Le chef de gare a été sifflé hors-jeu avec son propre sifflet. Le train est parti à l'heure. C'est surtout cela qui a choqué les voyageurs.", "« Quelques minutes de retard », disait-il. J'attends le 8 h 14 depuis 1929."],
        ['Terminus', 'train', 'Gontran|Sibérien', 'm', 'prince russe', "Un prince sans royaume, sans bagages et sans pouls. Il voyageait aussi sans billet, a précisé la compagnie.", "Il me devait trois roubles. Au cours actuel, c'est surtout une question de principe."],
        ['Couchette 7', 'train', 'Ronflette|Dubois', 'f', 'cantatrice en tournée', "Un oreiller, une corde à linge et beaucoup d'exaspération : le crime a été commis entre deux ronflements.", "Je n'avais pas dormi depuis Dijon. Nous étions à Belgrade."],
        ['La valise était trop lourde', 'gare', 'Samson|Soneffort', 'm', 'porteur', "Écrasé par une valise qui contenait une enclume, un piano pliant et une feuille d'artichaut.", "Il a posé ma valise dans le mauvais train. Mes chaussettes visitent la Bulgarie sans moi."],
        ['Le wagon restera froid', 'train', 'Bouillon|Decube', 'm', 'chef du wagon-restaurant', "Un virage, une soupière, un malheur. Sauf que la voie était droite.", "Son menu disait « poulet de Bresse ». La Bresse était à mille kilomètres et le poulet avait des écailles."],
        ['Partie de cartes en Bohême', 'train', 'Trèfle|Aquatrefeuilles', 'm', 'joueur professionnel', "Il avait cinq as en main. L'assassin aussi.", "Il trichait. Je le sais, je trichais également, et je perdais."],
        ['Contrôle des passeports', 'gare', 'Tampon|Encreur', 'm', 'douanier', "Le douanier a été officiellement déclaré mort, en trois exemplaires, tamponnés sur le front.", "Il me manquait le formulaire B12. Pour obtenir le B12, il faut le B13. Pour obtenir le B13..."],
        ['Le mécanicien voyait rouge', 'train', 'Casimir|Alavapeur', 'm', 'mécanicien', "Quelqu'un a remplacé le charbon par des boulets de canon. Il aurait pu s'en apercevoir plus tôt.", "Il klaxonnait à chaque vache. Vous savez combien il y a de vaches en Autriche ?"],
        ['La veuve de Constantinople', 'train', 'Olympe|Dechevet', 'f', 'veuve neuf fois', "Neuf maris disparus, une fortune, et un voile taché de vinaigrette. Cette fois, c'est elle qui manque à l'appel.", "J'allais devenir le dixième mariage. J'ai lu les petites lignes du contrat."],
        ['Le billet composté', 'train', 'Ulysse|Etpartit', 'm', 'espion', "Un espion si discret que personne n'a remarqué sa mort avant le dessert. Dans son chapeau, un plan de paquebot et une feuille d'artichaut.", "Il allait révéler qui est M. à Odette. On m'a payé en artichauts pour l'en empêcher. J'en ai pour l'hiver."],
      ],
    },
    {
      title: 'La croisière déraille', year: 'Atlantique, 1935', rank: 'Inspectrice principale', color: '#4f9fb8',
      intro: [
        ['odette', "Le Normandingue : trois cents mètres, quatre cheminées, un orchestre, et Moriartichaut quelque part à bord."],
        ['justin', "Le capitaine dit que le bateau est insubmersible. Il l'a dit en touchant du bois. Il a dû aller loin pour en trouver."],
        ['guy', "Je vous accompagne. Pour l'air marin. Et pour votre sécurité. Surtout pour le buffet."],
      ],
      outro: [
        ['justin', "J'ai compté : sept feuilles pendant la traversée. Et le commissaire avait encore oublié son parapluie sur les lieux."],
        ['odette', "Il oublie beaucoup de choses, en ce moment."],
        ['moriartichaut', "Vous nagez, Odette ! Venez donc sécher sur la Côte d'Azur. J'ai réservé pour vous. M."],
      ],
      cases: [
        ['Un homme à la mer', 'paquebot', 'Narcisse|Alaplage', 'm', 'passager de première', "Il est tombé à l'eau, puis remonté, puis retombé. L'enquête porte sur la seconde fois.", "Il avait réservé tous les transats avec sa serviette. TOUS. À cinq heures du matin."],
        ['La soute gardera le silence', 'ponts', 'Charbonnier|Chezsoi', 'm', 'soutier', "Retrouvé noir de la tête aux pieds. C'était son teint habituel, d'où les trois jours de retard dans la découverte.", "Il m'a serré la main avant le dîner du capitaine. J'étais en blanc."],
        ["L'iceberg du bar", 'paquebot', 'Glaçon|Dansleverre', 'm', 'barman', "Heurté par un bloc de glace en forme de cygne, au buffet. La coque du bateau n'a rien.", "J'avais demandé « sans glace ». Trois fois. En trois langues."],
        ['Bal masqué sous les tropiques', 'paquebot', 'Colombine|Tropical', 'f', 'reine du bal', "Tout le monde était déguisé en pirate. Douze témoins ont formellement reconnu un pirate.", "Nous avions le même costume. L'un de nous deux était de trop, et le mien m'allait mieux."],
        ['Le perroquet a tout vu', 'ponts', 'Coco|Tier', 'm', 'oiseleur', "Le perroquet répète : « Aaah, pas l'artichaut ! » C'est notre meilleur témoin depuis le début de la croisière.", "Son perroquet répétait mes conversations au dîner. Je parle beaucoup, dans mon bain."],
        ['Capitaine, ô mon capitaine', 'paquebot', 'Barnabé|Bord', 'm', 'capitaine', "Le capitaine a quitté le navire. Le premier, contre tous les usages, et les pieds devant.", "Il a annoncé « mer calme » avant chaque tempête. J'ai perdu trois dîners et un dentier."],
        ['Tournoi de galets', 'paquebot', 'Palmyre|Amide', 'f', 'championne de palet', "Le palet de pont pèse un kilo deux. Elle le sait, maintenant.", "Elle comptait les points à haute voix. Seulement les siens."],
        ["L'orchestre joue faux", 'paquebot', 'Clairon|Net', 'm', "chef d'orchestre", "Un coup de cymbales, un vrai. Le public a applaudi, et réclamé un bis que nous avons refusé.", "La même valse, dix-huit soirs de suite. Je l'entends encore. Tenez, là. Vous l'entendez ?"],
        ['Coup de chaud aux machines', 'ponts', 'Rivet|Eboulon', 'm', 'chef mécanicien', "Quelqu'un a serré un boulon de trop. Le sien.", "Il disait : « C'est normal, ce bruit. » Ce n'était pas normal. Ce n'était JAMAIS normal."],
        ['Dernière escale', 'paquebot', 'Télégraphe|Morse', 'm', 'radio de bord', "Il transmettait un message quand il a été interrompu. Le début dit : « Le professeur Moriartichaut est en réalité le comm... » Le reste est en pointillé.", "On m'a promis une cabine avec hublot si le message ne partait pas. J'avais une vue sur la chaudière."],
      ],
    },
    {
      title: 'Coups de soleil', year: "Côte d'Azur, 1936", rank: 'Commissaire adjointe', color: '#e0a23c',
      intro: [
        ['justin', "Premiers congés payés ! Je les passe avec vous, à chercher des cadavres. J'ai pris mon maillot."],
        ['odette', "« Le comm... » Le commandant ? Le commerçant ? Le comte Émile ? Le message s'arrête trop tôt."],
        ['guy', "Je dirais : le comique de la troupe. Affaire classée ! Qui veut une glace ?"],
      ],
      outro: [
        ['odette', "Dans le coffre du casino, j'ai trouvé un livre de comptes : une ligne par crime, et la somme versée ensuite à notre brigade."],
        ['justin', "Quelqu'un gagne de l'argent quand nous avons du travail ? Mais alors... c'est notre comptable !"],
        ['odette', "Nous n'avons pas de comptable, Justin. C'est bien ce qui m'inquiète."],
      ],
      cases: [
        ['Rien ne va plus', 'casino', 'Octave|Entout', 'm', 'croupier', "« Faites vos jeux », a-t-il dit. Quelqu'un a joué la lourde statue du hall, en plein sur lui.", "Je jouais le 17 depuis onze ans. J'ai enfin changé pour le 18. Il a souri. Et le 17 est sorti."],
        ['Le palace a six étoiles', 'palace', 'Gédéon|Tologie', 'm', 'directeur du palace', "Un chariot à bagages, un escalier, un directeur. Il manque la sixième étoile à l'hôtel, il en a vu largement assez.", "Il facturait la vue sur la mer. Au mètre. Même les yeux fermés."],
        ['Silence, on tue !', 'studio', 'Marcel|Uloïd', 'm', 'réalisateur', "La scène du meurtre était si réussie qu'il a fallu la tourner quatre fois. À la quatrième, le réalisateur n'a pas crié « Coupez ! ».", "Il a dit : « On la refait. » C'était la quatre-vingt-douzième. Il neigeait. En maillot."],
        ['Banco pour le banquier', 'casino', 'Crésus|Fauché', 'm', 'banquier', "Il est mort riche, ce qui n'est pas grave, et seul, ce qui serait étonnant.", "Il m'a prêté un parapluie quand il faisait beau, et il l'a repris dès la première goutte."],
        ['Crème solaire et châtiment', 'palace', 'Ambre|Solaire', 'f', 'reine de beauté', "Quelqu'un a remplacé l'huile à bronzer par de l'huile de friture. L'odeur était, je dois dire, appétissante.", "Elle s'est mise devant mon soleil le 1er août. Elle y était encore le 31."],
        ['Le cascadeur ne se relève pas', 'studio', 'Gadin|Dansleszescaliers', 'm', 'cascadeur', "Il avait sauté de trente immeubles sans une égratignure. Un tabouret lui a été fatal. On l'avait un peu scié.", "Chaque fois que je jouais bien, il tombait de quelque chose. Personne ne m'a jamais regardé·e."],
        ['La bouillabaisse du diable', 'palace', 'Rascasse|Marseille', 'm', 'chef étoilé', "Il refusait de donner la recette. Il l'a emportée avec lui, ainsi que la cuillère.", "Il m'a dit que ma mère faisait mal la rouille. On ne touche pas à ma mère. Ni à la rouille."],
        ['La vedette et son double', 'studio', 'Marlène|Dedietrich', 'f', 'vedette de cinéma', "Sa doublure jure qu'elle est la vraie. La vraie ne jure plus de rien.", "Elle exigeait que l'on baisse les yeux sur son passage. J'ai pris un réverbère. J'ai porté plainte. J'ai perdu."],
        ['Le coffre du troisième sous-sol', 'casino', 'Fermeture|Eclair', 'f', 'gardienne du coffre', "La gardienne du coffre l'a protégé jusqu'au bout. Sur la porte, le voleur a écrit « Merci ». Et il a pris un artichaut dans la corbeille.", "On m'avait promis la moitié du coffre. Il ne contenait qu'un livre de comptes. J'ai horreur de la lecture."],
        ["Feu d'artifice final", 'palace', 'Pétard|Mouillé', 'm', 'artificier', "Le bouquet final est parti avant l'heure, et à l'horizontale. Dans le ciel, les fusées ont dessiné un artichaut. C'était très réussi.", "M. voulait un artichaut vert. L'artificier avait prévu un cœur rose. Il a fallu trancher."],
      ],
    },
    {
      title: 'Paris savant', year: 'Exposition universelle, 1937', rank: 'Commissaire', color: '#8b7bd0',
      intro: [
        ['guy', "Toute la science du monde est à Paris, et elle tombe comme des mouches. Nos crédits ont doublé ! Quel malheur."],
        ['odette', "Vous souriez, commissaire."],
        ['guy', "C'est nerveux."],
        ['justin', "J'ai mis les feuilles d'artichaut bout à bout. Il en manque dix pour faire un légume entier."],
      ],
      outro: [
        ['justin', "Mademoiselle... J'ai comparé l'écriture de M. avec celle de ma feuille de congés. C'est la même."],
        ['odette', "Qui signe vos feuilles de congés, Justin ?"],
        ['justin', "Le commissaire Tare. Oh. Oh ! OH !"],
        ['moriartichaut', "« Sans crimes, pas de crédits. » Venez donc en discuter chez moi, Odette. Suivez l'odeur de vinaigrette."],
      ],
      cases: [
        ['La momie avait un pyjama', 'musee', 'Ramsès|Trois', 'm', 'égyptologue', "Il a été retrouvé enroulé dans trois cents mètres de bandelettes. La momie d'origine demande à récupérer sa place.", "Il m'a fait visiter toute la section des poteries. Huit heures. Il y en avait une deuxième."],
        ['Formule 1', 'universite', 'Atome|Crochu', 'm', 'chimiste', "Sa dernière expérience a parfaitement réussi. Hélas, quelqu'un avait échangé les étiquettes.", "Il a testé son savon sur mon chien. Mon chien est maintenant un chat."],
        ['Le pavillon du futur', 'expo', 'Eurêka|Jaitrouvé', 'f', 'inventrice', "Son robot ménager est notre premier suspect. Il a tout nettoyé, y compris les empreintes.", "Son grille-pain automatique m'a poursuivi·e jusqu'à la Bastille."],
        ["Un os dans l'enquête", 'musee', 'Diplodocus|Dupont', 'm', 'paléontologue', "Un fémur de soixante millions d'années, encore très efficace.", "Il a remonté le squelette avec un os de mon gigot. Depuis, il prétend que c'est un dinosaure nouveau."],
        ['Le grand oral', 'universite', 'Dictée|Pivot', 'f', "professeure d'orthographe", "Sur le tableau, à la craie, ses derniers mots. Sans une faute. Quelle classe.", "Un zéro pointé, en 1908, pour un accent circonflexe. Je l'ai attendue au tournant. Avec un T."],
        ['Vol au-dessus du planétarium', 'universite', 'Pluton|Déclassé', 'm', 'astronome', "Il cherchait une comète. Il a trouvé un pot de fleurs, venu lui aussi d'en haut.", "Il disait que l'univers tourne autour de rien. J'avais cru comprendre qu'il tournait autour de moi."],
        ['La tour prend garde', 'expo', 'Gustave|Riendutout', 'm', 'architecte', "Son pavillon penchait un peu. Quelqu'un a retiré la cale.", "Il a construit son pavillon devant ma fenêtre. J'avais une vue sur la tour. J'ai une vue sur un tuyau."],
        ['Le tableau était un faux', 'musee', 'Joconde|Souris', 'f', 'conservatrice', "Le tableau est faux, le gardien est faux, le cadre est faux. La victime, elle, est tout à fait authentique.", "J'ai prêté un dessin de mon fils. Elle l'a accroché. À l'envers. Et il s'est mieux vendu."],
        ['Mille volts', 'expo', 'Ampère|Emer', 'f', 'fée électricité', "Elle devait illuminer Paris à vingt et une heures. Paris attend encore, à la bougie.", "Elle a fait sauter les plombs de tout le quartier. Je venais de sortir le soufflé."],
        ['La leçon de botanique', 'universite', 'Cynara|Cardunculus', 'f', 'spécialiste des artichauts', "La seule personne capable d'identifier la variété d'artichaut de M. Elle venait d'écrire l'adresse du champ. Il ne manque que la rue, le numéro et la ville.", "Elle savait où poussent ces artichauts. M. m'a dit : « Coupez-la à la racine. » J'ai pris ça au pied de la lettre."],
      ],
    },
    {
      title: "Cœur d'artichaut", year: 'Quelque part en Bretagne, 1938', rank: 'Commissaire divisionnaire', color: '#8fb84a',
      intro: [
        ['odette', "Guy Tare. Mon commissaire. Depuis sept ans, il commande des crimes par la poste pour sauver son budget."],
        ['justin', "Et il m'a refusé un tampon encreur. Avec tout cet argent !"],
        ['moriartichaut', "Bienvenue en Bretagne, Odette ! J'ai invité tous vos anciens coupables. Ils sont ravis. La Passoire a encore ouvert ses portes."],
        ['odette', "Dix affaires, Justin. On enlève les feuilles une à une. Et au bout, il y a le cœur."],
      ],
      outro: [
        ['guy', "Sept ans ! Sept ans que je vous donne du travail, Ective ! Une carrière pareille, ça se commande, ça ne s'improvise pas !"],
        ['odette', "Vous auriez pu simplement demander une rallonge au ministère, commissaire."],
        ['guy', "J'ai rempli le formulaire en 1930. J'attends toujours la réponse."],
        ['justin', "Et voilà, elle est arrivée ce matin. C'est oui."],
        ['odette', "Il est parti à la Passoire. Il en sortira sûrement jeudi. On m'a proposé son bureau. J'ai demandé qu'on change la plante verte : c'était un artichaut."],
        ['justin', "Le téléphone sonne, madame la commissaire divisionnaire. Quelqu'un vient de mourir. On y va ?"],
        ['odette', "On y va, Justin. Prenez la loupe. Un petit peu."],
      ],
      cases: [
        ["La route de l'abbaye", 'abbaye', 'Ermite|Bernard', 'm', 'ermite très entouré', "Il vivait seul depuis quarante ans. Le jour de sa mort, il recevait sept personnes. On n'est jamais assez prudent.", "Il avait fait vœu de silence. Et il le répétait à tout le monde."],
        ['Le champ du départ', 'repaire', 'Épouvantail|Desmoineaux', 'm', 'gardien du champ', "Le gardien se tenait debout au milieu des artichauts, les bras écartés. Il a fallu deux jours pour s'inquiéter.", "Il me faisait peur. C'était son métier, je sais. Il le faisait trop bien."],
        ['Crypte ou double', 'abbaye', 'Sépulcre|Blanchi', 'm', 'fossoyeur', "Il avait creusé une tombe en trop. Quelqu'un n'aime pas le gaspillage.", "Il m'a pris mes mesures. « Pour plus tard », il disait. En sifflotant."],
        ['Mise en boîte', 'repaire', 'Conserve|Desardines', 'f', 'contremaîtresse', "La conserverie produit huit cents boîtes à l'heure. La huit cent unième était plus grande que les autres.", "Elle chronométrait mes pauses. J'ai arrêté son chronomètre."],
        ['Le moine copiste', 'abbaye', 'Enluminure|Delampe', 'm', 'faussaire', "C'est lui qui recopiait les lettres de M. Il laissait une faute dans chacune, par conscience professionnelle.", "Il a écrit mon nom avec deux fautes, sur mon propre contrat de crime. J'ai ma fierté."],
        ['Vinaigrette mortelle', 'repaire', 'Moutarde|Aunez', 'f', 'cuisinière de M.', "Trois cuillères d'huile, une de vinaigre et dix gouttes de curare. L'assaisonnement était équilibré.", "De l'artichaut le matin, le midi et le soir. J'ai rêvé d'un œuf dur. Elle a dit non."],
        ['Le bal des évadés', 'abbaye', 'Barreau|Scié', 'm', 'directeur de la Passoire', "Le directeur de la prison était venu récupérer ses pensionnaires. Il avait oublié d'apporter les clés. Et le mur.", "Il voulait que nous rentrions. Avant le dessert !"],
        ['Le laboratoire vert', 'repaire', 'Chlorophylle|Aumenthe', 'f', 'savante folle', "Elle a créé un artichaut de deux mètres, doté d'un caractère difficile. On les avait présentés trop vite.", "Son artichaut géant m'a regardé·e. Je vous jure qu'il m'a regardé·e. J'ai paniqué, et j'ai poussé quelqu'un."],
        ["L'avant-dernière feuille", 'repaire', 'Secrétaire|Particulier', 'm', 'bras droit de M.', "Le bras droit de Moriartichaut allait tout avouer. Il avait même préparé un discours, avec des remerciements.", "Il prenait trente pour cent sur chaque crime. Trente ! Et les frais de port étaient à ma charge."],
        ['Le cœur', 'repaire', 'Artichaut|Premier', 'm', 'sosie officiel de M.', "Le masque est tombé : sous le costume de Moriartichaut, il n'y avait qu'un sosie, et il est mort. Le vrai est ici, parmi les suspects. Je le connais depuis sept ans. Il me doit encore un café.", "Eh bien oui, Moriartichaut, c'est moi ! Le sosie réclamait des congés payés. Des congés ! Chez un génie du crime !", { k: 'guy', w: ['justin'] }],
      ],
    },
  ];

  /* ---------- Partie libre : victimes et circonstances tirées au sort ---------- */
  const FREE = {
    how: ["a été retrouvé·e sous un lustre qui n'avait rien demandé.", 'a reçu un jambon de sept kilos, lancé avec précision.', "a bu un café beaucoup plus serré que d'habitude.", 'a glissé sur un savon déposé là par une main experte.', "a ouvert un colis marqué « N'ouvrez pas ».", "a été assommé·e avec un dictionnaire, à la lettre M.", "a croisé la route d'une armoire normande, en chute libre.", 'a mangé un champignon que tout le monde avait reconnu, sauf la victime.', 'a été étourdi·e par un camembert de 1919.', "a pris un coup de parapluie, un jour de grand soleil.", "a perdu un duel à la fourchette à huîtres.", "est tombé·e de très haut, avec beaucoup d'aide.", 'a été enseveli·e sous sa propre collection de timbres.', "a reçu un trombone. L'instrument, pas l'attache."],
    then: ["Le brigadier Ptipeu a fouillé les lieux. Il a retrouvé son sandwich.", "Personne n'a rien vu, mais tout le monde a un avis.", "Les suspects sont coopératifs. C'est toujours mauvais signe.", 'Le médecin est formel : la victime ne viendra pas au dîner.', "Le chien n'a pas aboyé. Il n'y a pas de chien. J'ai noté quand même.", "Un suspect a proposé d'avouer si cela pouvait aller plus vite. J'ai refusé, par principe.", "J'ai bouclé les lieux. Le brigadier est resté coincé dehors.", 'On a retrouvé une empreinte de pas. La mienne.'],
    why: ["Il fallait que ça tombe sur quelqu'un.", "On m'avait servi le vin dans un verre à eau. Devant tout le monde.", "« Tu as pris un peu de poids, non ? » Voilà. Ce furent ses derniers mots.", "Dix ans à finir mes phrases à ma place. J'ai mis un point.", "J'ai prêté un livre en 1924. Je l'ai revu hier. Il servait à caler un meuble.", "Ce rire. Vous ne l'avez jamais entendu, ce rire.", "C'était mon anniversaire. Personne n'a rien dit. J'ai voulu marquer la date.", "On m'a appelé·e « machin » pendant tout le week-end.", "On applaudissait à la fin de chacun de mes éternuements. Vous tiendriez combien de temps, vous ?", "Ma place. C'était MA place.", "La victime connaissait la fin de mon roman policier. Et elle me l'a racontée.", "Une phrase commençait par « Sans vouloir te vexer ». Je n'ai pas attendu la suite."],
  };

  const api = { CHAPTERS, FREE };
  if (typeof module !== 'undefined') module.exports = api; else root.Story = api;
})(this);
