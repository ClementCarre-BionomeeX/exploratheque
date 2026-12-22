# Cadrage — L'Exploratheque sur téléphone

## En 10 lignes
1. Audit automatique (22/12) : 192 livres + 5 pages d'accueil × 4 écrans de téléphone (360×740, 412×915, 740×360, 915×412, tactile) = 788 relevés, 0 échec, 0 erreur console, 0 débordement horizontal.
2. « Faire » ne tient pas sans défiler : 95/192 livres (49 %) en 360×740, 64 (33 %) en 412×915, 178 (93 %) en 740×360, 192 (100 %) en 915×412.
3. Réduire l'appli pour la faire tenir la rendrait illisible (échelle < 0,75) pour 72 livres (38 %) en portrait 360, 156 (81 %) en paysage 740×360 : il faut des variantes (panneaux derrière un bouton), pas seulement un zoom.
4. « Lire » dépasse un écran pour 98 livres (51 %) en 360×740 et 183 (95 %) en 740×360 (médiane 1,1 et 1,6 écran, max 3,1) : on découpe en sous-pages « 1/2, 2/2 », jamais de défilement.
5. Actions à faire défiler pour les atteindre (mise en page actuelle, bandeau de texte 46 vh) : 171 « Montre-moi » / « Je verrouille » sur 171 ; la navigation (◀ ▶, 📚) reste visible.
6. Cibles < 44 px : 3 162 sur 4 434 en 360×740, sur 100 % des pages ; ce sont des composants communs (barre du haut à 36 px, `button.petit` 32 px, onglets de chapitre 30 px, ▲ Replier, boutons de base 40 px).
7. Texte < 12 px : 37 % des livres en 360×740 (1 301 éléments), surtout des étiquettes SVG réduites avec leur dessin.
8. Gestes : glisser-déposer seul dans les 8 ateliers à blocs (la réserve prend 299 px sur 300 : aucune place pour le programme en portrait) ; un « garde le doigt appuyé » (vitesse-sens) ; pincement toujours doublé de + / − ; 0 menu ▾ caché ; 9 livres avec un `<select>`.
9. Mise en page choisie par Clément : deux onglets 📖 Lire / 🛠 Faire, une moitié du livre plein écran ; « Montre-moi » et « Mon hypothèse » verrouillée basculent sur Faire ; ◀ page n/N ▶ en bas.
10. Règle « tout en un clic » : chaque action fréquente = un toucher, sans défiler ni geste à plusieurs doigts ; le reste dans UN menu ☰ (deux touchers au plus) ; vérifié par le futur `tests/telephone.cjs`.

## Les barres (schéma)

```
PORTRAIT (360 x 740)                      PAYSAGE (740 x 360)
+--------------------------------+        +------+-------------------------------------+
| [Biblio] [Lire *] [Faire] [☰]  |        |Biblio|                                     |
+--------------------------------+        |------|                                     |
|                                |        | Lire*|   la moitié active du livre :       |
|  la moitié active du livre :   |        |------|   texte en sous-pages (Lire)        |
|  texte en sous-pages (Lire)    |        | Faire|   ou appli ajustée (Faire)          |
|  ou appli ajustée (Faire)      |        |------|   jamais de défilement              |
|  jamais de défilement          |        |  ☰   |                                     |
|                                |        +------+-------------------------------------+
+--------------------------------+        | bulle du livre (si message)                |
| bulle du livre (si message)    |        +--------------------------------------------+
+--------------------------------+        | [ ◀ ]   Page 3/12 · 1/2   . . o . .  [ ▶ ] |
| [ ◀ ] Page 3/12 · 1/2   [ ▶ ]  |        +--------------------------------------------+
|        . . o . . .             |
+--------------------------------+        gouttière gauche 56 px, barre du bas 44 px
barre du haut 48 px, bas 56 px,
chaque bouton >= 44 px
[Biblio] = 📚 Bibliothèque   [Lire *] = 📖 Lire (* = du nouveau dans le texte)   [Faire] = 🛠 Faire
```
- **Toujours visibles, un toucher** : 📚 Bibliothèque, 📖 Lire / 🛠 Faire, ◀ page précédente (ou sous-page), ▶ page suivante (ou sous-page ; à la fin « 📚 Autre activité »), numéro « Page n/N · sous-page » et points de progression, ☰.
- **Dans le menu ☰ (deux touchers)** : 👤 Qui joue ?, 💾 Mes projets (ateliers), 🧭 Parcours, 📑 Sommaire (les chapitres), 📒 Mes hypothèses, 👪 Réglages de la famille (par Qui joue ?). Le titre du livre est en tête du menu.
- **Dans la page (contexte)** : 👉 Montre-moi, 🔬 Mon hypothèse, liens « page 3 », mots expliqués, 📖 Comment lire ce graphique, boutons de l'appli.
- **Supprimés sur téléphone** : ⤢ Agrandir (Faire est déjà plein écran), ▲ Replier (remplacé par les onglets), 📚 flottant.
- Le point ● sur l'onglet Lire signale du nouveau dans le texte (réponse `data-quand`, comparaison d'hypothèse) quand on est sur Faire. La bulle `livre.dire` reste visible dans les deux onglets, juste au-dessus de la barre du bas.

## La règle « tout en un clic » (Clément, 22/12)
« Il faut que tout soit dispo en un clic, le défilement, l'appui sur plusieurs touches tout ça c'est du bad design qui fait que les gens passent à autre chose. »
- Une action fréquente = un toucher, sans défiler pour l'atteindre ; pas d'appui long, pas de geste à deux doigts, pas de combinaison de touches.
- Le glissement Lire ↔ Faire est un raccourci en plus, jamais le seul chemin (on touche l'onglet). Zoom : boutons + / −, le pincement n'est qu'un bonus. Glisser-déposer : toujours un équivalent « toucher pour choisir, toucher pour poser ».
- Pas de défilement dans Faire (l'appli tient à l'écran, ou ses panneaux s'ouvrent par un bouton) ni dans Lire (texte trop long → sous-pages « 1/2, 2/2 » parcourues par ◀ ▶).
- Les pages d'accueil (bibliothèque, parcours) sont des listes : elles défilent, mais une rangée de raccourcis en haut amène à chaque rayon en un toucher.

## Inventaire des actions de navigation

| Action | Aujourd'hui | Téléphone |
|---|---|---|
| 📚 Bibliothèque | barre du haut (36 px) ; 📚 flottant si agrandi ; dernière page « 📚 Autre activité » | barre du haut, 1 toucher |
| ◀ Précédent / Suivant ▶ | bas de la page de gauche (40 px) | barre du bas, 1 toucher ; parcourt aussi les sous-pages |
| Numéro de page + points | bas de la page de gauche | barre du bas (« Page 3/12 · 1/2 ») |
| Sommaire (onglets de chapitre) | haut de la page de gauche (30 px) | ☰ → 📑 Sommaire, 2 touchers |
| 👉 Montre-moi | dans le texte | dans le texte ; bascule sur Faire |
| 🔬 Mon hypothèse (verrou) | dans le texte | dans le texte ; un verrou complet bascule sur Faire (pas les lignes compactes d'un questionnaire) |
| 📒 Mes hypothèses | dans la boîte d'hypothèse | idem + ☰ |
| 👤 Qui joue ? | barre du haut | ☰, 2 touchers |
| 💾 Mes projets | barre du haut (ateliers) | ☰, 2 touchers (l'enregistrement est automatique : pas fréquent) |
| 🧭 Parcours | barre du haut | ☰, 2 touchers |
| 👪 Réglages de la famille | écran Qui joue ? | idem (☰ → Qui joue ? → Réglages) : rare, réservé aux parents |
| 📖 Comment lire (graphique) | `<details>` dans l'appli | idem (contexte) |
| ⤢ Agrandir / ▲ Replier | barre du haut / bandeau | supprimés (onglets) |

## Détection : par les capacités, jamais par le navigateur
- Une seule requête : `(max-width: 600px), (max-height: 500px) and (pointer: coarse)`. Portrait étroit ⇒ téléphone ; paysage peu haut **et** tactile ⇒ téléphone couché (740×360, 915×412).
- Écrite une fois dans `commun/style.css` (bloc « TÉLÉPHONE ») et une fois dans `commun/telephone.js` (`matchMedia`) ; un test vérifie que les deux sont identiques.
- Hors de cette requête, rien ne change : 1280×800, 1024×768 et 800×1200 ne sont pas concernés. Une fenêtre d'ordinateur rétrécie sous 600 px prend la mise en page téléphone (voulu).

## Méthode de l'audit
`tests/audit-telephone.cjs` (Chrome sans fenêtre, `--disable-gpu`, 2 onglets au plus, `nice -n 19 ionice -c3`) ouvre la 1re page de chaque livre de l'étagère et les pages d'accueil (bibliothèque, Qui joue ?, Réglages de la famille, Parcours, Mes projets) avec `isMobile`/`hasTouch`, et relève : débordement horizontal, cibles < 44 px, texte < 12 px (y compris SVG dessiné), place de l'appli dans un écran « Faire » (largeur × hauteur − 104 px de barres) et échelle qu'il faudrait, hauteur du texte en écrans « Lire », actions hors de vue (il faut défiler), barres de navigation hors de vue, glisser-déposer, `<select>` et menus ▾. `tests/audit-telephone-bilan.py` fait les chiffres. Mesures ciblées en plus pour les réserves de blocs.

| écran | débord. horiz. | Faire ne tient pas | échelle < 0,75 | Lire > 1 écran | Lire > 2 écrans | Montre-moi hors vue | pages avec cibles < 44 px | pages avec texte < 12 px | erreurs |
|---|---|---|---|---|---|---|---|---|---|
| 360×740 | 0 % | 95 (49 %) | 72 (38 %) | 98 (51 %) | 17 (9 %) | 130 (68 %) | 100 % | 71 (37 %) | 0 |
| 412×915 | 0 % | 64 (33 %) | 45 (23 %) | 52 (27 %) | 1 (1 %) | 127 (66 %) | 100 % | 62 (32 %) | 0 |
| 740×360 | 0 % | 178 (93 %) | 156 (81 %) | 183 (95 %) | 66 (34 %) | 130 (68 %) | 100 % | 58 (30 %) | 0 |
| 915×412 | 0 % | 192 (100 %) | 127 (66 %) | 190 (99 %) | 107 (56 %) | 129 (67 %) | 100 % | 59 (31 %) | 0 |

(« Montre-moi hors vue » : pages dont au moins un bouton ; 130 pages en ont, 171 boutons, tous hors vue.)
Par rayon, Faire ne tient pas en 360×740 : robots 32/57, vivant 18/28, créer 15/28, probabilités 9/9, science 8/12, atomes 6/6, labyrinthes 3/25, énergie 2/12, cartes 1/7, villes 1/8.
Pires cas (échelle nécessaire en 360×740) : fiches-especes 0,03 (une longue liste), labo-logique et processeur-v2 0,13, processeur-generateur et souris-programmer 0,24, atelier-blocs des dés 0,26, neige-marine 0,26.

## Classement par composant commun (gravité)
1. **Gabarit du livre** (bloquant) — bandeau de texte de 46 vh + appli dessous : rien ne tient, tous les Montre-moi hors vue. → onglets Lire / Faire, barres fixes, sous-pages, bulle visible partout.
2. **Ajustement de l'appli** (bloquant pour 49 % / 93 %) — → `ajusterAppli` commun : l'appli est mise à l'échelle pour tenir, avec un plancher de 0,75 ; en dessous, le livre doit fournir une variante (panneaux derrière des boutons) ou, en attendant, le bandeau honnête « 📱 Plus confortable sur tablette » (sans bloquer).
3. **Réserve de blocs** (`commun/reserve-blocs.js` + espaces Blockly, bloquant pour 8 ateliers) — → réserve dans un tiroir « ➕ Blocs », toucher un bloc puis toucher où le poser.
4. **Boutons** (gênant, 100 % des pages) — `button.petit`, onglets, barre : ≥ 44 px dans le bloc téléphone de `style.css`.
5. **Texte SVG < 12 px** (gênant, 37 %) — conséquence de la mise à l'échelle ; se règle avec le plancher de 0,75 et les variantes.
6. **Pages d'accueil** (mineur) — pas de débordement ; bouton joueur et petits liens < 44 px ; Qui joue ? et Réglages défilent (listes, acceptable) ; ajouter les raccourcis de rayons sur l'étagère.

## Mise en page choisie : 📖 Lire / 🛠 Faire
- Une moitié à la fois, plein écran ; on change par l'onglet (un toucher) ou en glissant (bonus).
- Les deux moitiés restent mises en page côte à côte (l'inactive hors de l'écran et `inert`) : les applis gardent leur taille, rien n'est mesuré à 0.
- Glissement : sur le texte vers la gauche → Faire ; sur Faire, seulement depuis une zone qui n'est pas un dessin, un canevas, Blockly ou un champ.
- « Montre-moi » → Faire. Verrou d'un « 🔬 Mon hypothèse » complet → Faire, détecté sans toucher `commun/hypothese.js` : un écouteur sur le texte voit le clic sur `.hyp-verrou`, puis le signal `hypothese` (via `livre.signaler`) allume le point ● de l'onglet Lire. Les lignes compactes d'un questionnaire ne basculent pas (ce serait un aller-retour à chaque ligne).
- Retour en un toucher : l'onglet 📖 Lire (le point ● dit qu'il y a du nouveau).
- `livre.agrandir(true)` → Faire ; `false` → Lire.

## Verdict par atelier
| Atelier | Verdict | Variante |
|---|---|---|
| Ateliers à blocs : labyrinthes, dés, robot (programmer-blocs, atelier-robot), processeur (programmer-processeur, souris-programmer, processeur-generateur), machines mystères (science/atelier-machines) | **Variante nécessaire** | réserve dans un tiroir ; toucher pour choisir / toucher pour poser ; + / − déjà là ; plus confortable en paysage |
| Labo des circuits (`robots/circuits/bac.js`, grand) | **Jouable** avec ajustement | déjà « toucher un outil, puis toucher un trait » ; caméra + / − / Tout voir (`plan-zoom.js`) ; palette en une rangée qui défile → tiroir d'outils |
| Labo de logique (`robots/logique/plan.js`) | **Jouable** avec ajustement | même caméra ; 56 boutons : palette en tiroir |
| Famille processeur (ual, registres, mémoire vive, programmer-octets, processeur-v2…) | **Variante** (échelle 0,13–0,5) ; d'ici là bandeau « plus confortable sur tablette » | panneaux (programme / mémoire / registres) en sous-onglets |
| Atelier BD (`creer/bd`) | **Bandeau « plus confortable sur tablette »**, utilisable | dessin au doigt, zoom 🔍− / 🔍+ déjà là ; barres d'outils en tiroir ; feuille A4 trop petite pour dessiner finement |
| Machine à énergie (`energie/machine`) | **Variante** (0,41) | budget et défis en panneau repliable |
| Fiches d'espèces (`vivant/fiches-especes`) | **Variante** | une longue liste (19 000 px) → grille par pages |
| vitesse-sens (« garde le doigt appuyé ») | **Jouable**, à doubler | ajouter un interrupteur Marche / Arrêt (appui long interdit par la règle) |
| Applis simples (dés, cartes, villes, atomes, vivant…) | **Jouable** si l'échelle ≥ 0,75 (51 % des livres en 360×740 tiennent déjà sans rien) | ajustement commun ; sinon bandeau en attendant une variante |
| Atelier de chimie (gros livre externe) | hors champ (autre dépôt) | — |

## Plan de non-régression
- Tout le téléphone est sous la requête de détection (CSS) ou derrière `estTelephone()` (JS) : aux 3 tailles actuelles, le DOM et le CSS appliqués ne changent pas.
- Avant / après : `tests/verif.cjs` sur un échantillon (un livre par rayon + les 8 ateliers à blocs) en 1280×800, 1024×768, 800×1200 → « aucune erreur », et captures comparées pixel à pixel avec la branche `main`.
- Suites des composants touchés : `parcours.cjs`, `projets.cjs`, `qui-joue-ancre.cjs`, `hypothese.cjs`, `reserve-blocs.cjs`, `etat-pages.cjs` sur quelques rayons.
- Nouveau `tests/telephone.cjs` (portrait + paysage) : pas de débordement, aucune page qui défile dans Lire ni dans Faire (ou bandeau « tablette » présent), onglets, glissement, Montre-moi → Faire, hypothèse → Faire, barres en bas / en haut visibles, chaque action de navigation à 1 toucher (≤ 2 pour le ☰), cibles ≥ 44 px dans les barres, aucune erreur console sur la 1re page de chaque livre + un échantillon de pages.
- La machine de la maison surveille les caméras : tests avec `nice -n 19 ionice -c3`, 2 navigateurs au plus, `--disable-gpu`.

## Ordre de travail (après les specs Gherkin)
1. Les specs téléphone (fil specs, `specs/`) sont écrites à partir de ce cadrage ; le code doit les faire passer.
2. Gabarit du livre (onglets, barres, ☰, sous-pages, bulle, bascules) + `tests/telephone.cjs`.
3. Pages d'accueil (étagère avec raccourcis de rayons, Qui joue ?, Parcours, Mes projets).
4. Ajustement commun de l'appli + bandeau « tablette ».
5. Variantes : réserve de blocs en tiroir et toucher-pour-poser, palettes des labos, puis processeur, énergie, fiches d'espèces.

## À faire après la PR `corrections-defauts` (qui modifie `commun/hypothese.js`)
- Rien n'est changé dans `commun/hypothese.js`. Si la PR change la classe `.hyp-verrou` ou l'ordre « dessin puis signal », adapter l'écouteur du gabarit téléphone.
- Mise en page de la boîte d'hypothèse dans une sous-page (ne pas la couper) : en CSS dans le bloc téléphone (`break-inside: avoid`), pas dans `hypothese.js`.
