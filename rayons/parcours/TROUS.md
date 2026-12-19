<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Parcours : livres orphelins et trous (19/12)

Recalculer la liste des orphelins : `node tests/parcours-check.mjs --orphelins`.

## Orphelins : livres dans aucun parcours (64)
Ce ne sont pas des erreurs : ils ont souvent des prérequis (et leurs pages de fin les montrent), mais ne mènent à aucun but.
- **Labyrinthes** : chasse-et-tue, wilson, eller, division, automate, hilbert, fractal, unicursal, atelier-libre
  (variantes et « bizarres » : à côté des parcours 4 et 5).
- **Dés** : au-moins, attendre-le-6, non-transitifs, forme-des. **Atomes** : duel, qui-suis-je, materiaux-anciens.
- **Villes** : carrefour.
- **Vivant** : fiches-especes, duel-especes, qui-suis-je-vivant, zoom-tailles, sources-chaudes, chute-de-baleine,
  cle-determination, scarabee-loupe, metamorphose, records-insectes, compter-insectes, pas-de-geant, couleurs-insectes,
  bousier-etoiles, bombardier, sporee, ronds-sorcieres, champignons-zombies (le vivant se lit surtout « à la pioche »).
- **Science** : cause-ou-hasard, carnet, intuitions, remise-en-question, etre-sur.
- **Robots** : atelier-puce, fabriquer-puce, vitesse-sens, actionneurs, engrenages, capteurs-tablette, roues-pattes, bras-robot,
  du-bloc-au-binaire, labo-logique, securite, fabriquer-led, fabriquer-electroaimant, moteur-simple, aller-plus-loin.
- **Créer** : histoire-ameliorer, histoire-libre, mythes-familles, voyage-heros, contes-propp, genres, mythes-pourquoi,
  bd-lire, atelier-bd.

## Trous : notions utilisées sans livre qui les explique
**En cours (19/12, validé par Clément, écrits sur d'autres branches)** : les trous 1 à 5 deviennent des livres —
atomes/atome (« C'est quoi, un atome ? »), robots/programmer-blocs (« Programmer avec des blocs », id à confirmer),
probabilites/fractions (« Fractions et pourcentages »), « La lumière et les couleurs » (rayon science ou atomes, à fixer),
creer/raconter-images (« Raconter en images »). Ils seront branchés dans prerequis.js après la fusion (pas avant : ils ne sont
pas encore dans les catalogues de cette branche). Suggestions de branchement : tableau et electricite ← atome ; les 6 ateliers à
blocs ← programmer-blocs ; somme-deux-des ← fractions ; couleurs-abysses, couleurs-insectes, jonction-pn ← lumière ;
atelier-bd ← raconter-images ← histoire-chemin (ce qui ferait un vrai parcours « Créer et raconter » jusqu'à la BD).

1. **C'est quoi, un atome ?** (noyau, électrons du dehors, couches) — utilisé par robots/electricite, semi-conducteurs, dopage,
   atomes/tableau, vivant/bioluminescence. Aujourd'hui : l'Atelier de chimie (gros livre à part, sans « lu ») et le modèle de Bohr
   dans science/modeles. Proposition : un livre court atomes/atome, prérequis de tableau et electricite.
2. **Programmer avec des blocs** (instruction, répéter, si, tant que, variable, pile) — utilisé par labyrinthes/atelier-blocs,
   probabilites/atelier-blocs, robots/atelier-robot, robots/programmer-processeur, robots/souris-programmer,
   robots/processeur-generateur. Chacun réexplique. Proposition : « Mon premier programme » (rayon robots ou labyrinthes).
3. **Fractions et pourcentages** — utilisés par tous les dés (somme-deux-des est une feuille), science/bonne-experience,
   vivant/compter-insectes ; expliqués seulement dans cartes/compter.
4. **La lumière et les couleurs** (le spectre, pourquoi le rouge disparaît, les photons) — vivant/couleurs-abysses,
   bioluminescence, couleurs-insectes, robots/jonction-pn (LED, photodiode), robots/suiveur-ligne (infrarouge).
5. **Raconter en images** — la BD (bd-lire, atelier-bd) ne s'appuie sur aucun livre d'histoire ou de personnage.
6. **L'énergie** (la pile qui s'use, la nourriture, la chaîne alimentaire) — neige-marine, sources-chaudes, decomposeurs,
   robots/electricite, moteur.
7. **Les aimants** (pôles, attirer et repousser) — robots/electroaimant et moteur les supposent en partie (à vérifier).
8. **La moyenne** — attendre-le-6 l'explique, mais science/mesurer et vivant/compter-insectes s'en servent sans prérequis.

## Mise à jour du 19/12
Les 5 livres des trous principaux sont écrits et branchés dans prerequis.js : atomes/atome, robots/programmer-blocs, probabilites/fractions, atomes/lumiere-couleurs, creer/raconter-images (+ parcours « Faire sa BD »).
