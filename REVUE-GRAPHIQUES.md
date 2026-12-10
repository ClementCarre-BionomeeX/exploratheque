# Revue des graphiques pour un enfant de 10 ans

Demande de Clément (10/12, à propos d'un graphique d'un autre rayon) : « c'est quoi les barres marron ? pourquoi il y en a que 3 ? (tu t'adresses à un enfant de 10 ans, qui ne connaît pas les histogrammes) ».
Branche `graphes`. Rayons revus : probabilités (dés), cartes, villes, atomes, labyrinthes. Le rayon vivant n'est pas touché (d'autres agents y travaillent).

Règles appliquées partout :
1. la première fois qu'un genre de graphique apparaît dans un livre : « comment lire » pas à pas dans le texte de gauche, et un dépliant **❓ Comment lire ce graphique** dans l'appli ; ensuite, un rappel d'une ligne ;
2. axes nommés en mots avec leur unité, axe vertical gradué, légende dans le cadre du graphique ;
3. toucher une barre, une colonne, une case ou une jauge → une phrase avec ses nombres (« La somme 7 est sortie 1 012 fois sur 6 000 lancers… ») ;
4. rien de caché : valeurs impossibles montrées et expliquées, échelles étirées ou « ×10 » dites et dessinées ;
5. graphique cumulé (« au moins ») expliqué depuis zéro.

## Outil partagé

`rayons/graphiques/lecture.js` + `lecture.css` (importé par `rayons/rayons.css`) : graduations « rondes » d'un axe (`poserAxe`), titres d'axes (`titreAxe`), dépliant « ❓ Comment lire » (`aideLecture`), zone de phrase de lecture (`phraseLecture`), petit dessin « règle ordinaire contre règle ×10 » (`dessinEchelleX10`), colonne impossible marquée ×. Il ne dépend d'aucun rayon : il pourrait aller dans `commun/` (voir questions).

## Probabilités : les dés (11 représentations)

| Livre, page | Représentation | Ce qui a changé |
|---|---|---|
| Tous (moteur `simulation.js`) | Diagramme en barres « contour = chance exacte / barre = nos lancers » | Axe vertical gradué « ↑ combien de fois, sur N lancers » (avant le 1er lancer : « sur 100 lancers, ce qu'on attend ») ; nom de l'axe du bas (`axeX`, ex. « somme des deux dés ») ; légende en mots dans le cadre ; dépliant ❓ en 6 étapes (une colonne = un résultat, la barre compte, lire la hauteur, le contour, ×1 → ×10 → ×10 000, toucher) ; phrase au toucher, tenue à jour à chaque lancer ; un contour minuscule mais possible garde 2 px (« très rare » ≠ « impossible ») ; toucher une colonne ne change plus le pari une fois les lancers commencés. |
| Tous (moteur) | Valeurs impossibles | Les trous entre deux valeurs possibles sont des colonnes vides marquées × (ex. dé 2, 4, 9 ; « égalité » des dés qui tournent en rond) ; la phrase dit « impossible » ; le dépliant dit « de 2 à 12, aucun autre résultat ne peut sortir ». |
| Tous (moteur) | Mode « 4 courses » | Chaque course a son axe gradué ; la phrase au toucher donne les 4 comptes. |
| La somme de deux dés, p. 1-2 | Première rencontre du diagramme | P. 1 : une phrase dit ce qu'est une colonne avant de demander le pari. **Nouvelle p. 2 « Comment lire le graphique »** : construction pas à pas (Remettre à zéro → 1 lancer : une barre de hauteur 1 → 10 lancers → le contour → 1 000 lancers → toucher), et pourquoi pas de colonne 1 ni 13. |
| La somme de deux dés, Le meilleur de deux dés, Les dés qui tournent en rond, Atelier | Grille de tous les cas (moteur `grille.js`) | Dépliant « ❓ Comment lire cette grille » (lignes = faces du 1er dé, colonnes = du 2e, la case = ce que donnent les deux, toutes les cases ont la même chance, la couleur aide l'œil) ; noms des dés adaptés (dé rouge / dé bleu ; toi / ordi ; ✔ ✘ =). |
| Faire au moins…, p. 2 « L'escalier des chances » | Graphique cumulé « au moins » | Chaque marche est faite des morceaux empilés des résultats qui réussissent (un morceau par résultat) ; axe vertical 0-100 % « chance de réussir (100 % = à tous les coups) » ; axe du bas « le nombre à atteindre : au moins … » ; marche impossible ajoutée au bout (au moins 7 sur un D6, ×) ; phrase « Au moins 4 : on réussit avec 4, 5 ou 6. On empile leurs cas : 1 + 1 + 1 = 3 → 3 cas sur 6 » ; texte pas à pas (au moins 6 : un morceau, au moins 5 : deux, au moins 4 : trois) ; dépliant « Comment lire l'escalier ». |
| Faire au moins…, p. 1 | Simulation (colonnes vertes = réussites) | Une phrase dit ce qu'est une colonne et renvoie au dépliant ; axe du bas « résultat du lancer (en vert : ceux qui réussissent) ». |
| Le meilleur de deux dés, Le livre des classiques, Atelier | Comparateur (plusieurs barres par colonne, moteur `comparateur.js`) | Axe vertical gradué en % « chance de sortir (combien de fois sur 100 lancers) » ; axe du bas nommé ; dépliant ❓ (une barre par façon de lancer, chances exactes, pas de barre = impossible, barre minuscule ≠ impossible) ; phrase au toucher qui compare toutes les séries et dit « impossible » ; trous montrés ; les chances minuscules gardent 1 px. Classiques p. 1 : comment lire en 5 étapes (et pourquoi 3D6 n'a pas de barre sous 3 et au-dessus de 18). Meilleur de deux p. 1 et « désavantage » : rappel. Classiques D100 : « barres si fines qu'on les voit à peine : pas impossible, minuscule ». |
| Combien de lancers pour un 6 ?, p. 2 et 5 | Diagramme des longueurs de partie, colonne « 18+ » | Texte : une colonne par longueur de partie, la dernière « 18+ » regroupe toutes les parties de 18 lancers ou plus (sinon il faudrait des colonnes à l'infini) ; phrase au toucher « Finir pile au 3e lancer est arrivé 1 150 fois sur 10 000 parties… ». |
| Combien de lancers pour un 6 ?, p. 5 | Courbe de la moyenne, axe du bas « ×10 » (logarithmique) | « ↑ moyenne » sur l'axe vertical ; axe du bas « nombre de parties (chaque pas : ×10) » ; encadré dans le texte ; dans le dépliant, le dessin « règle ordinaire (1, 10, 100 tassés à gauche) / règle ×10 » ; le dernier nombre n'est plus coupé. |
| Les dés qui tournent en rond | Cercle « qui bat qui » | Légende sous le dessin : une flèche va du gagnant vers le dé qu'il bat ; « bat 5/9 » = 5 duels sur 9. Simulation des duels : 3 colonnes expliquées, « égalité » vide (×) car impossible, phrase « Tu as gagné 12 fois sur 20 duels ». |
| Atelier à blocs | Puces des chances, tableau des chances, duel A/B | Revus : déjà en mots avec en-têtes ; ils profitent des changements du moteur (simulation, comparateur, grille). Pas d'autre changement. |

## Cartes (7 représentations)

| Livre, page | Représentation | Ce qui a changé |
|---|---|---|
| 6 livres (widget `simulateur`) | Jauges « violet = simulation / trait vert = calcul » | Règle 0 %, 25 %, 50 %, 75 %, 100 % sous chaque jauge ; légende dans le cadre (remplace les légendes recopiées dans 6 livres) ; dépliant ❓ ; phrase au toucher (« 31 réussites sur 100 essais, soit 31 % (le bout du violet). Le calcul dit 1/4 = 25 % : on en attendait environ 25 (le trait vert) »). |
| Deux cartes de suite, « Simuler un événement rare » | Chances minuscules (0,45 %) | « 🔍 Loupe » : la jauge va de 0 à 2 % seulement, c'est écrit en haut, la règle le montre, le texte l'explique (sinon rien ne se verrait). |
| Combien de façons ?, « Retrouver l'ordre de départ » | Trait vert à 0 % pour 52 cartes | Le texte dit que la chance n'est pas zéro mais trop petite pour une règle. |
| Compter les chances, « La simulation vérifie » | Première jauge du rayon | « Comment lire les jauges » en 4 points dans le texte. Rappel d'une ligne dans Et-ou-sauf, Je sais déjà (essais gardés / jetés), Deux cartes, Combien de façons, Les pièges. |
| Les pièges du hasard, « Essaie et simule » | Courbe des anniversaires | Axes nommés (« ↑ chance qu'au moins deux personnes aient le même anniversaire », « nombre de personnes dans la classe → »), graduations 0/25/50/75/100 % et 1, 10…70, repères pointillés jusqu'au point, bulle « 23 personnes : 50,7 % », toucher la courbe choisit le nombre ; comment lire dans le texte. |
| Les pièges du hasard | Calendrier des anniversaires | Légende sous le calendrier (une colonne par mois, une case par jour, gris / bleu / rouge). |
| Compter, Deux cartes, Est-ce un jeu juste ? | Grille 4 × 13, arbre des chances, fraction vivante, bilan en jetons | Revus : déjà expliqués pas à pas dans le texte (lignes = familles, arbre en 3 étapes, produit au toucher), le mode « gain » n'a pas de graphique (des nombres). Pas de changement. |

## Villes (8 représentations)

| Livre, page | Représentation | Ce qui a changé |
|---|---|---|
| Tous (widget `creerAppli`) | La carte : villes, fils, km, quadrillage, couleurs des familles | Dépliant « ❓ Comment lire la carte » (ronds = villes, nombre sur un fil = km, carreau = 1 km, même couleur = même famille). Relier p. 1 l'expliquait déjà. |
| Le réseau qui résiste à une panne | Fils orange / verts, villes fragiles | Légende sous la carte, écrite par la scène : « fil indispensable : coupé, il casse le pays en deux », « fil remplaçable », « ville fragile ». |
| Le chemin le plus court | Nombres au crayon / à l'encre | Légende sous la carte (déduite des badges). |
| Tracer sans lever le crayon | Nombre de routes, pair / impair | Légende sous la carte (déduite des badges). |
| Tous | Pastilles d'info (familles, km, fils) | Revues : des nombres avec leur unité. Pas de changement. |
| Le grand tour, « Combien de tours ? » | Tableau villes → tours différents | Revu : en-têtes en mots. Pas de changement. |
| Le moins de fil possible | Règle des carreaux, carrés sur les côtés | Revus : expliqués pas à pas dans le texte. Pas de changement. |
| Le carrefour qui raccourcit | Angles en degrés | Revu : expliqué dans le texte. Pas de changement. |

## Atomes (5 représentations)

| Livre, page | Représentation | Ce qui a changé |
|---|---|---|
| Fiche d'un élément, « Solide, liquide ou gaz ? » | Thermomètre étiré par morceaux | Graduations en « °C » avec petits traits ; phrase sous le curseur « ⚠️ Règle étirée par morceaux » ; dépliant « Comment lire ce thermomètre » avec un dessin : la règle ordinaire (de 0 °C au four : tout petit) contre la règle étirée (morceaux égaux, chacun avec son nombre de degrés : 173°, 100°, 100°, 200°, 700°, 2 000°, 3 000°) ; toucher le thermomètre pose le curseur et la phrase dit l'état. |
| Fiche, « Conduit-il ? » | Barres de conduction (échelle « ×10 » par crans) | Axe sous chaque groupe (« ÷ 1 000 milliards », « ÷ 1 million », « cuivre ») ; dépliant (chaque cran vers la gauche = 10 fois moins, pourquoi pas une règle ordinaire, barres marron = repères) ; phrase au toucher (« Le fer conduit l'électricité 5,73 fois moins que le cuivre. Sa barre s'arrête à environ 1 cran avant le bout »). |
| Le tableau des 118 éléments, « Colorier le tableau » | Légende des couleurs (catégories, dégradé, dégradé étiré) | « Couleur claire = petite valeur, foncée = grande » ; pour électricité, chaleur, croûte : « ⚠️ Règle étirée : chaque couleur vaut environ 40,6 fois plus que celle d'avant » ; « ou moins » / « ou plus » aux bouts quand des éléments dépassent ; pastille « ? = valeur prévue, jamais mesurée » ; comment lire dans le texte. |
| Fiche, « Lourd ou léger ? » | Cube dans un bac d'eau | Revu : illustration expliquée par ses phrases (comme N bouteilles d'eau, coule / flotte). Pas de changement. |
| Duel, Qui suis-je ? | Cartes à valeurs, indices | Revus : pas de graphique. Pas de changement. |

## Labyrinthes (5 représentations)

| Livre, page | Représentation | Ce qui a changé |
|---|---|---|
| La course des chercheurs, « Lancer 200 fois » | Barres des cases regardées en moyenne | Les barres sont à l'échelle de **tout** le labyrinthe (avant : à l'échelle du plus grand, le dernier avait toujours une barre pleine) ; règle en cases dessous (« cases regardées (sur 100) ») ; dépliant (une ligne par chercheur, barre courte = mieux, moyenne à virgule, bleu = carte, rose = souris) ; phrase au toucher ; comment lire dans le texte. |
| La course des chercheurs, « Selon la fabrication » | Tableau fabrications × chercheurs | Comment lire dans le texte + dépliant (lignes, colonnes, petit = bon, vert = meilleur de la ligne). |
| Les familles (Kruskal), « Aller plus vite ? » ; Atelier à blocs, « Les familles, en différence » | Tableau « Lancer 200 fois » et verdict « coup du hasard » | « Comment lire ce tableau » sous le tableau ; le « tremblement du hasard » expliqué et chiffré (par exemple « l’écart (2,4) fait environ 8 fois le tremblement du hasard (0,3) »). Test `blocs-laby.cjs` adapté au nouveau texte. |
| La course, cartes des chercheurs | Compteurs « cases regardées · pas » | Revus : nombres avec leur unité, expliqués p. 1. Pas de changement. |
| Ateliers et livres de méthodes | Compteur « tirages / utiles » | Revu : en mots. Pas de changement. |

## Tests

Tous relancés sur la branche (serveur 8817) : probas-check, probas-pages (1280×800, 1024×768, 800×1200), atelier-blocs (1280×800, 1024×768), cartes-check, cartes-parcours (7 livres), cartes-tirage-commun, villes-check, villes-pages (3 tailles), atomes-fiches, lab-chemins-check, lab-chemins, lab-pages, blocs-laby, lab-juge, lab-juge-2, lab-bizarres. Seul test modifié : `blocs-laby.cjs` (l'expression régulière suit la nouvelle phrase « la différence (x) est trop petite »).

## Questions (recommandation appliquée, à revoir si besoin)

- **Q1** `rayons/graphiques/lecture.js` sert à tous les rayons : le déplacer dans `commun/` (non touché, consigne) ? Recommandation : oui, avec `lecture.css` dans `commun/style.css` ; le rayon vivant pourrait s'en servir.
- **Q2** Axe vertical de la simulation des dés en « combien de fois » (comptes) plutôt qu'en %. Avant le 1er lancer, l'axe compte « sur 100 lancers (ce qu'on attend) ». Le comparateur et l'escalier, eux, sont en % (chances exactes, rien n'est lancé).
- **Q3** Valeurs impossibles : montrées en colonnes vides (×) seulement **entre** deux valeurs possibles ; hors des bouts (1 ou 13 avec deux dés), c'est dit en mots (texte et dépliant) plutôt que par des colonnes vides à l'infini. Exception : l'escalier « au moins » ajoute une marche impossible au bout.
- **Q4** Toucher une colonne pour lire sa phrase faisait aussi changer le pari : maintenant le pari ne change plus une fois les lancers commencés.
- **Q5** Cartes, chances minuscules : « loupe » linéaire (0 à 2 %) plutôt qu'une jauge « ×10 ». Plus simple à lire, et c'est écrit en gros.
- **Q6** Après 1 seul lancer, l'échelle de la simulation suit la barre (hauteur 1) et les contours deviennent petits : c'est juste (on attend 0,17 fois), et la page « Comment lire » le fait voir. Garder une échelle fixe au début serait une autre option.
- **Q7** Les captures montrent qu'à 1024×768 le graphique des dés est sous la grille : il faut faire défiler l'appli pour voir la barre apparaître au 1er lancer (inchangé).
