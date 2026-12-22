# Couverture des specs « ordinateur » (rayon Les robots)

Tranche : les 26 livres de `rayons/robots/livres` qui racontent l'ordinateur, du transistor au programme
(code surtout dans `rayons/robots/logique/`, et `rayons/robots/blocs/` pour « Programmer avec des blocs »).

Lancer la tranche : `cd tests && SPECS='../specs/cpu/**/*.feature' RAPPORT=/tmp/rapport-cpu.json npx cucumber-js`
Dernier passage (21/12/2026) : 30 fonctionnalités, 402 scénarios, 402 réussis (3 358 étapes).

Deux sortes de fichiers :

- `specs/cpu/0x-*.feature` : 6 fonctionnalités par thème, qui existaient avant (le moteur, le juge, les ateliers à blocs) ;
- `specs/cpu/livres/<livre>.feature` : une fonctionnalité par livre (24 fichiers).

Les scénarios marqués `@navigateur` passent par l'écran (Chrome sans fenêtre) ; les autres interrogent
directement les modules du site (moteur, juge, émulateur).

## Livre par livre

| Livre | Fonctionnalité(s) | Scénarios (dont navigateur) | Ce qui est décrit |
|---|---|---|---|
| porte-transistor | `livres/porte-transistor.feature` | 14 (6) | circuits à transistors NON / NON-ET / NON-OU, table à remplir, niveaux t-non, t-et, t-ou |
| portes-logiques | `livres/portes-logiques.feature` ; `01-labo-logique.feature` | 11 (11) + 15 | tables de vérité de chaque porte, « tout essayer », la boîte mystère, vrais gestes sur le plan |
| non-et | `livres/non-et.feature` | 10 (5) | réserve « seulement NON-ET », défis montés à la main (porte, 3 fils, Vérifier), OU exclusif → boîte OU-X |
| aiguillages | `livres/aiguillages.feature` | 13 (4) | aiguilleur, décodeur, aiguilleur de bus ; hypothèse, juge, boîtes |
| horloge | `livres/horloge.feature` | 6 (4) | l'horloge, le chronogramme, le clignotant |
| memoire | `livres/memoire.feature` ; `01` | 7 (3) | bascule RS, verrou, bascule D (photo au front montant) |
| registres | `livres/registres.feature` ; `01` | 7 (2) | registre 4 et 8 bits, compteur ; juge au chronogramme |
| additionneur | `livres/additionneur.feature` ; `02-calcul-ual.feature` | 10 (3) + 8 | demi-additionneur, additionneur complet, 4 et 8 bits, la retenue |
| soustraction | `livres/soustraction.feature` ; `02` | 15 (3) | complément, soustracteur, comparateur |
| operations | `livres/operations.feature` | 8 (2) | ET / OU sur 8 bits, décalage |
| ual | `livres/ual.feature` ; `02` | 14 (5) | sélecteur, UAL, accumulateur |
| bus | `livres/bus.feature` ; `03-bus-memoire.feature` | 7 (4) + 4 | robinet, « chacun son tour », conflit sur le bus |
| binaire | `livres/binaire.feature` | 7 (7) | lire un octet, les lampes, l'hypothèse sur 255 |
| memoire-vive | `livres/memoire-vive.feature` ; `03` | 14 (4) | case, RAM-4, RAM-16, RAM-64, RAM-256 ; tableau des cases |
| suivre-programme | `livres/suivre-programme.feature` | 8 (4) | une instruction = un octet, CP, RI, chercher les instructions |
| unite-controle | `livres/unite-controle.feature` | 17 (5) | séquenceur, décodeur d'instruction, table de commande à cocher, UC |
| processeur | `04-processeur.feature` | 19 (6) | l'émulateur (tic par tic, programmes de référence), le processeur monté en boîtes, les pages du livre avec hypothèse d'abord |
| du-bloc-au-binaire | `livres/du-bloc-au-binaire.feature` | 8 (6) | l'assembleur pas à pas, trois langues côte à côte, le grand voyage (arbre récapitulatif) |
| programmer-octets | `livres/programmer-octets.feature` | 7 (7) | l'éditeur de case (instruction, adresse, nombre, fils), juge des défis écrits en octets |
| programmer-processeur | `05-programmer-processeur.feature` | 25 (25) | blocs → octets, étiquettes, erreurs, défis (hypothèse, verdict, indices), sauvegarde |
| programmer-blocs | `livres/programmer-blocs.feature` | 31 (16) | le robot sur sa grille : erreurs, juges des 6 défis et grilles d'essai ; blocs posés en les touchant, hypothèses, « Montre-moi », « le même si dans chaque atelier », bac à sable |
| souris-processeur | `livres/souris-processeur.feature` ; `06-processeur-labyrinthe.feature` | 12 (7) + 18 (5) | le périphérique labyrinthe, bonk, décodeur et UC de la souris, processeur labyrinthe (9 programmes) |
| souris-programmer | `livres/souris-programmer.feature` ; `06` | 4 (4) | l'exemple, le menu des labyrinthes, « 🎲 Un autre » ; les défis (solutions, hypothèse, verdict) sont dans `06` |
| processeur-v2 | `livres/processeur-v2.feature` | 48 (15) | 26 instructions sur deux octets, 7 programmes d'essai, les 8 niveaux de l'étage 🧭, case 210 + X, dé, pile d'assiettes, labyrinthe qu'on casse, vitesse |
| processeur-generateur | `livres/processeur-generateur.feature` ; `06` | 19 (18) | le compilateur (blocs ↔ code machine), défis jugés sur 40 graines avec hypothèse, compteur d'instructions, mode libre |
| labo-logique | `livres/labo-logique.feature` ; `01` | 16 (16) | l'arbre (ouvert / fermé / réussi), jouer un niveau de ses mains, plan libre, « 🎁 Mettre en boîte », bibliothèque, mode libre, tout oublier |

Les 56 niveaux de l'arbre sont tous nommés dans au moins un scénario. Ceux qui ont un montage de référence
(53 : tous sauf les 3 niveaux à transistors, joués dans leur livre) le voient passer devant le juge côté moteur
(« Le juge accepte le montage de référence… ») ; le niveau « Le processeur » est comparé tic par tic à
l'ordinateur de référence dans `04`. Pour chaque livre qui a un défi, au moins un est joué en entier dans le
navigateur (hypothèse, juge, boîte rangée, texte de bravo).

## Ce qui n'est volontairement pas couvert, et pourquoi

- **Glisser-déposer des blocs Blockly.** Les blocs sont posés en les touchant dans la réserve (le vrai geste du
  site) quand le scénario le dit ; les programmes longs (solutions, programmes faux) sont chargés par l'API de
  l'atelier, et l'étape le dit (« est chargé »). Rejouer un glisser Blockly de 40 blocs serait lent et fragile.
- **Monter à la main les gros niveaux** (UAL, RAM, UC, processeurs). Le montage de référence est chargé sur le
  plan (« est chargé sur le plan du défi ») ; les vrais gestes (poser, tirer un fil, basculer, Vérifier) sont
  couverts sur les petits niveaux (portes-logiques, non-et, labo-logique).
- **Le dessin exact** (SVG des portes, du processeur, du labyrinthe, couleurs) : on vérifie les états
  (lampe allumée, murs cassés, ligne allumée), pas les pixels.
- **Les valeurs tirées au hasard** : la vitesse mesurée (« Combien de temps ? »), la graine de « 🎲 Un autre dé »,
  les moyennes du compteur d'instructions. On vérifie leur forme et leur ordre (plus longue barre, 1 à 9999…),
  pas le nombre.
- **« 💾 Mes projets »** (sauvegarde par projet) et la navigation générale du livre : parties communes, hors tranche.
- **Les textes de cours** (paragraphes, encadrés, sources) : seuls les textes qui apparaissent après un geste
  (bravo, « Montre-moi », comparaison de l'hypothèse) sont vérifiés.
- **Chaque défi × chaque erreur possible** : un ou deux refus du juge par livre, choisis pour leur phrase.
