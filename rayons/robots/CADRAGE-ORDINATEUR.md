# Cadrage — « Comment pense un ordinateur » : du transistor au CPU (atelier qui grandit)

Demande de Clément (15/12) : un atelier qui grandit, des portes logiques jusqu'au CPU ; chaque montage réussi devient un composant du niveau suivant ; « on démarre de tout en bas et on va tout en haut ! gros chantier ».

## 0. En une page
- **Diagnostic** : le labo des circuits (rayons/robots/circuits, ~1 000 lignes) résout des circuits en courant continu à l'équilibre (analyse nodale) : pas de transistor, pas de temps, donc pas de mémoire. Il ne peut pas porter un CPU (des milliers de portes, des millions de tics).
- **Direction recommandée** : un moteur LOGIQUE séparé (0/1, pas à pas, avec état), un seul « Labo de logique » qui grandit avec une bibliothèque de composants par profil (synchronisée comme le reste), des livres courts pour expliquer chaque étage ; le lien avec l'électricité passe par la planche semi-conducteurs et un livre-pont « porte NON avec un transistor ».
- **On garde** : le grand plan de travail (zoom, défilement, sélection multiple, branche labo-grand) factorisé en module commun ; Blockly (blocs-lignes) pour programmer le CPU ; profils + synchro.
- **On ne fait pas** : simuler le CPU au niveau des électrons ou du courant (trop lent, rien à gagner pour comprendre).
- **Questions restantes** : Q1 à Q4 ci-dessous, toutes appliquées par leur recommandation.

## 1. Diagnostic (lu)
- rayons/robots/circuits/solveur.js : MNA continu, LED/diode à seuil, condensateur ignoré ; pieces.js : 15 types de pièces, aucun transistor ; bac.js : grille fixe C×Lg (trop petite, retour de Clément).
- Le site a déjà : Blockly 12.3.1 vendorisé avec conventions tactiles (4 ateliers), profils locaux par joueur (commun/profils.js), synchro GitHub (commun/synchro.js), tests Playwright à 3 tailles.

## 2. Recommandation
Moteur à portes événementiel (évaluation par niveaux, un « délai de porte » par tic pour que les boucles mémorisent et que les oscillations se voient), boîtes imbriquées compilées une fois testées en fonctions rapides (« modèle utile » dit à l'enfant), fils multi-bits affichés comme un seul bus épais avec sa valeur.

## 3. Options
1. **Moteur logique séparé + boîtes compilées (recommandé)** : rapide (CPU à plusieurs kHz en navigateur), juste, ouvrable jusqu'aux transistors.
2. Étendre le solveur électrique (transistors + temps) : fidèle à l'électricité, mais des milliers de résolutions de matrices par tic ; rejeté (trop lent au-delà de quelques portes).
3. Tout en boîtes « magiques » dès le début : rapide à faire, mais l'enfant ne construit plus rien ; rejeté (contraire à la demande).

## 4. Coût (estimation)
8 vagues d'agents ; environ 1 à 3 h d'agent par vague (médiane 2 h), soit ~15-25 h d'agent au total. Dérapage possible : le CPU et sa programmation en blocs (vagues 6-7), la performance sur tablette, les gestes au doigt sur de gros montages.

## 5. Garder / jeter
Garder : plan de travail commun, Blockly, profils/synchro, style des livres. Jeter : rien de l'existant ; le labo des circuits reste tel quel (électricité), relié par le livre-pont.

## 6. Risques et signaux précoces
- Lenteur sur tablette → mesure dès la vague 1 (1 000 portes, tics/s) dans le test.
- Plan de travail illisible quand ça grossit → boîtes + bus dès la vague 1, « tout voir », zoom sémantique (on n'affiche l'intérieur d'une boîte qu'en l'ouvrant).
- Saut de difficulté trop grand (complément à 2, cycle d'instruction) → chaque étage a un livre explicatif + chronogramme expliqué + défis courts.
- Données d'atelier lourdes à synchroniser → une boîte = sa définition (pas d'état), quelques Ko.

## 7. Questions (appliquées par leur recommandation)
- Q1 : bits du CPU → 8 bits de données, 4 à 8 bits d'adresse (16 puis 256 cases). Reco : 8/8. **Révisé à la vague 3 (C-L32) : 8 bits de données, 4 bits d'adresse pour le processeur (16 cases), pour des instructions d'un seul octet ; la RAM-256 reste un étage de l'arbre.**
- Q2 : jeu d'instructions → 8 instructions (charger, ranger, additionner, soustraire, sauter, sauter si zéro, afficher, stop), façon « ordinateur en papier ». Reco : celle-là.
- Q3 : déblocage → par tests (table de vérité, chronogramme, résultats) ; mode libre qui débloque tout. Reco : les deux.
- Q4 : programmer le CPU → blocs-lignes Blockly traduits en code machine binaire visible. Reco : oui.

## 8. Vagues (livrable vérifiable et critère de fin)
0. Semi-conducteurs → transistor (en cours) : planche + atelier de composants ; tests 3 tailles.
1. Portes (NON/ET/OU avec transistors → boîtes, NON-ET universelle, OU exclusif), aiguillages (multiplexeur, décodeur), mémoire (RS → D → registre 4 puis 8 bits → compteur) + mécanisme de boîtes, arbre de déblocage, bus multi-bits : tables de vérité et chronogrammes vérifiés ; 1 000 portes simulées vite.
2. Calcul : demi-additionneur → complet → 8 bits ; soustraction (complément à 2), comparaison, ET/OU bit à bit, décalage → UAL + accumulateur : résultats vérifiés sur tous les cas 8 bits.
3. Bus (parole à tour de rôle), RAM 16 puis 256 cases, compteur de programme, registre d'instruction. (Fait.)
4. Unité de contrôle + CPU : cycle chercher-décoder-exécuter visible tic par tic (chronogramme, animation du bus). (Fait : séquenceur, décodeur d'instructions, table de commande, UC, processeur, vue tic par tic, programmer en octets.)
5. Programmer son CPU en blocs → code machine ; défis (compter, additionner une liste, multiplier par additions, compte à rebours) ; sorties LED / 7 segments / petit écran. (Fait : atelier « Programmer mon processeur », livre « Du bloc au binaire » et la page de fin « Tu as construit un ordinateur ».)

## 8 bis. Format des instructions (fixé à la vague 3, choix C-L32 ; code : `rayons/robots/logique/instructions.js`)
Une instruction = **un octet** = CODE (4 grands fils : 16, 32, 64, 128) + ADRESSE (4 petits fils : 1, 2, 4, 8). Le registre d'instruction (boîte RI) le coupe en deux.

| CODE | instruction | effet (a = adresse) |
|---|---|---|
| 0000 (0) | STOP | arrêter (une mémoire vide arrête tout) |
| 0001 (1) | CHARGER a | ACC ← case a |
| 0010 (2) | RANGER a | case a ← ACC |
| 0011 (3) | ADDITIONNER a | ACC ← ACC + case a (OP 0 de l'UAL) |
| 0100 (4) | SOUSTRAIRE a | ACC ← ACC − case a (OP 1) |
| 0101 (5) | SAUTER a | CP ← a |
| 0110 (6) | SAUTER SI ZÉRO a | si ACC = 0 (drapeau Z de l'ACU) : CP ← a |
| 0111 (7) | AFFICHER | sortie ← ACC |
| 1000 (8) | AVANCER | processeur labyrinthe : la souris avance d'une case (mur : bonk, elle ne bouge pas) |
| 1001 (9) | TOURNER À GAUCHE | processeur labyrinthe : quart de tour |
| 1010 (10) | TOURNER À DROITE | processeur labyrinthe : quart de tour |
| 1011 (11) | REGARDER a | processeur labyrinthe : ACC ← capteur a (0 devant, 1 à droite, 2 à gauche : 1 = mur, 0 = passage ; 3 : 0 = sur le fromage) |
| 1100-1111 | libres | (étape B : ET, OU, charger une valeur…) |

Codes 8 à 11 (étape A, choix C-L60 à C-L66) : seulement avec l'UC-SOURIS et le périphérique LABYRINTHE (boîte d'usine scellée, broches AV, TG, TD, Q 4 → S 8 ; la réponse passe par la 3e place du bus, PL) ; pour le processeur d'avant, ce sont toujours des codes libres. Code : `logique/instructions.js` (`jeu(souris)`), `logique/souris.js`, `logique/emulateur.js` (`signauxDe(…, souris)`, DEFIS_SOURIS).

Pièces prêtes pour la vague 4 (boîtes de l'arbre) : RAM-16 (AD 4, D 8, E → S), CP (N 4, A, S, R → CP 4 ; priorité R > S > A), RI (I 8, C → CODE 4, ADR 4), ACU (N 8, OP 2, P, E → ACC 8, Z), BUS (3 parleurs + CONFLIT), ROBINET-8. Cycle prévu : chercher (RI ← RAM[CP], CP + 1, déjà montré dans le livre « Suivre un programme ») → décoder (CODE) → exécuter. Programme d'exemple : compte à rebours (PROGRAMME_EXEMPLE).

### Format v2 (étape B du processeur labyrinthe, choix C-L67 à C-L72 ; code : `rayons/robots/logique/instructions2.js`)
Une instruction = **deux octets** : le CODE (8 fils) puis l'ADRESSE (0 à 255) ou un NOMBRE. 256 cases (RAM-256), CP-8, registres RI (code) et RA (2e octet), X, pile en haut de la mémoire. Trois tics : T0 chercher le code, T1 chercher le 2e octet, T2 exécuter. Codes 26 à 255 libres.

| CODE | instruction | effet (a = adresse, n = nombre ; X = la case du labyrinthe, ACC = la direction 0 N, 1 E, 2 S, 3 O) |
|---|---|---|
| 0 à 7 | STOP, CHARGER a, RANGER a, ADDITIONNER a, SOUSTRAIRE a, SAUTER a, SAUTER SI ZÉRO a, AFFICHER | comme le format d'un octet, sur 256 cases ; ADD/SOUS allument la retenue |
| 8, 9, 10 | CHARGER / AJOUTER / ENLEVER LE NOMBRE n | ACC ← n, ACC + n, ACC − n |
| 11 | SAUTER SI RETENUE a | + : on a dépassé 255 ; − : ACC était ≥ |
| 12, 13 | CHARGER a +X, RANGER a +X | la case a + X (adressage indexé) |
| 14, 15 | ACC → X, X → ACC | copier |
| 16 | HASARD n | ACC ← un nombre de 0 à n (le DÉ, puis il roule) |
| 17, 18 | EMPILER, DÉPILER | pile descendante : écrire dans LIBRE = HAUT − 1 / lire HAUT |
| 19, 20 | APPELER a, RETOUR | CP sur la pile puis saut / CP repris sur la pile |
| 21 | VOISIN | ACC ← la case voisine de X vers ACC (255 = le bord) |
| 22 | MUR ? | ACC ← 1 s'il y a un mur (le bord compte), 0 sinon |
| 23 | CASSER | casse le mur de X vers ACC (des deux côtés) |
| 24, 25 | MARQUER, LIRE MARQUE | la marque de la case X ← ACC / ACC ← la marque |

Périphériques d'usine scellés (modèles dans `logique/peripheriques2.js`) : DÉ (N, T → S) et LABYRINTHE-2 (C ← X, A ← ACC, Q, CA, MQ → S), branchés sur le grand bus (BUS-8). Choix « instructions plutôt qu'adresses réservées » : C-L70.

## 9. Prochain geste
**État des vagues (15/12) : toutes faites.**

| vague | contenu | branche | état |
|---|---|---|---|
| 0 | semi-conducteurs → transistor | (fusionnée) | fait |
| 1 | portes, aiguillages, mémoire, boîtes, arbre, bus multi-bits | (fusionnée) | fait |
| 2 | calcul : additionneurs, soustraction, comparaison, UAL, accumulateur (C-L13 à C-L27) | logique-calcul | fait |
| 3 | bus, RAM 4 à 256 cases, CP, RI, format des instructions (C-L28 à C-L37) | logique-memoire | fait |
| 4 | séquenceur, décodeur d'instructions, UC, processeur, tic par tic, programmer en octets (C-L38 à C-L48) | logique-cpu | fait |
| 5 | programmer son processeur en blocs, défis, sorties, « Du bloc au binaire », page de fin (C-L49 à C-L59) | logique-programmer | fait, à fusionner |

Vague 5 (branche logique-programmer) : gros livre `programmer-processeur` (atelier à blocs-lignes, `logique/atelier-processeur.js`, blocs `logique/blocs-processeur.js`, traduction `logique/assembleur.js`, sorties `logique/sorties.js`) et livre `du-bloc-au-binaire` (trois langues, l'assembleur en deux passages, un compilateur en tout petit, le grand voyage : l'arbre complet du transistor au programme). Cinq défis dans `logique/emulateur.js` (DEFIS : compter, somme, liste, multiplier, rebours ; jugerProgramme), solutions de référence seulement dans `tests/robots-programmes-blocs.mjs`. Le chantier est fermé : il reste à fusionner les branches dans main.

Prolongements possibles (non demandés) : instructions libres 8 à 15 (ET, OU, charger une valeur…), une RAM-256 avec des instructions de deux octets, un processeur posé dans le plan libre qu'on programme (C-L47), un écran de 8 × 8 points.

Lus : rayons/robots/circuits/{solveur,pieces,bac}.js, rayons/robots/catalogue.js, commun/profils.js, commun/synchro.js.

## 10. Suite : « 🧭 Le processeur labyrinthe » (demande de Clément, 15/12)
Idée : faire tourner les algorithmes de l'atelier labyrinthes sur le petit processeur, avec un périphérique « grille 5×5 à murs » (comme l'afficheur 7 segments).
- **Étape A (en cours, branche cpu-labyrinthe)** : CPU v1 (16 cases, 1 octet) + périphérique labyrinthe sur les codes libres 8-15 (avancer, tourner, regarder, arrivé ?) → la souris RÉSOUT : couloir, L, main sur le mur sur tout labyrinthe parfait 5×5. Montre aussi honnêtement ce qui ne tient pas dans 16 cases.
- **Étape B (faite, branche cpu-v2, C-L67 à C-L72)** : format v2 ci-dessus (8 bis), étage 🧭 de l'arbre (CP-8, ACU-2, PILE, ADRESSE, BUS-8, DÉCODEUR-2, UC-2, PROCESSEUR-2), DÉ et LABYRINTHE-2 d'usine, livre `processeur-v2`, comparaison tic par tic aux 256 codes. Périphérique : des instructions (VOISIN, MUR ?, CASSER, MARQUER, LIRE MARQUE ; case = X, direction = ACC) plutôt que des adresses réservées (C-L70).
- **Étape B (demande d'origine) : CPU v2** (chaque ajout = un niveau du labo, puis une boîte) : instructions sur 2 octets (code + adresse 8 bits → 256 cases) ; registre X (adressage indexé, « pour chaque case ») ; « sauter si retenue » ; HASARD (dé) ; PILE avec EMPILER / DÉPILER, APPELER / RETOUR ; périphérique sur le bus à adresses réservées (40 murs intérieurs, marque par case, souris) avec CASSER MUR, LIRE MUR, MARQUER, LIRE MARQUE.
- **Étape C (faite, branche cpu-v2, C-L73 à C-L76)** : livre `processeur-generateur` ; petit compilateur `logique/compilateur.js` (blocs des labyrinthes → instructions v2, sous-programmes APPELER/RETOUR) ; 4 défis « fabriquer » vérifiés parfaits (200 graines dans les tests) et Trémaux (afficher le chemin) ; compteur d'instructions par méthode ; bouton « Voir en code machine » dans l'atelier à blocs des labyrinthes (programmes 5 × 5 que le compilateur sait traduire).
- **Étape C (demande d'origine) : générer** en blocs (mêmes noms et couleurs que l'atelier labyrinthes) → code machine visible ; défis arbre binaire, sidewinder, Aldous-Broder, backtracker (pile) ; résultat vérifié parfait (lien « pourquoi ça garantit ») ; compteur d'instructions par algorithme (complexité expliquée simplement) ; bouton « Voir en code machine » dans l'atelier labyrinthes pour les programmes 5×5.
- Tests : CPU en portes = CPU de référence à chaque tic ; labyrinthes vérifiés parfaits sur des centaines de tirages ; 3 tailles + doigt.
