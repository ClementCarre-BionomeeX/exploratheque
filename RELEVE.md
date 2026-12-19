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
- [x] Atelier à blocs des dés (fusionné 09/12) : rayons/probabilites/moteur/atelier-blockly.js, tests/atelier-blocs.cjs
- [x] Atelier à blocs des labyrinthes (fusionné 09/12) : rayons/labyrinthes/blocs/, 10 programmes, bouton « Voir en blocs » via livreMethode, tests/blocs-laby.cjs
- [x] Labyrinthes : Prim, Kruskal, Wilson, Eller, division (fusionné 09/12), tests/lab-juge-2.cjs
- [x] Labyrinthes bizarres (fusionné 09/12) : automate + 4 réparations, Hilbert, fractal, tressé, unicursal ; tests/lab-bizarres.cjs

- [x] Rayon Villes (fusionné 09/12) : 8 livres (relier, moins-de-fil, panne, chemin-court, grand-tour, carrefour, sans-lever, atelier) ; tests/villes-check.mjs, villes-pages.cjs
- [x] Ateliers à blocs refaits en lignes empilées (dés + labyrinthes), zoom, replier, toucher pour poser

## Passe de finition (demandée par Clément le 09/12, à faire APRÈS les activités)
- [x] Lien vers la bibliothèque dans chaque application : bouton « 📚 Bibliothèque » en haut, « 📚 Autre activité » à la dernière page, bouton rond 📚 quand l'appli est agrandie, bouton en bas à gauche dans l'Atelier de chimie.
- [x] (fait le 12/12 : réserve toujours ouverte, refonte-blocs-laby) Atelier à blocs des labyrinthes : même retour possible que pour les dés (« où sont les blocs ? ») ; son menu a des catégories, dont une dynamique (boîtes) qui empêche le menu toujours ouvert tel quel.
- [ ] (en cours 13/12, branche blocs-restes) Atelier à blocs des dés à 1024 px : la réserve de blocs est large (blocs Relances), le programme est un peu à l'étroit (le bouton Agrandir aide).

## Tests (tous à lancer avec un serveur à la racine, ex. python3 -m http.server 8790)
tests/verif.cjs (une page), probas-check.mjs, probas-pages.cjs, atelier-blocs.cjs, cartes-check.mjs, cartes-parcours.cjs, cartes-tirage-commun.cjs,
lab-juge.cjs, lab-juge-2.cjs, lab-pages.cjs, lab-bizarres.cjs, blocs-laby.cjs, atomes-fiches.cjs, atomes-anciens.cjs + atomes-anciens-check.mjs.
- [x] (fait : animation pas à pas en parallèle, familles-filtre) « en même temps » (atelier à blocs labyrinthes) : on ne voit pas les étapes de l'intérieur du bloc (tout arrive d'un coup). Clément 10/12 : garder tel quel pour l'instant, à revoir plus tard (idée : montrer chaque case « penser » sur la photo figée, puis l'éclair commun ; attention aux si).
- [x] (fait : branche graphes + agents vivant) Revue de TOUS les graphiques du site pour un enfant de 10 ans qui ne connaît pas les histogrammes (Clément 10/12, à propos de compter-insectes) : axes nommés avec unités, « comment lire ce graphique » avant de le montrer, construction progressive (1 → 10 → 500), toucher une barre pour lire sa valeur, rien de caché (cas impossibles montrés). Insectes : fait par l'agent photos/métamorphose. Reste : dés, cartes, villes, abysses, champignons, atomes, labyrinthes (course).

## 10/12
- [x] Rayon Vivant (abysses, insectes, champignons, tout le vivant : 28 livres, 57 fiches espèces ; données rayons/vivant/donnees/construire.mjs)
- [x] Sortir du labyrinthe (7 livres) ; pion souris dans l'atelier à blocs (mode « 🐭 Sortir ») ; cases filtrées + Kruskal en différence ; animation « en même temps »
- [x] Images agrandies au toucher (commun/zoom-image.js), photos partout, revue des graphiques (REVUE-GRAPHIQUES.md, rayons/graphiques/lecture.js)
- Questions ouvertes : QUESTIONS.md de chaque rayon, REVUE-GRAPHIQUES.md Q1-Q7.
- [x] Rayon « Faire de la science » (10/12) : méthode (4), mesurer et modéliser (3, dont les modèles de l'atome), changer d'avis (2) ; règle « pas d'exemples morbides » dans ECRIRE-UN-LIVRE.md
- [x] Ateliers à blocs : menus des blocs posés réparés (tests/menus-blocs.cjs) ; Villes : étiquettes et égalités (tests/etiquettes.cjs, villes-egalites.cjs)

## Arrêt du 11/12 au soir — chantiers en cours (branches locales, pas encore dans main)
Chaque chantier est un dossier ~/exploratheque-<branche> (git worktree) avec ses commits ; l'état détaillé est dans le QUESTIONS.md du rayon (« État au 11/12 soir »).
- atelier-machines : gros livre « L'atelier des machines mystères » (rayon science) — 5 mondes, 60+ règles, générateur, 2 joueurs, machine du jour.
- robots-circuits : ⚡ électricité, composants, lire un schéma, labo des circuits (solveur de circuits).
- robots-moteurs : ⚙️ électroaimant, moteur, vitesse/sens, actionneurs, engrenages + 🛠️ sécurité et fiches à fabriquer.
- robots-cerveau : 👁️ capteurs, suiveur de ligne, ultrasons, capteurs de la tablette + 🤖 sentir-décider-agir, Braitenberg, roues/pattes, bras, atelier du robot.
Reprise : relancer un agent par branche avec le brief ~/exploratheque/.git/brief-robots.md (ou brief-science.md pour les machines), « continue d'après ton État au 11/12 soir », puis fusionner dans main quand les tests passent.
Serveur de test local : cd ~/exploratheque && python3 -m http.server 8790 --bind 127.0.0.1

## 12/12 — chantiers lancés
- atelier-machines : règles des machines mystères en blocs Scratch (Blockly) avant mise en ligne.
- robots-circuits / robots-moteurs / robots-cerveau : rayon Robots (reprise).
- Rayon « Créer et raconter » (pour la fille de Clément, même niveau que le reste du site, 🔊 Lis-moi : rayons/creer/lire.js) :
  creer-droits (droit d'auteur, licences, badge), creer-bd (atelier de BD, format rayons/creer/bd/format.js), creer-histoire (histoire + planche « Mythes, légendes et genres »), creer-methodes (planche « Les méthodes des écrivains »). Brief : .git/brief-creer.md.
- [x] Licences LGPL-3.0 / CC BY-SA 4.0 (site + atelier-chimie), credits.html.
- Fiches imprimées hors site : ~/Documents/fiches-animaux (ghora-bananho), copie dans hors-site/ (ignoré par git).
- forme-des : livre « La forme des dés » (rayon dés) — Platon (4/6/8/12/20), faces identiques (tous les pairs, D10, D30), dés longs imprimés (~/Documents/des-longs).

## 12/12 — fin de journée : tout est fusionné et en ligne
Atelier des machines (blocs), rayon Robots (25 livres), rayon Créer et raconter (22 livres : droits, BD, histoire, mythes, méthodes), La forme des dés. Aucun chantier en cours. Questions ouvertes : QUESTIONS.md de chaque rayon.

## 13/12 — joueurs
- [x] Profils locaux (branche profils, ~/exploratheque-profils) : « Qui joue ? », bouton joueur partout, stockage préfixé par joueur (commun/profils.js), migration vers « Joueur 1 », export/import ; atelier-chimie aligné (commit local). Test : tests/profils.cjs (serveur sur le dossier parent). Choix : QUESTIONS.md « Profils ».
- [x] Synchro des joueurs entre appareils (branche synchro, ~/exploratheque-synchro, pas fusionnée) : dossier privé GitHub exploratheque-donnees, « Réglages de la famille » dans « Qui joue ? », commun/synchro.js + commun/famille.js, QR vendor/qrcode (MIT) ; atelier-chimie aligné (indicateur ✓/⚠, commit local). Test : tests/synchro.cjs (faux GitHub). Mode d'emploi : NOTICE-SYNCHRO.md. Choix : QUESTIONS.md « Synchro ».

## 13/12 — tout fusionné et en ligne
Pastilles « lu » au-dessus des livres ; 15 choix tranchés par Clément (« ok pour tout ») ; blocs-restes (souris A*, et/ou dés, réserve lisible commun/reserve-blocs.js) ;
mode 🔬 scientifique des machines (labo.js, labo-ui.js) ; profils locaux (commun/profils.js, qui-joue.js) + Atelier de chimie (copie inline, tests/profils-chimie.py) ;
livre science/vrai-ou-utile ; planche atomes « Avant les atomes » (materiaux-anciens, or du CERN, Marathon Fusion) ;
synchro GitHub (commun/synchro.js, famille.js ; dépôt PRIVÉ ClementCarre-BionomeeX/exploratheque-donnees ; NOTICE-SYNCHRO.md) — vrai essai quand Clément aura créé sa clé.
Tests profils/synchro : servir le dossier PARENT (liens exploratheque + atelier-chimie). Toujours pousser les deux dépôts ensemble quand la couche profils change.
Corrigé 13/12 : la règle d'impression BD (creer.css) vidait les impressions des autres livres du rayon Créer → limitée à body:has(> #impression-bd) ; creer-droits et creer-methodes repassent.
Planche « Créer un personnage » (5 livres perso-*) en ligne ; fiche papier A4 1 page : ~/Documents/fiches-personnage (copie hors-site/).

## 15/12 — chantier « Comment pense un ordinateur » (rayon Robots, planche 🧠)
Cadrage : rayons/robots/CADRAGE-ORDINATEUR.md (tableau des vagues, section 9) ; choix : rayons/robots/QUESTIONS.md (C-L1 à C-L59).
- [x] Vagues 0 à 4 (transistor → portes → mémoire → calcul → bus et RAM → processeur), branches logique-calcul, logique-memoire, logique-cpu.
- [x] Vague 5 (branche logique-programmer, ~/exploratheque-logique-programmer) : gros livre « Programmer mon processeur » (blocs-lignes → octets en direct, 5 défis, LED / 7 segments / petit écran, sur le processeur de l'enfant) et « Du bloc au binaire » (assembleur, compilateur, page de fin : l'arbre complet). Pas encore fusionnée.
- Tests : tests/robots-logique-check.mjs (Node) et tests/robots-logique.cjs (navigateur, 3 tailles + tablette) ; aussi robots-labo-grand.cjs.


## 15/12 — tout fusionné et en ligne (8fe4a01)
Labo des circuits agrandi (commun/plan-zoom.js) ; planche semi-conducteurs (rayons/robots/puce) ; chantier « du transistor au CPU » vagues 1-5 (rayons/robots/logique, CADRAGE-ORDINATEUR.md) ;
processeur labyrinthe A (souris, v1) + B/C (CPU v2 2 octets, 256 cases, génération en blocs, « Voir en code machine ») ; images qui suivent le choix (tests/images-suivent-choix.cjs) ; aimants corrigés (tests/robots-aimants.cjs) ;
💾 Mes projets (commun/projets.js) dans tous les ateliers : migration → « Mon projet » + copie 🔒, exemples jamais sur un projet ; tests/projets.cjs (528) + projets-ateliers.cjs.
Copie de sécurité des données navigateur d'Iule (Firefox, origine du site) : ~/Documents/sauvegardes-exploratheque/2026-12-15_1718/ (hors dépôt, contient des prénoms : ne jamais publier).
Tests profils/synchro : serveur sur le dossier PARENT (liens exploratheque + atelier-chimie). Réseau d'Iule capricieux : vérifier le push avec git ls-remote.
Reste possible : défis A* / onde sur le CPU v2 ; Prim, chasse-et-tue, Kruskal non compilés ; processeur-v2 sans programme à sauvegarder.

## API du moteur des machines (`rayons/science/methode/machines.js`)
Module PUR (sans page) : le site ET la « boîte magique » (Raspberry Pi) l'importent. Règle : on n'en change jamais les
signatures existantes (`repondre(niv, t)`, `valable(niv, t)`, `ideesVivantes(niv, tests)`, `eliminees(niv, avant, test)`,
`bilan(tests)`, `contreExemple(niv, idee, tests)`…), on AJOUTE seulement. Tests : `node tests/science-machines-check.mjs` (section 9).
Une machine `niv` : `{ exemple, regle, idees: [ids], regles?: { id: { texte, f } }, f?, monde? }` (`NIVEAUX` du livre, ou `versMachine` de l'atelier).
Un essai `t` = `[a, b, c]` (nombres entiers ; la boîte va de −99 à +99, `valable` accepte −999…999 : rien ne suppose un petit intervalle).

**API utilisée par boite/ (la boîte magique, branche boite-magique), à ne pas casser** : `evaluerPlan`, `analyserPlan`
(avec l'inventaire : `chargerUnivers`), `nbNonPredits`, `contreExemple`, `bilan`. Leurs formes de sortie (clés et types)
sont figées par `tests/science-machines-check.mjs`, section 11 : on peut AJOUTER des champs, jamais en enlever ni en changer le type.

### Plan d'expérience (19/12)
Un plan = `[{ t, pari }]` (`pari` = ce que l'idée de l'enfant prédit, comme le `pari` des tests).
- `PLAN` = `{ min: 5, max: 10 }` : bornes conseillées du nombre de lignes.
- `evaluerPlan(niv, plan)` → `{ lignes: [{ t, pari, oui, ok }], refutee, refutantes: [indices] }` — lance tout ; `oui` = réponse de la machine, `ok = (pari === oui)`.
- `ideesCompatibles(niv, plan)` → `[ids]` — AVANT de lancer, sans la machine : les idées de `niv.idees` qui prédisent exactement les paris (l'exemple de départ compte comme un OUI). « 3 autres idées donneraient les mêmes réponses ».
- `nbNonPredits(plan)` → nombre de lignes où `pari === false` (« cherche le NON » ; = `bilan(plan).chercheNon`).
- `analyserPlan(niv, idee, plan)` avec `plan = [{ t }]` et `idee` = un id de `niv.idees` OU une fonction (règle en blocs) : les paris se déduisent de l'idée.
  → `{ rivales: [ids], concluant, lignes: [{ t, pari, separe: [ids], inutile, doublon }] }`
  - idées « en jeu » = celles de la liste qui disent OUI à l'exemple de départ, sauf l'idée elle-même (et, pour une fonction, les idées de la liste qui disent exactement pareil sur tous les cas) ;
  - `rivales` = idées en jeu qui prédisent comme l'idée sur tout le plan ; `concluant = rivales.length === 0` ;
  - `separe` = idées en jeu dont la prédiction diffère sur cette ligne ; `inutile = separe.length === 0` ; `doublon` = enlever la ligne ne change pas `rivales`.

```js
import { NIVEAUX, evaluerPlan, ideesCompatibles, nbNonPredits, analyserPlan } from './machines.js';
const w = NIVEAUX[0];                                  // 2 – 4 – 6, règle « monte »
const plan = [[8, 10, 12], [5, 5, 17], [1, 2, 3], [20, 22, 24]].map((t) => ({ t }));
const a = analyserPlan(w, 'plus2', plan);
// a.rivales = ['pairs'] (concluant: false) ; a.lignes[1].inutile (toutes les idées disent NON) ; a.lignes[0].separe = ['somme', 'moins10']
const avecParis = a.lignes.map(({ t, pari }) => ({ t, pari }));
ideesCompatibles(w, avecParis);                        // ['plus2', 'pairs']
nbNonPredits(avecParis);                               // 2
evaluerPlan(w, avecParis);                             // refutee: true, refutantes: [2] (1 – 2 – 3 : la machine dit OUI)
```
Dans le site : mode 🧪 « Plan d'expérience » de l'atelier (`methode/plan-ui.js`, mémoire du livre `plans`, dans 💾 Mes projets).

### Inventaire des règles (« univers des règles », 19/12)
Détails et chiffres : `rayons/science/INVENTAIRE-REGLES.md`. Règles construites d'avance par `node tools/univers-regles.mjs`
(à relancer quand `briques.js` change) → `methode/donnees/univers-nombres.js` (≈ 140 Ko), lu par `methode/univers.js` (pur).
- `chargerUnivers()` (machines.js et univers.js) → `Promise<U>` ; `U.total` (≈ 129 000 règles), `U.L` lignes simples, `U.C` paires.
- `analyserPlan(niv, idee, plan, U, { taille, max = 3 })` : mêmes champs qu'avant, plus (machines à trois nombres seulement) :
  `tailleIdee` (blocs), `rivalesSimples: [{ k, regle, texte, taille }]` (≤ taille de l'idée, les plus simples d'abord, `max` au plus),
  `nbRivalesSimples`, `rivalesCompliquees: { n, exemples: [2 règles] }`, `inventaire`, `collent` ;
  et `concluant` devient « aucune rivale aussi simple ou plus simple que l'idée ». `idee` peut aussi être une règle en briques `{ m, a }`.
- `regleUnivers(U, k)` → `{ k, regle, texte, taille, f }` ; `trouverDansUnivers(U, f)` → `k` ou `-1` (univers.js).
- `analyserUnivers(U, f, rangs, { taille, max })` (univers.js) : le cœur de l'analyse, `rangs = [{ t, pari }]` exemple compris.
- `tailleRegle(regle)` (briques.js) : la taille en blocs (= `tailleModele` de labo.js).

```js
import { chargerUnivers, analyserPlan } from './machines.js';
const U = await chargerUnivers();
const a = analyserPlan(machine, 'regle', [[1, 2, 3], [3, 2, 1], [0, 50, 99]].map((t) => ({ t })), U);
// a.tailleIdee = 1 ; a.rivalesSimples[0].texte = « Le 1er nombre est plus petit que 3 » ; a.concluant = false
```
Temps mesuré (test) : analyse ≈ 15-25 ms sur un ordinateur, chargement < 10 ms.

### Mode 🥼 Labo (19/12, aucune fonction nouvelle du moteur)
`methode/paillasse-ui.js` : le chemin du plan d'expérience SANS aide (carnet libre, séries de tests, seulement les réponses
via `repondre`, conclusion écrite ; relecture facultative = `analyserPlan` après la conclusion). Mémoire du livre `paillasse`
(`{ encours: { id, series, regleVue }, anciennes }`, dans 💾 Mes projets). Les trois modes « chercheur » se suivent :
🔬 Scientifique → 🧪 Plan d'expérience → 🥼 Labo (barre `.at-progression`, même machine d'un mode à l'autre).
