# Couverture des specs — rayons « Le vivant » et « Faire de la science »

Lancer : `cd tests && SPECS='../specs/vivant/**/*.feature' npx cucumber-js` puis `SPECS='../specs/science/**/*.feature'`.
Étapes : `tests/specs-etapes/vivant-*.mjs` et `science-*.mjs` (les étapes génériques des deux rayons sont dans `vivant-commun.mjs`).
Les 40 livres de la tranche (29 du vivant, 11 de science) ont chacun au moins une feature.

## Le vivant (29 livres) — `specs/vivant/`

| Livre (titre de l'étagère) | Feature | Ce qui est couvert (les règles de la feature) |
|---|---|---|
| L'arbre du vivant (`arbre-du-vivant`) | `tout-le-vivant/arbre-du-vivant.feature` (14 scénarios) | Deux branches se rejoignent à leur ancêtre commun le plus proche ; Le juge de l'atelier compare chaque groupe à l'arbre des scientifiques ; Toucher deux espèces montre leur ancêtre commun ; Les questions de cousins : une hypothèse verrouillée, puis l'arbre répond ; L'atelier : je fabrique l'arbre de 9 espèces, il est vérifié une seule fois quand il est fini. |
| Les fiches des espèces (`fiches-especes`) | `tout-le-vivant/fiches-especes.feature` (11 scénarios) | La galerie montre toutes les fiches, avec leur photo ; Les records : mes hypothèses d'abord, le tri ensuite ; Une fiche donne la photo, la taille comparée et la source de chaque chiffre. |
| La fiche d'une espèce (`espece`, le 29e fichier de `rayons/vivant/livres`, ouvert depuis les fiches) | `tout-le-vivant/fiches-especes.feature` | Règle « Une fiche donne la photo, la taille comparée et la source de chaque chiffre » (un constat sur « combien de fois toi »). |
| Le duel des espèces (`duel-especes`) | `tout-le-vivant/duel-especes.feature` (3 scénarios) | Qui gagne une manche ; Les cartes s'impriment, chacune avec sa photo créditée. |
| Qui suis-je ? (vivant) (`qui-suis-je-vivant`) | `tout-le-vivant/qui-suis-je.feature` (6 scénarios) | Les indices arrivent un par un et ne donnent jamais le nom ; Une seule réponse, puis on compare ; On peut jouer avec une seule planche. |
| De la spore au calmar géant (`zoom-tailles`) | `tout-le-vivant/zoom-tailles.feature` (6 scénarios) | Chaque appui change l'échelle d'un facteur 10 ; Les deux questions du livre demandent une hypothèse avant la réponse. |
| La grande descente (`descente`) | `abysses/descente.feature` (7 scénarios) | La pression : une atmosphère de plus tous les 10 mètres ; L'eau avale les couleurs une par une, le rouge d'abord ; La colonne se parcourt, le tableau suit ; Hypothèse d'abord, réponse ensuite. |
| Rouge dans le noir (`couleurs-abysses`) | `abysses/couleurs-abysses.feature` (6 scénarios) | Le labo montre ce que l'œil reçoit vraiment ; Hypothèse d'abord, réponse ensuite. |
| Les lumières des abysses (`bioluminescence`) | `abysses/bioluminescence.feature` (7 scénarios) | Hypothèse d'abord, réponse ensuite ; Les jeux se jouent dans l'appli. |
| La neige marine (`neige-marine`) | `abysses/neige-marine.feature` (7 scénarios) | La règle de Martin : 10 % quittent la surface, puis ça diminue de moins en moins vite ; L'appli montre les grammes et les flocons ; Hypothèse d'abord, réponse ensuite. |
| La vie sans soleil (`sources-chaudes`) | `abysses/sources-chaudes.feature` (7 scénarios) | Plus on appuie, plus il faut chauffer pour faire bouillir l'eau ; Les trois onglets de l'appli ; Hypothèse d'abord, réponse ensuite. |
| Quand une baleine tombe (`chute-de-baleine`) | `abysses/chute-de-baleine.feature` (4 scénarios) | La frise suit le temps choisi ; Hypothèse d'abord, réponse ensuite. |
| Fabrique ton animal des abysses (`fabrique-abysses`) | `abysses/fabrique-abysses.feature` (8 scénarios) | Le juge donne des points par étage : 5 points ou plus, c'est « parfait » ; La fabrique juge l'animal à chaque choix ; Aux défis, je prédis le score avant de le voir. |
| Qui es-tu, petite bête ? (`cle-determination`) | `insectes/cle-determination.feature` (13 scénarios) | La clé du livre se lit comme un arbre à l'envers ; La bête mystère : mon hypothèse d'abord, la clé vérifie ensuite ; Fabriquer sa clé : chaque question doit couper une case en deux. |
| Le scarabée à la loupe (`scarabee-loupe`) | `insectes/scarabee-loupe.feature` (6 scénarios) | Toucher une partie du schéma ouvre sa fiche ; Hypothèse d'abord, réponse ensuite. |
| La métamorphose (`metamorphose`) | `insectes/metamorphose.feature` (7 scénarios) | Chaque stade est montré en vrai, en photo ; La frise se lit avec son mode d'emploi ; Hypothèse d'abord, réponse ensuite. |
| Les records des insectes (`records-insectes`) | `insectes/records-insectes.feature` (7 scénarios) | Hypothèse d'abord, le calcul ensuite ; L'appli refait le calcul pour ma taille et mon poids ; Les géants sont dessinés à la même échelle, et chacun a sa photo. |
| Compter ce qu'on ne peut pas compter (`compter-insectes`) | `insectes/compter-insectes.feature` (4 scénarios) | La prairie : quatre étapes, puis mon estimation, puis le vrai nombre ; Recommencer 500 fois montre ce que fait le hasard. |
| Pourquoi pas de scarabée géant ? (`pas-de-geant`) | `insectes/pas-de-geant.feature` (4 scénarios) | Hypothèse d'abord, réponse ensuite ; Le curseur « Agrandir » refait les calculs. |
| Des couleurs sans peinture (`couleurs-insectes`) | `insectes/couleurs-insectes.feature` (8 scénarios) | Le calcul de la couche mince (moteur) ; Le labo de la couche mince ; Hypothèse d'abord, réponse ensuite. |
| Le bousier et la Voie lactée (`bousier-etoiles`) | `insectes/bousier-etoiles.feature` (5 scénarios) | Le jeu : garder le repère du ciel au même endroit ; Hypothèse d'abord, l'expérience des chercheurs ensuite ; La simulation : 12 bousiers sous chaque ciel. |
| Le scarabée bombardier (`bombardier`) | `insectes/bombardier.feature` (5 scénarios) | Une équation est juste quand il y a autant d'atomes de chaque sorte avant et après ; Le jet se regarde au ralenti. |
| On ne goûte jamais (`securite-champignons`) | `champignons/securite-champignons.feature` (8 scénarios) | La règle d'or et la fiche danger ; Les neuf « astuces » sont toutes fausses : mon avis d'abord, l'explication ensuite ; « Et toi, que fais-tu ? » : quatre situations, un bon réflexe chacune.  Plus `champignons/regle-d-or.feature` (4 scénarios) : La règle d'or ouvre la planche ; Aucun jeu ne fait deviner si un champignon se mange ; Le bandeau de sécurité est affiché dans l'appli de chaque livre. |
| Le réseau sous la forêt (`mycelium`) | `champignons/mycelium.feature` (6 scénarios) | Le calcul du réseau (moteur) ; Hypothèse d'abord, réponse ensuite ; Le défi : une seule vérification, puis la comparaison avec le meilleur réseau ; Sous la terre, l'échange. |
| Des milliards de spores (`sporee`) | `champignons/sporee.feature` (8 scénarios) | Le calcul de la chance (moteur) ; Hypothèse d'abord, réponse ensuite ; Le jeu des spores se lit avec son mode d'emploi ; L'expérience de la sporée se fait avec un adulte, sans champignon cueilli. |
| Ni plante ni animal (`ni-plante-ni-animal`) | `champignons/ni-plante-ni-animal.feature` (6 scénarios) | Le tableau : je remplis la colonne 🍄, puis je vérifie une seule fois ; Hypothèse d'abord, réponse ensuite ; Les schémas. |
| Les recycleurs de la forêt (`decomposeurs`) | `champignons/decomposeurs.feature` (6 scénarios) | Le calcul de la demi-vie (moteur) ; Hypothèse d'abord, la forêt en accéléré ensuite. |
| Les ronds de sorcières (`ronds-sorcieres`) | `champignons/ronds-sorcieres.feature` (6 scénarios) | Le calcul de l'âge (moteur) : rayon ÷ vitesse ; Hypothèse d'abord, réponse ensuite. |
| Les champignons zombies (`champignons-zombies`) | `champignons/champignons-zombies.feature` (5 scénarios) | Le cycle se raconte étape par étape, simplement ; Le jeu de la morsure : mes réglages d'abord, les observations ensuite ; Hypothèse d'abord, réponse ensuite. |

Règles du site pour ce rayon : `regles-du-rayon.feature` (les 57 espèces ont une photo présente, créditée, sous licence
libre, et chaque fait cite sa source) ; `champignons/regle-d-or.feature` (le bandeau « on ne goûte jamais » sur toutes les
pages des 7 livres, aucune carte « comestible / mortel ») ; les photos des insectes dans les features de la planche.

## Faire de la science (11 livres) — `specs/science/`

| Livre (titre de l'étagère) | Feature | Ce qui est couvert |
|---|---|---|
| La machine mystère (`boite-noire`) | `methode/machine-mystere.feature` | Le moteur (idées éliminées par un test, tests qui cherchent le NON), l'essai avec pari, la liste des idées, l'annonce d'une règle juste ou fausse, l'étoile. |
| L'atelier des machines mystères (`atelier-machines`) | `methode/atelier-machines.feature` | La bibliothèque de 100 machines, le score du défi, la machine du jour, le mode guidé, le plan d'expérience, le mode scientifique (modèle en blocs, prédictions, versions), le labo, le jeu à deux et la fabrique. |
| Une expérience honnête (`bonne-experience`) | `methode/experience-honnete.feature` | Le juge (tous les défauts), le tremblement du hasard, les conclusions, la mission 1 de bout en bout, le défi du tricheur. |
| Ensemble ne veut pas dire « à cause de » (`cause-ou-hasard`) | `methode/cause-ou-hasard.feature` | La force du lien, la ville et les enfants inventés, l'expérience du marchand fermé, les 500 courbes du hasard, les hypothèses. |
| Mon carnet d'expériences (`carnet`) | `methode/carnet-experiences.feature` | La vérification en 9 points, les moyennes, le carnet d'exemple, « Repère l'erreur ». |
| Mesurer, c'est se tromper un peu (`mesurer`) | `modeles/mesurer.feature` | Moyenne, médiane, écart typique, chiffres utiles ; les cinq mesures, la mesure bizarre, l'aide « ❓ Comment lire ce graphique », la barre d'erreur. |
| Tous les modèles sont faux… (`modeles`) | `modeles/tous-les-modeles-sont-faux.feature` | Pendule, haricot, scarabées, carte (calculs et hypothèses), les cinq cartes de l'atome, les portraits crédités, Rutherford, Bohr, le nuage. |
| Vrai ou utile ? (`vrai-ou-utile`) | `modeles/vrai-ou-utile.feature` | Les trois Terres, Newton et la relativité, le GPS, le jeu des 11 tâches et ses points. |
| Quand l'intuition se trompe (`intuitions`) | `modeles/intuitions.feature` | Les six paris et leurs calculs, « À toi de compter ». |
| Les savants qui avaient tort (`remise-en-question`) | `histoire/savants-qui-avaient-tort.feature` | Une enquête complète (indices, pari verrouillé, ce qui s'est passé), le dossier de Biot, Lavoisier, la bactérie, le grand jeu de la frise (un scénario `@bug`). |
| Comment être sûr ? (`etre-sur`) | `histoire/comment-etre-sur.feature` | Preuve ou avis, refaire l'expérience, l'éclipse de 1919, les relecteurs, « je ne sais pas encore », sûr à combien, le détecteur d'arguments. |

Règle du site pour ce rayon : `regles-du-rayon.feature` (pas d'exemple morbide, avec les listes de mots des tests existants).

## Ce qui n'est PAS couvert, exprès

- **Les jeux au chronomètre ou au geste continu** : garder le cap du bousier (une partie complète), « Le jeu du feu vert » et « Chronomètre une balle »
  (Mesurer), le curseur « Newton se trompe de 10 % » (Vrai ou utile ?). Leur résultat dépend d'un temps de réaction ; les specs
  décrivent l'ouverture du jeu et la règle, pas une partie.
- **Les gestes de glisser-déposer des blocs** (atelier des machines, mode scientifique, labo, plan d'expérience, paillasse) : les
  modèles sont posés par l'API de l'éditeur, avec une formulation neutre. Les vrais gestes sont déjà dans `tests/science-machines.cjs`.
- **Les modes 🗺 Parcours et ⏱ Défi de l'atelier à l'écran** : le score du défi est couvert côté moteur ; le parcours (20 machines à la
  suite) et le chronomètre du défi ne sont pas joués.
- **La fenêtre d'impression** (carnet, cartes du duel) et **les liens de partage** : la planche à imprimer est décrite, pas le
  dialogue d'impression du navigateur.
- **Les six autres enquêtes des « savants qui avaient tort »** en détail : une enquête complète (L'Aigle) vaut pour le mécanisme
  commun ; trois autres pages ont un scénario sur leur expérience propre. Les continents, Pluton, Neptune et Pasteur ne sont
  couverts que par la frise.
- **Les valeurs tirées au hasard** (mesures simulées, tirs de Rutherford, bête mystère) : les scénarios citent seulement ce qui est
  stable, ou lisent la vérité dans les données de la page.
- **Le texte de chaque page de gauche** : seules les phrases qui portent une règle ou une révélation sont citées.
- **`rayons/science/methode/machines.js`** n'est que lu (moteur partagé avec un autre projet) ; rien n'y est modifié.
