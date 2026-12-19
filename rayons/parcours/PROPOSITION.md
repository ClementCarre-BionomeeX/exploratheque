<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Parcours : proposition (audit du 19/12)

Prérequis : une seule source, `rayons/parcours/prerequis.js` (livre → [{ id, pourquoi }]), 175 livres, 151 en ont,
189 liens directs, sans cycle ni doublon transitif (`node tests/parcours-check.mjs`). Les arbres se calculent à partir du but.

## Les parcours (nom — but — livres)
1. 🖥️ De l'atome au processeur — robots/souris-processeur (Le processeur labyrinthe) — 32 livres, 24 étages
2. 🏗️ Le grand chantier : le processeur qui fabrique des labyrinthes — robots/processeur-generateur — 47 livres (1 + 3 qui se rejoignent)
3. 🤖 Construire un robot — robots/atelier-robot — 13 livres
4. 🧩 Fabriquer des labyrinthes — labyrinthes/atelier-blocs — 12 livres
5. 🏁 Sortir du labyrinthe — labyrinthes/course — 9 livres
6. 🏘️ Des labyrinthes aux réseaux — villes/atelier — 8 livres
7. 🃏 Compter les chances (cartes) — cartes/pieges — 7 livres
8. 🎲 Le hasard des dés — probabilites/atelier-blocs — 4 livres
9. ⚖️ Faire de la science — science/vrai-ou-utile — 6 livres
10. 🌊 Plonger dans les abysses — vivant/fabrique-abysses — 5 livres
11. 🍄 Le monde des champignons — vivant/ni-plante-ni-animal — 5 livres
12. 🧑‍🎨 Créer un personnage — creer/perso-fabrique — 6 livres
13. 📓 Écrire une histoire — creer/methode-melanger — 9 livres
14. 🏷️ Ce que je crée m'appartient — creer/ma-licence — 4 livres

Pas retenus (pas de vraie progression de 4 livres ou plus) : insectes, « Tout le vivant », mythes et genres, la BD (2 livres),
« Créer et raconter » d'un seul tenant (la BD ne s'appuie pas sur les livres d'histoire : voir trou n° 5).

## Les 5 trous les plus importants (détail dans TROUS.md)
1. **« C'est quoi, un atome ? »** : la base de tout le parcours n° 1 est l'Atelier de chimie, un gros livre à part qui ne garde pas
   de progression « lu » (on le marque lu en l'ouvrant depuis le parcours). Un livre court (noyau, électrons du dehors) manque.
2. **« Programmer avec des blocs »** : cinq ateliers à blocs (labyrinthes, dés, robot, processeur, souris) supposent si / tant que /
   répéter / variable ; chacun le réexplique à sa façon. Un livre commun d'algorithmique manque.
3. **« Fractions et pourcentages »** : les dés et la science s'en servent ; seul « Compter les chances » (cartes) les explique.
4. **« La lumière et les couleurs »** : couleurs des abysses, couleurs sans peinture des insectes, LED et photodiode, photons.
5. **« Raconter en images »** : rien ne relie l'atelier de BD aux livres d'histoire et de personnage.
