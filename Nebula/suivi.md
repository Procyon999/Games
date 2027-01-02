# Opération Nébula : suivi du projet

Dernière mise à jour : 2 janvier 2027.

## En bref

Jeu d'exploration et de curiosité pour smartphone, pensé pour des enfants qui lisent bien. Six planètes en 3D, quatre missions par planète (24 en tout), un classeur de fiches, un quiz, et une station spatiale à construire librement avec les pièces gagnées.
Jeu web installable (PWA) en HTML, CSS et JavaScript simples, comme Flacons et Murder : ni compilation, ni serveur, ni coût. La 3D utilise three.js, copié dans le dossier.

- **Adresse :** https://procyon999.github.io/Games/Nebula/ (respecter les majuscules)
- **État :** version 3 en ligne (six planètes, 24 missions). Fiche de fin de mission et nouvelles récompenses en ligne (janvier 2027). Schémas des expériences en ligne.

## Décisions prises

- Voyage en 3D, missions en 2D (sauf le voyage dans le sang, en 3D).
- Motivation : construire sa station. La construction reste une **récompense** : chaque pièce se gagne et se compte (voir « Les récompenses »).
- Six planètes avec quatre missions chacune, toutes libres d'accès, pour repérer ce qui plaît. Station spatiale et inventeurs sont réunis sur Turbina, plantes et corps humain sur Vivalia.
- Langues : français et anglais pour commencer. L'anglais se lit toujours à l'écran ; la voix est celle de l'appareil, et le jeu marche sans elle.
- Pas de chrono, pas de note, pas de vie perdue. Trois indices de plus en plus précis, puis Boulon le fait avec l'enfant. On peut toujours passer, faire une pause ou changer de monde.
- Le coin des parents (dans les réglages) montre des traces de curiosité, pas des résultats. Rien ne quitte l'appareil.

## Les récompenses

- **Au départ :** seulement la petite scène de la station. Boulon est unique.
- **Brique de base** (les six premières de la boîte) : une à la fin de chaque mission, et une par bonne réponse au quiz, la première fois seulement. **L'enfant choisit** laquelle, rien n'est tiré au sort. Une erreur ne coûte rien, la question revient plus tard.
- **Pièce spéciale :** une à la fin de chaque défi, la première fois. Ordre dans `gains` (`data.js`) : une par mission.
- **Réserve :** 24 pièces spéciales déjà dessinées attendent de futures missions (`reserve` dans `data.js`). Elles sont invisibles dans le jeu, sauf si elles ont été gagnées avant ce changement.
- **Compteur :** pièces possédées (`owned`) moins pièces posées. Enlever ou annuler rend la pièce.

## Navigation sur une planète

Premier niveau : les quatre missions, le classeur, le quiz, les questions curieuses et les expériences. Chacun ouvre son écran, rangé par mission, et la flèche remonte d'un niveau. **Seul ce qui est débloqué s'affiche** : un écran encore vide n'apparaît pas dans le menu.
À la fin d'une mission, l'enfant choisit sa brique puis arrive sur la **fiche de la mission**, qui réunit de quoi aller plus loin : défi, quiz, questions curieuses, expérience, jeux à refaire.
Avant chaque jeu, une fiche explique le concept. Elle rejoint le classeur après le jeu. Les fiches de découverte y entrent dès qu'elles sont lues. Une question du quiz n'apparaît que si sa fiche est dans le classeur.

## Les missions

| Planète | Mission | Jeux | Défi | Fichier |
|---|---|---|---|---|
| **Turbina** (technologie) | La Lune qui tombe | Canon en orbite, fronde spatiale | Murs d'astéroïdes | `espace.js` |
| | Le bal du ciel | Phases de la Lune, ordre des planètes | Phases cachées, éclipses | `espace2.js` |
| | Les machines obéissantes | Engrenages, robot à programmer | Vitesse des roues | `invention.js` |
| | Lumière et gros bras | Circuit électrique, bascule | Plusieurs caisses | `invention2.js` |
| **Vivalia** (biologie) | La serre qui fait la tête | Serre, miroirs | Grandes grottes | `plantes.js` |
| | Les graines voyageuses | Abeille et pollen, graines | Toiles d'araignée | `plantes2.js` |
| | Mission globule rouge | Battre le cœur, voyage dans le sang | Globule blanc | `corps.js` |
| | La machine à bouger | Squelette, muscles du bras | Fruits qui bougent | `corps2.js` |
| **Énigma** (détectives) | La comète en sucre | Lampe spéciale, neuf suspects, code de César | Qui ment ? | `enquete.js` |
| | Le fantôme du musée | Cinq différences, coffre à code | Codes plus longs | `enquete2.js` |
| | Le phare qui parle | Code morse, qui était où ? | Jusqu'à cinq suspects | `enquete3.js` |
| | Le voleur d'ombres | Ombres, fausse pièce à la balance | Neuf pièces, deux pesées | `enquete3.js` |
| **Babélia** (langues) | L'atelier des mots | Préfixes et suffixes, nom ou verbe | Mots à deux métiers | `langue2.js` |
| | La phrase en panne | Phrases à remettre en ordre, accords | a / à, et / est… | `langue2.js` |
| | Hello, little robot! | Écouter et toucher, mots cousins | Big, small, not | `langue2.js` |
| | Simon says… | Simon says, phrases anglaises | Poser une question | `langue2.js` |
| **Numéria** (nombres) | Le marché des nombres | Le compte est bon, rectangles | Grands nombres | `nombre2.js` |
| | Le palais des miroirs | Symétrie, pavage | Deux miroirs, diagonale | `nombre2.js` |
| | La machine secrète | Sudoku de fruits, règle cachée | Sudoku 6 × 6 | `nombre2.js` |
| | La pizzeria du hasard | Fractions, chances | Fractions à ajouter | `nombre2.js` |
| **Chronoterra** (histoire, géographie) | La machine à remonter le temps | Frise, fouilles | Frise des inventions | `temps2.js` |
| | Le tour du monde | Continents et océans, où habitent-ils ? | Latitude et longitude | `temps2.js` |
| | La France en morceaux | Villes, boussole | Diagonales, carte tournée | `temps2.js` |
| | L'atelier des anciens | Chiffres romains, Moyen Âge ou pas ? | 4, 9, 49 | `temps2.js` |

Chaque mission terminée débloque aussi ses trois questions curieuses et son expérience à faire en vrai. L'enquête change de coupable à chaque partie.

## Organisation (dans `Nebula/`)

| Emplacement | Contenu |
|---|---|
| `js/mondes/*.js` | Les missions (voir le tableau). Pour `langue`, `nombre` et `temps` : les jeux dans `langue.js`, les textes des quatre missions dans `langue2.js`. Pour les autres : jeux puis textes dans le même fichier |
| `js/dessins.js`, `js/dessins2.js` | Dessins des fiches |
| `js/dessins3.js` | Schémas des expériences « À essayer en vrai » (champ `draw` de `real`) : comment faire, jamais la réponse |
| `css/style.css`, `css/jeux.css` | Aspect général, puis nouveaux jeux de la version 3 |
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
- **Nouvelle mission :** un nouveau fichier qui finit par `Mondes.add('monde', mission)`, et une pièce de plus dans `gains`, à prendre dans `reserve`. L'ordre des missions sur une planète est l'ordre de chargement des fichiers dans `index.html` : **toujours ajouter à la fin**.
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

Ils jouent les 24 missions et les défis, refont les jeux avec de vrais gestes, vérifient le quiz, le compteur, la reprise d'une ancienne partie, que chaque niveau a une solution, la station, cinq tailles d'écran et le mode hors connexion. `node all.js temps1 gestes3` n'en lance qu'une partie. Captures dans `tests/captures`.

Publier : commit puis push sur `main`. En ligne une à deux minutes après.

## À savoir avant de modifier

- **Ne pas changer** la clé `nebula.v1` ni les noms des pièces, des mondes et des fiches (`id`) : la station et la progression seraient perdues. `migre` et `migre3` (`game.js`) reprennent les parties des versions 1 et 2. Les anciens noms de mondes sont dans `ANCIEN` (`data.js`).
- **Jeux en 3D :** la zone de jeu est posée par-dessus la 3D. Elle doit laisser passer le doigt (`pointer-events: none`), sinon rien ne bouge.
- **Nouveau fichier :** l'ajouter à `FILES` dans `sw.js` et augmenter le numéro de `CACHE`.
- **three.js est en version 0.159** exprès : c'est la dernière qui marche en ouvrant `index.html` directement.
- **Dépôt public :** ne jamais y mettre de prénom, de photo ou d'information personnelle. Les notes personnelles restent sur le PC (voir `.gitignore`).

## Reste à vérifier

- [ ] Les sons et la musique, jamais écoutés
- [ ] La fluidité sur un vrai téléphone, surtout le voyage dans le sang et une grande station
- [ ] L'affichage sur iPhone
- [ ] La difficulté avec de vrais joueurs, surtout la fronde spatiale, « Qui ment ? », les accords, les fractions et les phrases anglaises
- [ ] La voix anglaise, qui dépend de l'appareil

## Idées pour la suite

Rien n'est décidé, à choisir selon les réactions.

- [ ] Des habitants qui se promènent dans la station
- [ ] Une chasse aux petits secrets cachés sur la carte
