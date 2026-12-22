# Couverture — rayons Probabilités (dés), Cartes et Atomes

Ce que décrivent les specs de `specs/probabilites/`, `specs/cartes/` et `specs/atomes/`
(plus les trois specs d'ateliers déjà là : `specs/ateliers/des.feature`, `cartes.feature`, `chimie.feature`).

Lancer cette tranche :

    cd tests && SPECS='../specs/{probabilites,cartes,atomes}/**/*.feature' RAPPORT=/tmp/rapport-specs-probas-atomes.json npx cucumber-js
    cd tests && SPECS='../specs/ateliers/{des,cartes,chimie}.feature' npx cucumber-js

Étapes : `tests/specs-etapes/probas-outils.mjs` (commun aux trois rayons), `probas-des.mjs`, `probas-fractions.mjs`,
`probas-formes.mjs`, `probas-atelier.mjs`, `cartes-livres.mjs`, `atomes-moteur.mjs`, `atomes-livres.mjs`, `atomes-chimie.mjs`.

## Rayon Probabilités (dés) — `rayons/probabilites/livres/`

| Livre | Feature | Ce qui est couvert |
|---|---|---|
| Fractions et pourcentages (`fractions`) | `07-fractions.feature` (20 scénarios et plans) | Calculs purs (`fractions/calculs.js`) sans navigateur ; faces qui gagnent ; découper et colorier (une vérification par défi) ; recouper / regrouper ; « quel pari est meilleur ? » avec hypothèse ; grille de 100 cases ; arrondi « ≈ » ; jeu des trios. |
| La somme de deux dés (`somme-deux-des`) | `01-somme-deux-des.feature` (13) | Grille 6 × 6 et ses surlignages, hypothèse sur la somme la plus fréquente, simulation (lancers, compteur, écart), lecture d'une barre, aides « ❓ Comment lire cette grille / ce graphique ». |
| Faire au moins… (`au-moins`) | `02-au-moins.feature` (9) | L'escalier des chances cumulées, hypothèse, réglages de dés, aide « Comment lire l'escalier ». |
| Le meilleur de deux dés (`meilleur-de-deux`) | `03-meilleur-de-deux.feature` (6) | Meilleur de 2D6, avantage / désavantage au D20, hypothèses, simulation qui remplit les contours. |
| Combien de lancers pour un 6 ? (`attendre-le-6`) | `04-attendre-le-6.feature` (7) | Partie lancer par lancer, moyenne 6 mais mode 1, « le dé n'a pas de mémoire », autres dés. |
| Le livre des classiques (`classiques`) | `05-classiques.feature` (12) | Comparateur de recettes (chances exactes), D20 plat contre 3D6 en bosse, 4D6 sans le plus petit, bouton « 🎲 Simuler ». |
| Les dés qui tournent en rond (`non-transitifs`) | `06-non-transitifs.feature` (8) | Aucun dé n'est le meilleur, l'ordinateur choisit le dé qui bat le mien (5 fois sur 9), mille duels, dés d'Efron, aide du graphique. |
| La forme des dés (`forme-des`) | `08-forme-des.feature` (13) | Calculs des solides (`formes/polyedres.js`) sans navigateur ; fiches faces / sommets / arêtes ; angles autour d'un coin ; pas de 6e solide parfait ; doubles pyramides, trapézoèdres, dés longs. |
| Atelier à blocs des dés (`atelier-blocs`) | `09-atelier-blocs.feature` (17) + `specs/ateliers/des.feature` (6, déjà là) | Moteur `programme-des.js` (relecture en une ligne) sans navigateur ; « Montre-moi » ; « ou » sans double compte ; tableau des cas, simulation ; comparateur et duel ; prédiction avant de voir les chances (voiles) ; classiques ouverts en blocs. |

## Rayon Cartes — `rayons/cartes/livres/`

| Livre | Feature | Ce qui est couvert |
|---|---|---|
| Compter les chances (`compter`) | `01-compter.feature` (12) | Grille des 52 cartes (en-têtes, choix), fraction vivante, pari, simulateur (verrou avant prédiction, séries, jauges). |
| Et, ou, sauf (`et-ou-sauf`) | `02-et-ou-sauf.feature` (13) | Deux conditions A / B, pastilles, bilan, « ou » sans double compte, laboratoire, simulation à deux calculs. |
| Je sais déjà quelque chose (`je-sais-deja`) | `03-je-sais-deja.feature` (9, dont 1 `@bug`) | Indices qui grisent, nouveau total, impossible / certain, carte grisée intouchable, labo des indices, « Devine la carte », tirages jetés. |
| Deux cartes de suite (`deux-cartes`) | `04-deux-cartes.feature` (15) | Avec / sans remise, arbre des chances étape par étape, produit le long d'un chemin, somme des feuilles, « Fais pousser ton arbre » (défis), exactement un as, pari, simulation rare avec loupe, aide « Comment lire ce graphique ». |
| Combien de façons ? (`combien-de-facons`) | `05-combien-de-facons.feature` (9) | Rangements de 3 et 4 cartes, cases, paires d'as, machine à factorielles et ses repères, 52 !, pari du mélange unique, simulation. |
| Est-ce un jeu juste ? (`jeu-juste`) | `06-jeu-juste.feature` (8) | Partie parfaite et bilan, prix juste, plusieurs prix, « Invente un jeu juste », pari du forain, simulations en jetons. |
| Les pièges du hasard (`pieges`) | `07-pieges.feature` (10) | Trois cartes recto-verso (pari gardé d'une page à l'autre), gros lot à 3 et 10 cartes, anniversaires (courbe après le pari, 57 personnes, calendrier), simulations. |
| Moteur du jeu de cartes (`jeu.js`) | `specs/ateliers/cartes.feature` (5, déjà là) | Paquet, conditions, comptages. |

## Rayon Atomes — `rayons/atomes/livres/` et `gros-livres/atelier-chimie/`

| Livre | Feature | Ce qui est couvert |
|---|---|---|
| Moteurs `atome/calculs.js`, `atome/noyaux.js`, `lumiere/calculs.js` | `01-moteur-atome-lumiere.feature` (12 scénarios et plans, sans navigateur) | Couches 2-8-8, mains, charge, niveaux du jeu des mains (solutions), avis sur les neutrons, règles « autant » / « 1,5 fois », zoom, terrain de foot, énergie d'un photon, diffusion, lampes, lumières et peintures. |
| Le tableau des 118 éléments (`tableau`) | `02-tableau.feature` (10) | 118 cases, lignes, colonnes, tableau sans découpage, hypothèses « liquides » et « fonte », coloriage par propriété, légende (règle étirée, valeurs prévues ou inconnues), valeur au 1er toucher, fiche au 2e. |
| Les 118 fiches (`element`, `?z=`) | `03-fiche-element.feature` (9) | Présentation (mercure, hélium, oganesson), hypothèse solide / liquide / gaz et thermomètre masqué, fonte du fer, hypothèse flotte / coule (mercure, sodium), cas sans hypothèse (gaz, valeur inconnue). |
| Le duel des éléments (`duel`) | `04-duel.feature` (7) | Partage 59 / 59, plus grande valeur, date la plus ancienne, « ? » perd, égalité, fin de partie, planche à imprimer. |
| Qui suis-je ? (`qui-suis-je`) | `05-qui-suis-je.feature` (6) | Indices un par un, raisons = indices lus, bonne réponse (points, record, fiche), mauvaise réponse expliquée, niveaux. |
| C'est quoi, un atome ? (`atome`) | `06-atome.feature` (14) | Grand zoom et son hypothèse, ordres de grandeur (cheveu, 1 836 électrons), constructeur (ion, autre élément, carbone 14, trois défis), hypothèse sur les neutrons, jeu « qui se tient la main ? » (H₂, H₂O, O₂, solution). |
| Les matériaux des Anciens (`materiaux-anciens`) | `07-materiaux-anciens.feature` (10, dont 1 `@bug`) | Mélangeur de métaux, défi de l'artisan romain, métaux et planètes, Lavoisier, Davy, Démocrite, frise à ranger, élément caché, annonce à lire. |
| La lumière et les couleurs (`lumiere-couleurs`) | `08-lumiere-couleurs.feature` (17, dont 2 `@bug`) | Prisme, arc-en-ciel à ranger, règle en nanomètres, ciel bleu, lampes et objets, défi des lampes, écran, peintures, flammes, LED, silicium, pigment / structure / lumière, aides « ❓ Comment lire ». |
| L'atelier de chimie (gros livre) | `09-atelier-chimie.feature` (3 scénarios et plans) + `specs/ateliers/chimie.feature` (5, déjà là) | Bienvenue, cinq onglets et leurs visites guidées, compteurs du constructeur de molécules ; le Lego d'atomes (protons, neutrons, électrons, ions, badge) est dans la feature déjà là. |

## Aides « ❓ Comment lire » (`rayons/graphiques/lecture.js`)

Couvertes là où les livres les utilisent : grille et graphique des sommes (`01`), escalier (`02`), graphique des duels (`06`),
jauges du simulateur de cartes (`cartes/04`), règle des couleurs et énergie des photons (`atomes/08`).
Vérifié à chaque fois : l'aide est repliée au départ, se déplie au toucher, et son texte explique le graphique.

## Ce qui n'est volontairement pas couvert

- **Les 118 fiches une par une** : une seule feature sur quelques éléments typiques (solide, liquide, gaz, métal qui flotte,
  valeur inconnue, dernier élément). Les données elles-mêmes (`rayons/atomes/donnees/`) ont leurs propres contrôles (`tests/atomes-*.`).
- **Les images et leurs crédits**, le dessin exact des SVG (thermomètre, courbes, arbre, polyèdres 3D) : on vérifie les textes
  et les états, pas les pixels.
- **L'impression** des cartes du duel (`window.print`) : on vérifie la planche, pas la boîte d'impression.
- **Atelier de chimie** : le constructeur de molécules (50 molécules, 18 missions), les formes 3D, les jeux (alchimiste,
  petit chimiste) et les 13 chapitres du cours ne sont décrits que par leur porte d'entrée. C'est une appli de 400 Ko
  en un seul fichier : elle mérite sa propre série de specs (voir QUESTIONS.md, Q5).
- **Résultats exacts des tirages au hasard** : les simulations sont vérifiées par des fourchettes larges et par ce qui
  ne dépend pas du hasard (nombre d'essais, phrases, verrous).
- **Pages « À retenir »** et pages de pur texte : pas de scénario dédié (rien à manipuler) ; leurs textes sont cités
  quand un geste les fait apparaître.
- **Sons, vibrations, mémoire entre deux visites** (`localStorage`) : hors de cette tranche, sauf le pari gardé d'une page
  à l'autre dans « Les pièges du hasard ».
