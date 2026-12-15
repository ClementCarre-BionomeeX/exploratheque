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
5. Programmer son CPU en blocs → code machine ; défis (compter, additionner une liste, multiplier par additions, compte à rebours) ; sorties LED / 7 segments / petit écran.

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
| 1000-1111 | libres | (ET, OU, charger une valeur… plus tard) |

Pièces prêtes pour la vague 4 (boîtes de l'arbre) : RAM-16 (AD 4, D 8, E → S), CP (N 4, A, S, R → CP 4 ; priorité R > S > A), RI (I 8, C → CODE 4, ADR 4), ACU (N 8, OP 2, P, E → ACC 8, Z), BUS (3 parleurs + CONFLIT), ROBINET-8. Cycle prévu : chercher (RI ← RAM[CP], CP + 1, déjà montré dans le livre « Suivre un programme ») → décoder (CODE) → exécuter. Programme d'exemple : compte à rebours (PROGRAMME_EXEMPLE).

## 9. Prochain geste
Vagues 0 et 1 faites (fusionnées). Vague 2 « Calcul » faite sur la branche logique-calcul : 5 livres (binaire, additionneur, soustraction, operations, ual) et 15 niveaux jusqu'à l'UAL et l'accumulateur, vérifiés sur tous les cas 8 bits (choix C-L13 à C-L26 dans QUESTIONS.md). Vague 3 « Le bus et la mémoire vive » faite sur la branche logique-memoire : 3 livres (bus, memoire-vive, suivre-programme), 9 niveaux (robinet, bus, case, RAM de 4, 16, 64, 256 cases en mémoires rapides, compteur de programme, registre d'instruction), format des instructions ci-dessus (choix C-L28 à C-L37). Vague 4 « L'unité de contrôle et le processeur » faite sur la branche logique-cpu : 3 livres (unite-controle, processeur, programmer-octets), 4 niveaux (séquenceur, décodeur d'instructions, UC, processeur), cycle en 3 tics, ordinateur de référence `logique/emulateur.js`, API `logique/ordinateur.js` pour la vague 5 (choix C-L38 à C-L48). Prochaine : vague 5 (programmer son processeur en blocs).

Lus : rayons/robots/circuits/{solveur,pieces,bac}.js, rayons/robots/catalogue.js, commun/profils.js, commun/synchro.js.
