# Relève — où en est L'Exploratheque

Site : https://clementcarre-bionomeex.github.io/exploratheque/ (dépôt public ClementCarre-BionomeeX/exploratheque, Pages sur main racine).

## Organisation du travail
- `main` = ce qui est en ligne. Chaque rayon est construit sur sa branche, dans son propre dossier :
  `~/exploratheque-probas` (probas), `~/exploratheque-labyrinthes`, `~/exploratheque-atomes`, `~/exploratheque-cartes`.
  On fusionne dans main quand un lot marche, puis on pousse.
- Guide pour écrire un livre : ECRIRE-UN-LIVRE.md. Tests : `node tests/verif.cjs <adresse> capture.png 1280 800` (Chrome système).
- Questions en suspens : `rayons/<rayon>/QUESTIONS.md`.

## État (09/12)
- [x] Socle : étagère, moteur double page, progression, polices locales, atelier de chimie copié (gros-livres/), QR.
- [x] Blockly 12.3.1 copié dans vendor/blockly (avec msg/fr.js).
- [x] Probabilités dés : 6 livres (fusionné 09/12). Moteur rayons/probabilites/moteur/des.js (API en tête du fichier)
- [x] Labyrinthes partie 1 (fusionné 09/12) : boîte à outils rayons/labyrinthes/boite (LISEZMOI.md), secret, arbre binaire, serpentin, Aldous-Broder, fil d'Ariane, chasse et tue, atelier libre ; tests/lab-juge.cjs
- [x] Atomes (fusionné 09/12) : données rayons/atomes/donnees (SOURCES.md, construire.py), tableau, 118 fiches, duel, quiz
- [x] Cartes : 7 livres (fusionné 09/12), tests/cartes-check.mjs
- [ ] Labyrinthes : autres méthodes (Aldous-Broder… unicursal)
- [x] Atelier à blocs des dés (fusionné 09/12) : rayons/probabilites/moteur/atelier-blockly.js, tests/atelier-blocs.cjs
- [x] Atelier à blocs des labyrinthes (fusionné 09/12) : rayons/labyrinthes/blocs/, 10 programmes, bouton « Voir en blocs » via livreMethode, tests/blocs-laby.cjs
- [x] Labyrinthes : Prim, Kruskal, Wilson, Eller, division (fusionné 09/12), tests/lab-juge-2.cjs
- [ ] Labyrinthes bizarres (branche laby-bizarres) — en cours

## Passe de finition (demandée par Clément le 09/12, à faire APRÈS les activités)
- [ ] Dans chaque application, un lien bien visible vers la bibliothèque pour choisir une autre activité (aujourd'hui seulement « ← Étagère » en haut à gauche du livre, et un bouton en bas à gauche dans l'Atelier de chimie).
- [ ] Atelier à blocs des labyrinthes : même retour possible que pour les dés (« où sont les blocs ? ») ; son menu a des catégories, dont une dynamique (boîtes) qui empêche le menu toujours ouvert tel quel.
- [ ] Atelier à blocs des dés à 1024 px : la réserve de blocs est large (blocs Relances), le programme est un peu à l'étroit (le bouton Agrandir aide).
