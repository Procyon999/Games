# Flacons : suivi du projet

Dernière mise à jour : 26 décembre 2026

## En bref

Jeu de tri de couleurs dans des flacons, pour des enfants d'environ 10 ans, jouable sur smartphone.
C'est un jeu web installable (PWA) en HTML, CSS et JavaScript simples : ni framework, ni compilation, ni serveur, ni coût.

- **Jeu en ligne :** https://procyon999.github.io/Games/Flacons/ (respecter les majuscules)
- **Dépôt public :** https://github.com/Procyon999/Games, branche `main`
- **État :** version 1 en ligne et jouable.

## Ce qui est fait

- **Partie libre :** Facile (4 couleurs), Moyen (6), Difficile (8), Expert (10), avec l'option « couches mystère ». Énigmes générées au hasard, avec solution garantie.
- **Difficultés à débloquer :** Facile est toujours ouverte. Moyen, Difficile et Expert s'ouvrent quand on réussit dans la quête le premier niveau qui a autant de couleurs (aujourd'hui 2-3, 4-3 et 6-2), avec un écran de félicitations et un feu d'artifice tiré par les flacons. Une difficulté déjà gagnée avant cette règle reste ouverte.
- **Histoire 2, « Les couleurs inventées » :** 7 chapitres de 5 niveaux où l'on mélange les couleurs, ouverte après le chapitre 4 de l'histoire 1, où le chemin se sépare. On peut mener les deux histoires dans l'ordre qu'on veut. Rangs supplémentaires et grand feu d'artifice à la fin de chaque histoire.
- **Partie libre « Mélanger » :** quatre difficultés, ouvertes en avançant dans l'histoire 2.
- **Contenu fermé visible en grisé :** les modes libres et l'histoire 2 sont affichés avec un cadenas et ce qu'il faut faire dans la quête pour les ouvrir.
- **Quête, histoire 1 :** 7 chapitres de 5 niveaux, une histoire, des décors qui se recolorent, 1 à 3 étoiles par niveau, 9 rangs.
- **Aides :** annulation illimitée, 3 indices, 1 flacon supplémentaire.
- **Réglages :** musique, bruitages, symboles sur les couleurs, recommencer l'histoire 1 ou 2 (les modes ouverts et l'autre histoire sont gardés), ou tout effacer.
- **Style graphique « atelier d'alchimiste » :** verre, liquides pailletés, râtelier et table en bois, rayons de soleil. Tout est dessiné par le code, sauf la texture de bois.
- **Musique et bruitages :** quatre morceaux à tour de rôle, sur tous les écrans. Bruitages de verre, d'eau, de liège et de bois, accordés sur la musique.
- **Sauvegarde** de la progression et de la partie en cours, et jeu hors connexion.

## Organisation

Le dépôt `Games` peut accueillir plusieurs jeux : un dossier autonome par jeu. Tout ce qui concerne Flacons est ici :

| Emplacement (dans `Flacons/`) | Contenu |
|---|---|
| `index.html` | Page du jeu. Ne pas déplacer : l'adresse en ligne en dépend |
| `js/story.js` | Textes, niveaux, étoiles requises par chapitre, rangs, décors, Luma |
| `js/story2.js` | Même chose pour l'histoire 2 |
| `js/mix.js` | Règles des mélanges : recettes, générateur, solveur |
| `js/logic.js` | Règles, générateur d'énigmes, solveur, calcul des étoiles |
| `js/art.js` | Dessin : flacons, liquides, bois, lumière, couleurs du jeu |
| `js/game.js` | Écrans, animations, sauvegarde |
| `js/audio.js` | Musique (liste `TRACKS`, volumes en haut du fichier) et bruitages |
| `musics/` | Les quatre morceaux |
| `css/style.css` | Apparence |
| `fonts/`, `icons/`, `img/` | Police (Vollkorn, licence libre OFL), icônes, texture de bois |
| `manifest.webmanifest` | Nom et icônes de l'application installée |
| `sw.js` | Fonctionnement hors connexion. Ne pas déplacer |
| `tests/` | Tests automatiques (ne font pas partie du jeu) |
| `SUIVI.md` | Ce document |

Réglages courants :

- **Difficulté d'un niveau :** `levels` dans `story.js`. `c` = nombre de couleurs (12 au maximum), `m: 1` = couches mystère, `s` = numéro d'une énigme choisie pour sa difficulté (chapitre 7).
- **Niveaux de mélange :** `levels` dans `story2.js`, expliqué en haut du fichier. Changer `b`, `o`, `l` ou `e` oblige à choisir une nouvelle énigme `s`.
- **Recettes :** `RECIPES` dans `mix.js`.
- **Moment où s'ouvre l'histoire 2 :** `FORK` dans `game.js` (3 = après le chapitre 4). Les textes de l'histoire 2 sont écrits pour ce moment : ils ne doivent rien révéler de la fin de l'histoire 1.
- **Étoiles pour ouvrir un chapitre :** `gate` dans `story.js` et `story2.js`. Chaque histoire compte ses propres étoiles.
- **Difficultés de la partie libre :** `DIFFS` dans `game.js`. Le niveau qui les ouvre est calculé d'après `levels` : changer `c` dans la quête peut le déplacer.
- **Sévérité des étoiles :** `limits` dans `logic.js`.

## Tester et publier

Essayer sur PC : ouvrir `index.html` dans un navigateur.

Tests automatiques (Node.js et Google Chrome nécessaires, environ 30 s) :

Depuis le dossier `Flacons` :

```
cd tests
npm install --no-save puppeteer-core
npm test
```

Ils jouent les niveaux 6 à 35 de l'histoire 1 et les 35 de l'histoire 2, et vérifient l'annulation, les aides, le déblocage des difficultés, plusieurs tailles d'écran et le mode hors connexion. Les captures vont dans `tests/captures`.

Publier : faire un commit, puis un push sur `main`. GitHub Pages met le site à jour en une à deux minutes. Fermer puis rouvrir le jeu sur le téléphone, avec une connexion, pour avoir la nouvelle version.

## À savoir avant de modifier

- **Ne pas changer sans raison** la clé `flacons.v1` (`game.js`) : la progression des enfants serait perdue.
- **Difficulté mesurée** (part des parties gagnées par un joueur simulé qui joue au hasard « raisonnable ») : chapitres 1 à 4 entre 35 et 100 %, chapitre 5 entre 12 et 49 %, chapitre 6 entre 5 et 24 %, chapitre 7 de 4 % à 0,4 %.
- **Règles des mélanges :** le ballon rond (2 doses) est le seul endroit où l'on mélange, et il refuse tout mélange inutile. Un flacon à étiquette n'accepte que sa couleur et ne la rend pas. Un flacon plein n'est bouché que si sa couleur ne sert plus à une recette. Les doses sont comptées juste.
- **Difficulté de l'histoire 2** (mesurée le même jour et avec le même joueur que l'histoire 1, dont le chapitre 4 donne 45 à 73 %) : niveaux 1 et 2 à 100 % pour apprendre, fin du chapitre 1 vers 65 %, chapitre 2 de 95 à 38 %, chapitre 3 de 64 à 40 %, chapitre 4 de 50 à 41 %, chapitre 5 de 45 à 25 %, chapitre 6 de 58 à 12 %, chapitre 7 de 12 à 2 %. Au plus 14 flacons.
- **Énigmes de la quête :** elles sont toujours les mêmes, car leur graine dépend du chapitre et du niveau. Modifier le générateur ou `c` change les énigmes, pas les étoiles déjà gagnées.
- **Nombre de niveaux :** « 5 par chapitre » est écrit en dur à plusieurs endroits de `game.js`.
- **Nouveau fichier du jeu :** l'ajouter à la liste `FILES` de `sw.js`, sinon il manquera hors connexion.
- **Autres jeux du dépôt :** ils partagent le même espace de stockage dans le navigateur. Donner à chacun sa propre clé de sauvegarde et son propre nom de cache (ici `flacons.v1` et `flacons-…`).
- **Étoiles :** le seuil vient d'une bonne solution trouvée par le solveur, pas forcément la plus courte.
- **Progression :** elle reste sur chaque appareil. Rien n'est partagé entre téléphones, et effacer les données du navigateur l'efface aussi.
- **Bouchon :** il signale un flacon terminé. Ne pas en mettre ailleurs dans une partie.
- **Musique :** la page télécharge un morceau (environ 3 Mo) quand son tour vient, puis le garde pour jouer hors connexion. Pour en remplacer un, changer aussi son nom de fichier. Un nouveau morceau sonnera juste avec les bruitages s'il est en si♭ ou mi♭ majeur (ou sol ou do mineur).
- **Couches mystère :** les reflets sur la table ne montrent que les couleurs visibles, sinon ils trahiraient l'énigme.
- **Dépôt public :** ne jamais y mettre de prénom, de photo ou d'information personnelle.

## Reste à vérifier

- [ ] Les sons, jamais écoutés pendant le développement
- [ ] L'affichage et la fluidité sur iPhone (tests faits seulement dans Chrome sur PC)
- [ ] Les mélanges avec les enfants : le ballon et les étiquettes sont-ils compris sans aide ?
- [ ] La difficulté avec les enfants : trop facile, trop dure, chapitres bloqués par manque d'étoiles ?

## Idées pour la suite

Rien n'est décidé, à choisir selon les retours des enfants.

- [ ] Plusieurs profils sur un même appareil
- [ ] Un défi du jour, identique pour tous
- [ ] Des flacons ou décors à débloquer avec les étoiles
- [ ] De nouveaux chapitres

