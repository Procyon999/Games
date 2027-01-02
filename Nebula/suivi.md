# Opération Nébula : suivi du projet

Dernière mise à jour : 2 janvier 2027.

## En bref

Jeu d'exploration et de curiosité pour smartphone, pensé pour des enfants qui lisent bien. Cinq mondes en 3D, deux missions par monde, un classeur de fiches, un quiz, et une station spatiale à construire librement avec les pièces gagnées.
Jeu web installable (PWA) en HTML, CSS et JavaScript simples, comme Flacons et Murder : ni compilation, ni serveur, ni coût. La 3D utilise three.js, copié dans le dossier.

- **Adresse :** https://procyon999.github.io/Games/Nebula/ (respecter les majuscules)
- **État :** version 2 terminée et testée sur PC (janvier 2027).

## Décisions prises

- Voyage en 3D, missions en 2D (sauf le voyage dans le sang, en 3D).
- Motivation : construire sa station. La construction reste une **récompense** : chaque pièce se gagne et se compte (voir « Les récompenses »).
- Cinq mondes avec deux missions chacun, toutes libres d'accès, pour repérer ce qui plaît.
- Pas de chrono, pas de note, pas de vie perdue. Trois indices de plus en plus précis, puis Boulon le fait avec l'enfant. On peut toujours passer, faire une pause ou changer de monde.
- Le coin des parents (dans les réglages) montre des traces de curiosité, pas des résultats. Rien ne quitte l'appareil.

## Les récompenses

- **Au départ :** seulement la petite scène de la station. Boulon est unique.
- **Brique de base** (les six premières de la boîte, au choix) : une par bonne réponse au quiz. Chaque question ne rapporte qu'une fois. Une erreur ne coûte rien, la question revient plus tard.
- **Pièce spéciale :** une à la fin de chaque mission et de chaque défi, la première fois seulement. Ordre dans `gains` (`data.js`) : mission 1, défi 1, mission 2, défi 2.
- **Compteur :** pièces possédées (`owned`) moins pièces posées. Enlever ou annuler rend la pièce.

## Navigation sur une planète

Premier niveau : classeur, quiz, les deux missions, questions curieuses, expériences. Chacun ouvre son écran, et la flèche remonte d'un niveau.
Avant chaque jeu, une fiche explique le concept. Elle rejoint le classeur après le jeu. Les fiches de découverte y entrent dès qu'elles sont lues. Une question du quiz n'apparaît que si sa fiche est dans le classeur.

## Les missions

| Monde | Format | Jeux | Défi |
|---|---|---|---|
| Station spatiale | Viser et observer | Canon en orbite, fronde spatiale | Murs d'astéroïdes |
| Plantes | Expérimenter | Serre, miroirs | Grandes grottes |
| Corps humain | Arcade et rythme | Battre le cœur, voyage en globule rouge | Globule blanc |
| Détectives | Observer et déduire | Lampe spéciale, neuf suspects, code de César | Qui ment ? |
| Inventeurs | Construire et programmer | Engrenages, robot à programmer | Vitesse des roues |
| Station spatiale 2 | Observer et ranger | Phases de la Lune, ordre des planètes | Phases cachées, éclipses |
| Plantes 2 | Guider et associer | Abeille et pollen, graines voyageuses | Toiles d'araignée |
| Corps humain 2 | Assembler et coordonner | Squelette, muscles du bras | Fruits qui bougent |
| Détectives 2 | Comparer et déduire | Cinq différences, coffre à code | Codes plus longs |
| Inventeurs 2 | Relier et équilibrer | Circuit électrique, bascule | Plusieurs caisses |

Chaque mission apporte aussi trois questions curieuses et une expérience à faire en vrai. L'enquête change de coupable à chaque partie.

## Organisation (dans `Nebula/`)

| Emplacement | Contenu |
|---|---|
| `js/mondes/*.js` | Un fichier par mission (`espace.js`, `espace2.js`…) : ses jeux, et ses textes tout en bas (`mission`) |
| `js/dessins.js` | Dessins des fiches |
| `js/data.js` | Liste des mondes, introduction, crédits des photos |
| `js/pieces.js` | Pièces de construction, couleurs, mouvements |
| `js/station.js`, `js/carte.js`, `js/scene.js` | Construction, carte 3D, socle 3D |
| `js/game.js` | Écrans, carnet, coin des parents, sauvegarde |
| `js/audio.js` | Musique et bruitages |
| `js/art.js` | Icônes, Boulon, outils communs des mini-jeux (toile, pièces à glisser) |
| `img/` | Photos libres de droits. Auteurs dans `CREDITS` (`data.js`), affichés dans les réglages |
| `tools/icones.js` | Fabrique les icônes |
| `test.html` | Page pour tester chaque mini-jeu un par un, avec une case à cocher. Elle se remplit toute seule à partir des missions |
| `tests/` | Tests automatiques |

## Faire évoluer

- **Changer un texte ou une question :** en bas du fichier du monde. Sans risque.
- **Nouvelle mission :** un nouveau fichier qui finit par `Mondes.add('monde', mission)`, et deux pièces de plus dans `gains`.
- **Étapes d'une mission (`steps`) :** `dit` (dialogue), `concept` (fiche avant un jeu), `jeu`, `fait` (découverte, avec photo ou dessin).
- **Enquête en plusieurs étapes :** ajouter `chaine: 'Son nom'` à la mission. « Rejouer un jeu » et `test.html` proposent alors un seul bouton, qui enchaîne tous ses jeux.
- **Nouvelle question de quiz (`quiz`) :** `[fiche, question, [bonne réponse, fausse, fausse], explication]`. Le jeu mélange les réponses. **L'ajouter à la fin de la liste**, sinon les réussites se décalent.
- **Nouveau jeu :** une fonction `(zone, api, options)` qui appelle `api.say`, `api.part`, `api.win` et renvoie `{ stop, hint(n), solve }`.
- **Nouvelle pièce :** un `add(...)` dans `pieces.js`.
- **Musique :** déposer les MP3 dans `musics/` (noms sans espace ni accent), écrire leurs noms sans `.mp3` dans `TRACKS` en haut de `audio.js`. Sans morceau, le jeu invente une ambiance, différente pour chaque monde. Les bruitages sont en ré majeur.

## Tester et publier

Tester les jeux à la main : ouvrir `test.html`. Toucher un jeu le lance tout de suite, sans fiche ni dialogue. Les cases sont gardées dans le navigateur (`nebula.essais`) et la vraie partie n'est jamais modifiée. Une nouvelle mission demande d'ajouter son fichier dans `index.html` **et** `test.html`.

Essayer sur PC : ouvrir `index.html`. Tests (Node.js et Google Chrome nécessaires), depuis `tests` :

```
npm install --no-save puppeteer-core
npm test
```

Ils jouent les dix missions et les défis, refont les jeux avec de vrais gestes, vérifient le quiz, le compteur, la reprise d'une ancienne partie, que chaque niveau a une solution, la station, cinq tailles d'écran et le mode hors connexion. `node all.js espace gestes` n'en lance qu'une partie. Captures dans `tests/captures`.

Publier : commit puis push sur `main`. En ligne une à deux minutes après.

## À savoir avant de modifier

- **Ne pas changer** la clé `nebula.v1` ni les noms des pièces, des mondes et des fiches (`id`) : la station et la progression seraient perdues. `migre` (`game.js`) reprend les parties de la version 1.
- **Jeux en 3D :** la zone de jeu est posée par-dessus la 3D. Elle doit laisser passer le doigt (`pointer-events: none`), sinon rien ne bouge.
- **Nouveau fichier :** l'ajouter à `FILES` dans `sw.js` et augmenter le numéro de `CACHE`.
- **three.js est en version 0.159** exprès : c'est la dernière qui marche en ouvrant `index.html` directement.
- **Dépôt public :** ne jamais y mettre de prénom, de photo ou d'information personnelle. Les notes personnelles restent sur le PC (voir `.gitignore`).

## Reste à vérifier

- [ ] Les sons et la musique, jamais écoutés
- [ ] La fluidité sur un vrai téléphone, surtout le voyage dans le sang et une grande station
- [ ] L'affichage sur iPhone
- [ ] La difficulté avec de vrais joueurs, surtout la fronde spatiale et « Qui ment ? »

## Idées pour la suite

Rien n'est décidé, à choisir selon les réactions.

- [ ] Des habitants qui se promènent dans la station
- [ ] Une chasse aux petits secrets cachés sur la carte
