# Opération Nébula : suivi du projet

Dernière mise à jour : 2 janvier 2027.

## En bref

Jeu d'exploration et de curiosité pour smartphone, pensé pour des enfants qui lisent bien. Cinq mondes en 3D, une mission par monde, et une station spatiale à construire librement avec les pièces gagnées.
Jeu web installable (PWA) en HTML, CSS et JavaScript simples, comme Flacons et Murder : ni compilation, ni serveur, ni coût. La 3D utilise three.js, copié dans le dossier.

- **Adresse :** https://procyon999.github.io/Games/Nebula/ (respecter les majuscules)
- **État :** version 1 terminée, testée sur PC, en ligne depuis le 2 janvier 2027.

## Décisions prises

- Voyage en 3D, missions en 2D (sauf le voyage dans le sang, en 3D).
- Motivation : construire sa station. Chaque pièce gagnée est utilisable sans limite.
- Cinq mondes avec une mission chacun, pour repérer ce qui plaît.
- Pas de chrono, pas de note, pas de vie perdue. Trois indices de plus en plus précis, puis Boulon le fait avec l'enfant. On peut toujours passer, faire une pause ou changer de monde.
- Le coin des parents (dans les réglages) montre des traces de curiosité, pas des résultats. Rien ne quitte l'appareil.

## Les missions

| Monde | Format | Jeux | Défi |
|---|---|---|---|
| Station spatiale | Viser et observer | Canon en orbite, fronde spatiale | Murs d'astéroïdes |
| Plantes | Expérimenter | Serre, miroirs | Grandes grottes |
| Corps humain | Arcade et rythme | Battre le cœur, voyage en globule rouge | Globule blanc |
| Détectives | Observer et déduire | Lampe spéciale, neuf suspects, code de César | Qui ment ? |
| Inventeurs | Construire et programmer | Engrenages, robot à programmer | Vitesse des roues |

Chaque mission finit par trois questions à ouvrir, une question libre à écrire, et une expérience à faire en vrai. L'enquête change de coupable à chaque partie.

## Organisation (dans `Nebula/`)

| Emplacement | Contenu |
|---|---|
| `js/mondes/*.js` | Un fichier par monde : ses jeux, et ses textes tout en bas (`mission`) |
| `js/data.js` | Liste des mondes, introduction, crédits des photos |
| `js/pieces.js` | Pièces de construction, couleurs, mouvements |
| `js/station.js`, `js/carte.js`, `js/scene.js` | Construction, carte 3D, socle 3D |
| `js/game.js` | Écrans, carnet, coin des parents, sauvegarde |
| `js/audio.js` | Musique et bruitages |
| `js/art.js` | Icônes et Boulon |
| `img/` | Photos libres de droits. Auteurs dans `CREDITS` (`data.js`), affichés dans les réglages |
| `tools/icones.js` | Fabrique les icônes |
| `tests/` | Tests automatiques |

## Faire évoluer

- **Changer un texte ou une question :** en bas du fichier du monde. Sans risque.
- **Étapes d'une mission (`steps`) :** `dit` (dialogue), `jeu`, `fait` (découverte, avec photo ou dessin). `gain` est le numéro de la pièce gagnée, d'après `gains` dans `data.js`.
- **Nouveau jeu :** une fonction `(zone, api, options)` qui appelle `api.say`, `api.part`, `api.win` et renvoie `{ stop, hint(n), solve }`.
- **Nouvelle pièce :** un `add(...)` dans `pieces.js`.
- **Musique :** déposer les MP3 dans `musics/` (noms sans espace ni accent), écrire leurs noms sans `.mp3` dans `TRACKS` en haut de `audio.js`. Sans morceau, le jeu invente une ambiance, différente pour chaque monde. Les bruitages sont en ré majeur.

## Tester et publier

Essayer sur PC : ouvrir `index.html`. Tests (Node.js et Google Chrome nécessaires), depuis `tests` :

```
npm install --no-save puppeteer-core
npm test
```

Ils jouent les cinq missions et les défis, refont chaque jeu avec de vrais gestes, vérifient que chaque niveau a une solution, la station, cinq tailles d'écran et le mode hors connexion. `node all.js espace gestes` n'en lance qu'une partie. Captures dans `tests/captures`.

Publier : commit puis push sur `main`. En ligne une à deux minutes après.

## À savoir avant de modifier

- **Ne pas changer** la clé `nebula.v1` ni les noms des pièces et des mondes : la station et la progression seraient perdues.
- **Ajouter une étape au milieu** d'une mission décale les découvertes déjà notées dans le carnet.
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

- [ ] Une deuxième mission dans les mondes préférés
- [ ] Des habitants qui se promènent dans la station
- [ ] Une chasse aux petits secrets cachés sur la carte
