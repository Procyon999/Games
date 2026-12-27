# Odette Ective (Murder) : suivi du projet

Dernière mise à jour : 27 décembre 2026

## En bref

Jeu de déduction pour smartphone, sur le principe du murdoku : placer les suspects sur le plan grâce à leurs témoignages, puis désigner le coupable. Ton parodique, France des années 1930.
Jeu web installable (PWA) en HTML, CSS et JavaScript simples, comme Flacons : ni framework, ni compilation, ni serveur, ni coût.

- **Jeu en ligne :** https://procyon999.github.io/Games/Murder/ (respecter les majuscules)
- **Dépôt public :** https://github.com/Procyon999/Games, branche `main`
- **État :** version 1 en ligne et jouable.

## Règles

1. Une seule personne par ligne et par colonne.
2. On peut se trouver sur une case vide, un siège, un lit ou un tapis, pas sur une table, une armoire, etc.
3. Tout le monde dit la vérité, même l'assassin.
4. La victime se place aussi. Le coupable est la seule personne présente dans sa pièce.

## Décisions prises

- Coupable : seul **avec la victime** (règle du murdoku d'origine).
- Ton : parodie, noms en jeux de mots, aucun détail sanglant.
- Musique : quatre MP3 fournis, joués à tour de rôle.

## Ce qui est fait

- **Histoire :** 80 affaires en 8 chapitres, de 4 x 4 à 9 x 9, racontées par Odette Ective. Un fil rouge (le professeur Moriartichaut), des dialogues, un grade par chapitre, 1 à 3 étoiles par affaire.
- **Partie libre :** 5 niveaux, affaires inventées à l'infini. Stagiaire est ouvert, les autres s'ouvrent après les affaires 10, 30, 50 et 70. Les niveaux fermés sont grisés, avec une jauge.
- **Énigmes :** une seule solution, toujours trouvable par déduction. Vérifié pour les 80.
- **Aides :** noter, rayer, annuler, indice expliqué, objets et pièces entourés quand on touche un témoin.
- **Dessin :** 51 personnages, 53 objets et 62 pièces, entièrement dessinés par le code.
- **Sons :** quatre morceaux à tour de rôle, en commençant par un morceau au hasard, et 15 bruitages accordés avec eux.
- **Sauvegarde** de la progression et des parties en cours, et jeu hors connexion.

## Organisation

| Emplacement (dans `Murder/`) | Contenu |
|---|---|
| `js/story.js` | Chapitres, dialogues, affaires, aveux, phrases de la partie libre |
| `js/data.js` | Objets, pièces, lieux, suspects |
| `js/logic.js` | Règles, solveurs, générateur, réglage des difficultés (`LEVELS`) |
| `js/puzzles.js` | Les 80 énigmes. Fabriqué par un outil, ne pas modifier à la main |
| `js/text.js` | Témoignages, définitions et explications des indices |
| `js/portraits.js`, `js/art.js` | Dessin des personnages, des objets et des pièces |
| `js/audio.js` | Musique (`TRACKS`) et bruitages |
| `js/game.js` | Écrans, parties, sauvegarde. Niveaux libres dans `DIFFS` |
| `tools/enigmes.js` | Refabrique `puzzles.js` (environ 15 s) |
| `tools/textes.js` | Affiche tous les témoignages, pour relecture |
| `tools/mesure.js`, `tools/icones.js` | Mesure du générateur, fabrication des icônes |
| `tests/` | Tests automatiques |

## Ajouter ou remplacer une musique

1. Déposer les MP3 dans `musics/` (noms sans espace ni accent).
2. Écrire leurs noms, sans `.mp3`, dans `TRACKS` en haut de `js/audio.js`.
3. Le volume est `MUSIC`. Si la liste est vide, le code joue une ambiance de contrebasse et de vibraphone.
4. Pour remplacer un morceau, changer aussi son nom de fichier, sinon les téléphones gardent l'ancien.

Les quatre morceaux sont en mi majeur (mesuré), et les bruitages en do# mineur, qui utilise les mêmes notes. Pour une autre tonalité, changer `KEY`. Chaque morceau (environ 4 Mo) est téléchargé quand son tour vient, puis gardé pour jouer hors connexion.

## Tester et publier

Essayer sur PC : ouvrir `index.html` dans un navigateur.

Tests (Node.js et Google Chrome nécessaires), depuis `Murder/tests` :

```
npm install --no-save puppeteer-core
npm test
```

Ils jouent les 80 affaires et les 5 niveaux libres, et vérifient les aides, la reprise, les erreurs, le lecteur de musique, six tailles d'écran et le mode hors connexion. Captures dans `tests/captures`.

Publier : commit puis push sur `main`. GitHub Pages met le site à jour en une à deux minutes.

## À savoir avant de modifier

- **Changer un texte** (récit, aveu, dialogue) dans `story.js` est sans risque.
- **Changer un lieu, une victime, un suspect, une pièce, un objet ou le générateur** oblige à relancer `node tools/enigmes.js`, puis les tests. Les énigmes changent, pas les étoiles gagnées.
- **Aveux :** le coupable est tiré au sort, donc ils doivent convenir à un homme comme à une femme. « ·e » dans le texte ne s'affiche que pour une femme. Seule l'affaire 80 a un coupable imposé.
- **« Nous étions deux »** n'est jamais dit : cela trahirait presque le coupable.
- **Ne pas changer** la clé `murder.v1` (`game.js`) : la progression serait perdue.
- **Nouveau fichier du jeu :** l'ajouter à `FILES` dans `sw.js` et augmenter le numéro de `CACHE`.
- **Dépôt public :** ne jamais y mettre d'information personnelle.

## Reste à vérifier

- [ ] Les sons, jamais écoutés (seuls leurs niveaux ont été mesurés)
- [ ] L'affichage et la fluidité sur un vrai téléphone, surtout iPhone et grilles 9 x 9 (cases d'environ 41 px)
- [ ] La difficulté ressentie : la progression a été réglée avec un solveur, pas avec des joueurs

## Idées pour la suite

Rien n'est décidé.

- [ ] Affaire du jour, identique pour tous
- [ ] Fichier des suspects, avec le nombre d'arrestations de chacun
- [ ] Zoom sur le plan pour les petits écrans
