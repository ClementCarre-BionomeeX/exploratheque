# Mesures de départ — le site sur téléphone AVANT le chantier

Relevé du 22/12/2026, branche `specs-telephone` (partie de `corrections-defauts`, commit 39ce611), aucun code téléphone.
Mesuré par les specs elles-mêmes (`tests/specs-etapes/telephone-mesures.mjs`), Chrome sans fenêtre, écran tactile
(`isMobile`, `hasTouch`, densité 3), aux quatre écrans de l'audit. C'est le point zéro : chaque nombre doit tomber à 0
(sauf la dernière colonne des passages, qui doit monter).

Refaire le relevé : `MESURES=/tmp/m.json TAGS='@complet' SPECS='../specs/telephone/**/*.feature' npx cucumber-js`
(18 minutes ici), le bilan est dans `/tmp/m.json` (`bilan`, puis `mesures` livre par livre).

## 1. Le passage `@telephone` (430 scénarios)

| | scénarios | passent | échouent |
|---|---|---|---|
| sans `@a-faire` (non-régression tablette / ordinateur, garde-fous, « rien ne dépasse en largeur ») | 92 | 92 | 0 |
| `@a-faire` (le comportement voulu) | 338 | 5 | 333 |
| **total** | **430** | **97** | **333** |

Passage du 22/12 : 9 min 08 s, 429 scénarios, 97 passés, 332 échoués (un scénario a été ajouté ensuite : 430 / 97 / 333).
Aucun échec ne vient d'une étape cassée ; aucune erreur JavaScript dans les pages. Les 333 échecs se rangent ainsi :

| Raison | scénarios |
|---|---|
| Un élément du contrat manque (`[data-tel="onglet-faire"]`, `onglet-lire`, `barre-navigation`, `barre-pages`, `numero`, `menu`, `precedent`, `suivant`, `bibliotheque`, `tiroir-bouton`, `raccourcis-rayons`, `<html data-ecran="telephone">`, `commun/telephone.js`) | 171 (dont le scénario ajouté) |
| « Lire » défile (mesure) | 40 |
| « Faire » défile (mesure) | 41 |
| Un « Montre-moi » ou un verrou hors de vue (mesure) | 37 |
| Des cibles de moins de 44 px (mesure : 41 livres + 3 scénarios d'étagère et de parcours) | 44 |

Les 5 `@a-faire` qui passent déjà : « Lire » ne défile pas dans l'atelier de BD (son texte est replié à l'arrivée),
et aucun « Montre-moi » hors de vue dans `villes/atelier`, `robots/labo-circuits`, `robots/registres`, `robots/labo-logique`.

## 2. Les cinq invariants sur les 192 livres (`@complet`, 1 471 pages × 4 écrans)

961 scénarios : 213 passent (192 « rien ne dépasse en largeur », 19 « Montre-moi », 1 « Lire », 1 garde-fou du catalogue), 748 échouent.

| Invariant | livres qui le tiennent aux 4 écrans | livres qui échouent |
|---|---|---|
| « Lire » ne défile pas | 1 (`creer/atelier-bd`) | 191 |
| « Faire » ne défile pas | 0 | 192 |
| Chaque « Montre-moi » et chaque verrou se voit sans défiler | 19 | 173 |
| Toutes les cibles font 44 px | 0 | 192 |
| Rien ne dépasse en largeur | 192 | 0 |

| écran | « Lire » défile (livres) | texte plus haut que l'écran (livres) | texte le plus long | « Faire » défile (livres) | dépasse en largeur | « Montre-moi » et verrous hors de vue | cibles < 44 px |
|---|---|---|---|---|---|---|---|
| 360×740 | 191 (99 %) | 179 (93 %) | 4,1 écrans | 192 (100 %) | 0 | 1 240 sur 1 251 | 26 018 sur 38 191 (68 %) |
| 740×360 | 191 (99 %) | 189 (98 %) | 5,1 écrans | 192 (100 %) | 0 | 1 251 sur 1 251 | 24 540 sur 38 578 (64 %) |
| 412×915 | 191 (99 %) | 154 (80 %) | 2,8 écrans | 191 (99 %) | 0 | 1 148 sur 1 251 | 26 632 sur 38 580 (69 %) |
| 915×412 | 191 (99 %) | 192 (100 %) | 10,1 écrans | 192 (100 %) | 0 | 1 224 sur 1 251 | 24 261 sur 37 119 (65 %) |
| à au moins un écran | 191 (99 %) | 192 (100 %) | 10,1 écrans | 192 (100 %) | 0 | 4 863 sur 5 004 | 101 451 sur 152 468 (67 %) |

Par rayon, à 360×740 :

| rayon | livres | pages où « Lire » défile | pages où « Faire » défile | cibles < 44 px |
|---|---|---|---|---|
| labyrinthes | 25 | 178 sur 178 | 171 sur 178 | 2 570 sur 3 518 |
| probabilites | 9 | 96 sur 96 | 96 sur 96 | 2 072 sur 2 921 |
| cartes | 7 | 70 sur 73 | 58 sur 73 | 3 787 sur 4 082 |
| atomes | 6 | 76 sur 76 | 74 sur 76 | 1 550 sur 2 977 |
| villes | 8 | 52 sur 52 | 52 sur 52 | 692 sur 920 |
| vivant | 28 | 187 sur 187 | 186 sur 187 | 3 159 sur 4 484 |
| science | 12 | 153 sur 153 | 153 sur 153 | 2 997 sur 4 544 |
| robots | 57 | 374 sur 374 | 347 sur 374 | 5 750 sur 8 049 |
| energie | 12 | 74 sur 74 | 58 sur 74 | 1 078 sur 1 612 |
| creer | 28 | 198 sur 208 | 196 sur 208 | 2 363 sur 5 084 |
| **total** | **192** | **1 458 sur 1 471** | **1 391 sur 1 471** | **26 018 sur 38 191** |

Textes les plus longs à 360×740 (hauteur du texte ÷ hauteur de l'écran, dans la colonne de texte d'aujourd'hui) :
`labyrinthes/sidewinder` 4,1 ; `labyrinthes/division` 3,7 ; `labyrinthes/atelier-blocs` 3,5 ; `labyrinthes/fractal` 3,4 ;
`labyrinthes/course` 3,2 ; `labyrinthes/arbre-binaire` 3,1. Le 10,1 écrans à 915×412 est l'atelier de BD (colonne de texte très étroite en paysage).

Livres sans aucun « Montre-moi » hors de vue (19) : `atomes/duel`, `atomes/qui-suis-je`, `villes/atelier`, `vivant/duel-especes`,
`science/intuitions`, `robots/labo-circuits`, `robots/non-et`, `robots/registres`, `robots/operations`, `robots/labo-logique`,
`creer/histoire-obstacle`, `creer/histoire-chemin`, `creer/histoire-ameliorer`, `creer/histoire-libre`, `creer/mythes-familles`,
`creer/voyage-heros`, `creer/contes-propp`, `creer/genres`, `creer/mythes-pourquoi` (la plupart n'en ont pas dans le texte).

Aucun livre ne montre le bandeau « tablette » (il n'existe pas encore) : 0 livre « en attente de variante ».

## 3. L'échantillon de `@telephone` (41 livres, 361 pages × 4 écrans)

| écran | « Lire » défile | texte plus haut que l'écran | « Faire » défile | dépasse en largeur | « Montre-moi » et verrous hors de vue | cibles < 44 px |
|---|---|---|---|---|---|---|
| 360×740 | 40 | 40 | 41 | 0 | 331 sur 333 | 7 481 sur 13 031 (57 %) |
| 740×360 | 40 | 41 | 41 | 0 | 333 sur 333 | 7 134 sur 13 360 (53 %) |
| 412×915 | 40 | 32 | 41 | 0 | 296 sur 333 | 7 703 sur 13 360 (58 %) |
| 915×412 | 40 | 41 | 41 | 0 | 328 sur 333 | 6 807 sur 13 009 (52 %) |

## 4. Pourquoi ces nombres ne sont pas ceux de l'audit du cadrage

| | Audit du cadrage (22/12) | Ce relevé |
|---|---|---|
| Pages | la 1re page de chaque livre (192) + 5 pages d'accueil | toutes les pages des 192 livres (1 471) |
| « Faire » | tiendrait-elle dans un FUTUR écran Faire (écran − 104 px de barres) ? 95 livres non (49 %) à 360×740 | défile-t-elle AUJOURD'HUI, sous le bandeau de texte de 46 vh ? 192 livres oui (à au moins une page) |
| « Lire » | texte plus haut qu'un écran : 98 livres (51 %) à 360×740, max 3,1 écrans | le texte défile dans son bandeau : 191 livres ; plus haut que l'écran entier : 179 livres (93 %, à au moins une page), max 4,1 écrans |
| « Montre-moi » | 171 boutons, tous hors de vue (1res pages) | 1 251 boutons et verrous, 1 240 hors de vue à 360×740 (toutes les pages) |
| Cibles < 44 px | 3 162 sur 4 434 à 360×740 (71 %) | 26 018 sur 38 191 (68 %) ; les liens dans une phrase ne sont pas comptés |
| Débordement horizontal | 0 | 0 |

Les deux disent la même chose (le gabarit actuel ne tient pas sur téléphone, la largeur est saine) ; l'audit dit ce
qu'il faudra, ce relevé dit d'où l'on part. La cible, elle, est la même : 0 partout.

## 5. Tablette et ordinateur (non-régression)

Les 30 scénarios de `00-non-regression.feature`, à 1280×800 (souris), 1024×768 et 800×1200 (tactiles), et les garde-fous
des autres features (détection, bandeau, étagère) : tous verts, en 1 minute. La double page est
côte à côte à 1280×800 et 1024×768, l'un au-dessus de l'autre à 800×1200 ; les boîtes de 5 livres × 3 écrans sont
figées dans `reference-mise-en-page.json`.
