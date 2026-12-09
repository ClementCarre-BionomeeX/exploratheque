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
- [ ] Probabilités dés (branche probas) — en cours
- [ ] Labyrinthes partie 1 : boîte à outils, intro, arbre binaire, serpentin, fil d'Ariane, atelier libre (branche labyrinthes) — en cours
- [ ] Atomes : données PubChem, 118 fiches, tableau, duel, quiz (branche atomes) — en cours
- [ ] Cartes : 7 livres (branche cartes) — en cours
- [ ] Labyrinthes : autres méthodes (Aldous-Broder… unicursal)
- [ ] Ateliers à blocs (labyrinthes, dés)
