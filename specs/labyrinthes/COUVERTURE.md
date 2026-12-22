# Couverture des specs — rayons Labyrinthes (25 livres) et Villes (8 livres)

Lancer : `cd tests && SPECS='../specs/{labyrinthes,villes}/**/*.feature' RAPPORT=/tmp/rapport-specs-labyrinthes-villes.json npx cucumber-js`
(et `SPECS='../specs/ateliers/labyrinthes-blocs.feature'` pour l'atelier à blocs « fabriquer »).

Chaque feature d'un livre a deux parties :

- des règles **écrites à la main** sur le geste clé du livre (le jeu, le juge, l'atelier, la carte) ;
- une règle « Hypothèse d'abord, réponse ensuite » : pour **chaque** hypothèse du livre, deux scénarios
  (la bonne réponse, puis une autre), avec le vrai texte de la comparaison et ce que le verrou débloque
  (bouton « Remontre-moi… », suite du texte, film, lecteur).

Étapes : `tests/specs-etapes/labyrinthes-*.mjs` et `villes-*.mjs` (plus `commun-hypothese.mjs`, `ateliers.mjs`, `cpu-navigateur.mjs` réutilisés tels quels).

## Sans navigateur (les règles du moteur)

| Feature | Ce qui est couvert |
|---|---|
| `00-garantie-et-juge.feature` | Le modèle (parfait = tout relié + cases − 1 passages), `analyser`, `jugerLibre` ; les 10 méthodes fabriquent toujours un labyrinthe parfait (plusieurs tailles, plusieurs hasards) ; le juge : partie juste, annuler, retoucher, continuer après une erreur, casser sans lancer le dé, lancer le dé plusieurs fois. |
| `bizarre-1-automate-regle.feature` | La règle B3/S1234 (naissance, survie), le passage grille de murs → grille de cellules, 20 graines dont aucune n'est parfaite, les trois réparations. |
| `../villes/0-calculs.feature` | Mesure d'un fil, morceaux et boucles, Kruskal = Prim = essai de tous les réseaux, échanges, Dijkstra (ordre de l'encre, 18 chemins), nombre de tours, plus proche voisin, décroiser, carrefour à 120°, règle d'Euler, fils indispensables, réseau solide le moins cher. |

## Labyrinthes — Pour commencer

| Livre | Feature | Couvert (hors règle « Hypothèse d'abord ») |
|---|---|---|
| Le secret des labyrinthes parfaits (`secret`) | `01-secret.feature` | Le labyrinthe de démonstration (toucher deux cases : le seul chemin s'allume) ; l'atelier : 24 passages = parfait, 25 = une boucle, 23 = une partie coupée. + 4 hypothèses. |

## Labyrinthes — Les méthodes

Pour les dix livres : la page « À toi de jouer » jouée **au doigt** (vrais clics sur les murs et le dé), le juge
(félicitations ; une erreur réparée tout de suite avec « ↶ Annuler » n'est jamais signalée ; une erreur sur laquelle on
continue est montrée — geste en rouge, bon geste en vert pointillé — et on reprend juste avant), le lien « 🧩 Voir en blocs ».
Le film de la méthode (éteint avant le pari, débloqué ensuite) est dans la règle « Hypothèse d'abord ».

| Livre | Feature | Particularités |
|---|---|---|
| L'arbre binaire (`arbre-binaire`) | `methode-01-arbre-binaire.feature` | partie complète au doigt ; 2 hypothèses |
| Le serpentin (`sidewinder`) | `methode-02-serpentin.feature` | partie complète ; 3 hypothèses |
| La promenade au hasard (`aldous-broder`) | `methode-03-promenade-au-hasard.feature` | **partie non jouée jusqu'au bout au navigateur** (promenade sans borne) : début de partie, validation trop tôt (« pas fini »), erreurs ; la partie complète est dans `00-garantie-et-juge` ; 2 hypothèses |
| Le fil d'Ariane (`backtracker`) | `methode-04-fil-d-ariane.feature` | partie complète ; 2 hypothèses |
| Chasse et tue (`chasse-et-tue`) | `methode-05-chasse-et-tue.feature` | partie complète ; 2 hypothèses |
| La tache qui pousse (`prim`) | `methode-06-tache-qui-pousse.feature` | partie complète ; 2 hypothèses |
| Les familles qui fusionnent (`kruskal`) | `methode-07-familles-qui-fusionnent.feature` | partie complète ; 3 hypothèses |
| Le promeneur qui efface ses boucles (`wilson`) | `methode-08-promeneur-qui-efface.feature` | comme la promenade au hasard : **pas de partie complète au navigateur** ; 2 hypothèses |
| Ligne par ligne (`eller`) | `methode-09-ligne-par-ligne.feature` | partie complète ; 2 hypothèses |
| La division (`division`) | `methode-10-division.feature` | partie complète (on construit des murs) ; 4 hypothèses |

## Labyrinthes — Labyrinthes bizarres

| Livre | Feature | Couvert (hors règle « Hypothèse d'abord ») |
|---|---|---|
| Le labyrinthe qui pousse tout seul (`automate`) | `bizarre-1-automate.feature`, `bizarre-1-automate-regle.feature` | Page « Change la règle » : générations, retour à 0, modèles de règle, nombres B/S, grille vide figée, « 📏 Mesurer » qui exige un pari, mesure lancée par la carte. + 4 hypothèses. |
| La courbe de Hilbert (`hilbert`) | `bizarre-2-hilbert.feature` | Atelier : tracer la courbe 4 × 4 mur par mur ; un serpent n'est pas la courbe ; carrefour refusé ; grille vide. + 3 hypothèses. |
| Le labyrinthe fractal (`fractal`) | `bizarre-3-fractal.feature` | Atelier : fractal 4 × 4 copie par copie ; bloc qui n'est plus une copie en orange ; grille vide. + 4 hypothèses. |
| Le labyrinthe tressé (`tresse`) | `bizarre-4-tresse.feature` | Atelier : ouvrir chaque cul-de-sac, juge (culs-de-sac en orange, boucles). + 5 hypothèses. |
| Le labyrinthe à un seul chemin (`unicursal`) | `bizarre-5-unicursal.feature` | Atelier : les deux voies sans couper (une grande boucle), avec le mur remis (un seul couloir), voie à travers un mur rouge refusée. + 2 hypothèses. |

## Labyrinthes — Sortir du labyrinthe

| Livre | Feature | Couvert (hors règle « Hypothèse d'abord ») |
|---|---|---|
| Un seul chemin (`un-seul-chemin`) | `sortir-1-un-seul-chemin.feature` | Tracer le seul chemin case par case ; une case à la fois ; pas à travers les murs ; « ↺ Recommencer ». + 3 hypothèses. |
| La main sur le mur (`main-sur-le-mur`) | `sortir-2-main-sur-le-mur.feature` | Choisir chaque pas comme la main droite jusqu'au fromage ; un pas de travers est expliqué et corrigé. + 5 hypothèses. |
| La craie de Trémaux (`tremaux`) | `sortir-3-tremaux.feature` | Suivre les règles de la craie jusqu'au fromage ; un couloir interdit est refusé avec la règle. + 2 hypothèses. |
| Boucher les culs-de-sac (`culs-de-sac`) | `sortir-4-culs-de-sac.feature` | Boucher tous les culs-de-sac (compteur) ; jamais la maison ni le fromage ; refus d'une case à deux sorties ou déjà bouchée. + 3 hypothèses. |
| Le fil et l'onde (`profondeur-largeur`) | `sortir-5-fil-et-onde.feature` | Choisir comme l'onde jusqu'au fromage ; bon choix confirmé ; case plus lointaine ou pas encore touchée refusée. + 4 hypothèses. |
| A*, l'onde avec une boussole (`a-etoile`) | `sortir-6-a-etoile.feature` | Choisir comme A* jusqu'au fromage ; bon choix confirmé avec les scores ; score plus grand ou case hors liste refusés. + 5 hypothèses. |
| La course des chercheurs (`course`) | `sortir-7-course.feature` | Ligne de départ (une carte par chercheur), départ éteint avant le pari, arrivée annoncée, « Une autre course », « Lancer 200 fois » (une barre par chercheur). + 4 hypothèses. |

## Labyrinthes — Ateliers

| Livre | Feature | Couvert |
|---|---|---|
| Atelier libre (`atelier-libre`) | `atelier-libre.feature` | Labyrinthe parfait recopié mur par mur ; boucle en rouge ; « ↶ Annuler » ; cases coupées en violet ; murs gardés après rechargement ; le pari remplace le bouton de validation. + 1 hypothèse. |
| Atelier à blocs (`atelier-blocs`) | `../ateliers/labyrinthes-blocs.feature` (existant, 4 scénarios réparés), `atelier-blocs-souris.feature` | Méthodes officielles parfaites, pas à pas, pari avant de voir tourner un programme, défis 1 à 3 (prédiction sur 5 hasards) ; défis souris 1 à 3 (trop de blocs, carte interdite, îles, pas de trop). |

**Non couvert dans l'atelier à blocs, volontairement** : poser les blocs un par un au doigt (Blockly : déjà décrit par
`specs/ateliers/`, hors de ma tranche) ; les pages de lecture « Tout d'un coup », « Aller plus vite » (comparaison de 200
labyrinthes : longue) et les paris des pages souris « Le piège de l'île », « Pledge », « Trémaux », « A* » — les méthodes
de la souris elles-mêmes sont vérifiées par les trois défis.

## Villes

Les gestes sont de vrais clics sur la carte (ville, fil, point de la grille) et un vrai glisser pour le carrefour.

| Livre | Feature | Couvert (hors règle « Hypothèse d'abord ») |
|---|---|---|
| Relier toutes les villes (`relier`) | `villes/1-relier.feature` | Carte en attente avant le pari ; « ✔ J'ai fini » : morceaux, boucle en rouge, 6 fils ; la comparaison n'arrive qu'à la fin de l'essai ; fil enlevé au doigt ; réseau gardé. + 3 hypothèses. |
| Le moins de fil possible (`moins-de-fil`) | `villes/2-moins-de-fil.feature` | La règle (deux points de la grille) ; « ✔ Est-ce le plus court ? » (pas relié, boucle, échange proposé, minimum) ; « ⇄ Faire l'échange » jusqu'au minimum. + 4 hypothèses. |
| Le réseau qui résiste à une panne (`panne`) | `villes/7-panne.feature` | Saboteur (fil coupé, villes grises, réparation) ; défi : « ✔ Vérifier » (fils indispensables, solide mais cher, le moins cher). + 6 hypothèses. |
| Le chemin le plus court (`chemin-court`) | `villes/3-chemin-court.feature` | Tracer de A à I (pas de route, déjà passé, retour arrière, plus court, détour) ; « À toi d'être l'onde » (juste, égalité, erreur, compte final). + 1 hypothèse (l'autre, `court`, est jouée à la main avec son essai). |
| Le grand tour (`grand-tour`) | `villes/4-grand-tour.feature` | Tracer un tour, verrou refusé sans tour complet, comparaison au meilleur, tour figé après le pari, « ↺ Un autre tour », défi contre le voisin. + 5 hypothèses. |
| Le carrefour qui raccourcit (`carrefour`) | `villes/5-carrefour.feature` | Carrefour figé avant le pari, glissé au bon endroit (12,0 km) et au mauvais (19,4 km). + 4 hypothèses. |
| Tracer sans lever le crayon (`sans-lever`) | `villes/6-sans-lever.feature` | Königsberg (coincé → résultat du pari), la maison (réussie depuis un coin, coincé depuis le toit), « 🔢 Compter », changement de carte. + 3 hypothèses. |
| Atelier des villes (`atelier`) | `villes/8-atelier.feature` | Ajouter/enlever des villes, 12 au plus, fils et boucles, carte gardée, saboteur ; méthodes sur ma carte : le plus court, films Kruskal et Prim, onde, crayon, meilleur tour, réseau solide, messages « il faut au moins N villes ». |

**Non couvert dans Villes, volontairement** : les films des pages « Regarder » image par image (leur calcul est dans
`0-calculs.feature`, leur déblocage dans les règles « Hypothèse d'abord ») ; déplacer une ville de l'atelier en la faisant glisser ; les pages
« Pourquoi » sans interaction ; les cartes « au hasard » du défi du grand tour au-delà de la carte n° 1.
