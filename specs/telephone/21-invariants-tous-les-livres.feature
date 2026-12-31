# language: fr
# FICHIER ÉCRIT PAR specs/telephone/generer-invariants.mjs : ne pas le corriger à la main, relancer le script.
# Les invariants du téléphone, livre par livre, aux quatre écrans de l'audit (360×740, 740×360, 412×915, 915×412, tactile).
# Chaque livre est ouvert une fois, toutes ses pages (et sous-pages) sont mesurées à chaque écran ; la mesure sert aux cinq règles.
# Code mesuré : commun/livre.js, commun/style.css et chaque livre de rayons/*/livres/.
# Cadrage : « Méthode de l'audit » et la règle « tout en un clic ». Contrat : CONTRAT.md, § 11. Nombres de départ : MESURES.md.
# MESURES=/tmp/mesures.json écrit le relevé livre par livre et le bilan.

@complet @navigateur
Fonctionnalité: Les invariants du téléphone sur tous les livres de l'étagère
  Les mêmes cinq invariants que l'échantillon, sur tous les livres qui s'ouvrent dans la double page (l'Atelier de
  chimie, gros livre à part, est hors chantier : choix T7). Long (une demi-heure) : étiquette @complet, hors de @telephone.

  Règle: La liste des livres mesurés suit le catalogue

    Scénario: Tous les livres du catalogue sont dans cette feature
      Alors la feature « 21-invariants-tous-les-livres.feature » mesure tous les livres du catalogue qui s'ouvrent dans la double page

  @a-faire
  Règle: Dans chaque livre, « Lire » ne défile pas

    Plan du scénario: <titre> : « Lire » ne défile pas
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors « Lire » ne défile à aucune page, à aucun des quatre écrans

      Exemples:
        | chemin                         | titre                                           |
        | labyrinthes/secret             | Le secret des labyrinthes parfaits              |
        | labyrinthes/arbre-binaire      | L'arbre binaire                                 |
        | labyrinthes/sidewinder         | Le serpentin                                    |
        | labyrinthes/aldous-broder      | La promenade au hasard                          |
        | labyrinthes/backtracker        | Le fil d'Ariane                                 |
        | labyrinthes/chasse-et-tue      | Chasse et tue                                   |
        | labyrinthes/prim               | La tache qui pousse                             |
        | labyrinthes/kruskal            | Les familles qui fusionnent                     |
        | labyrinthes/wilson             | Le promeneur qui efface ses boucles             |
        | labyrinthes/eller              | Ligne par ligne                                 |
        | labyrinthes/division           | La division                                     |
        | labyrinthes/automate           | Le labyrinthe qui pousse tout seul              |
        | labyrinthes/hilbert            | La courbe de Hilbert                            |
        | labyrinthes/fractal            | Le labyrinthe fractal                           |
        | labyrinthes/tresse             | Le labyrinthe tressé                            |
        | labyrinthes/unicursal          | Le labyrinthe à un seul chemin                  |
        | labyrinthes/un-seul-chemin     | Un seul chemin                                  |
        | labyrinthes/main-sur-le-mur    | La main sur le mur                              |
        | labyrinthes/tremaux            | La craie de Trémaux                             |
        | labyrinthes/culs-de-sac        | Boucher les culs-de-sac                         |
        | labyrinthes/profondeur-largeur | Le fil et l'onde                                |
        | labyrinthes/a-etoile           | A*, l'onde avec une boussole                    |
        | labyrinthes/course             | La course des chercheurs                        |
        | labyrinthes/atelier-libre      | Atelier libre                                   |
        | labyrinthes/atelier-blocs      | Atelier à blocs                                 |
        | probabilites/fractions         | Fractions et pourcentages                       |
        | probabilites/somme-deux-des    | La somme de deux dés                            |
        | probabilites/au-moins          | Faire au moins…                                 |
        | probabilites/meilleur-de-deux  | Le meilleur de deux dés                         |
        | probabilites/attendre-le-6     | Combien de lancers pour un 6 ?                  |
        | probabilites/classiques        | Le livre des classiques                         |
        | probabilites/non-transitifs    | Les dés qui tournent en rond                    |
        | probabilites/forme-des         | La forme des dés                                |
        | probabilites/atelier-blocs     | Atelier à blocs des dés                         |
        | cartes/compter                 | Compter les chances                             |
        | cartes/et-ou-sauf              | Et, ou, sauf                                    |
        | cartes/je-sais-deja            | Je sais déjà quelque chose                      |
        | cartes/deux-cartes             | Deux cartes de suite                            |
        | cartes/combien-de-facons       | Combien de façons ?                             |
        | cartes/jeu-juste               | Est-ce un jeu juste ?                           |
        | cartes/pieges                  | Les pièges du hasard                            |
        | atomes/atome                   | C'est quoi, un atome ?                          |
        | atomes/tableau                 | Le tableau des 118 éléments                     |
        | atomes/duel                    | Le duel des éléments                            |
        | atomes/qui-suis-je             | Qui suis-je ?                                   |
        | atomes/materiaux-anciens       | Les matériaux des Anciens                       |
        | atomes/lumiere-couleurs        | La lumière et les couleurs                      |
        | villes/relier                  | Relier toutes les villes                        |
        | villes/moins-de-fil            | Le moins de fil possible                        |
        | villes/panne                   | Le réseau qui résiste à une panne               |
        | villes/chemin-court            | Le chemin le plus court                         |
        | villes/grand-tour              | Le grand tour                                   |
        | villes/carrefour               | Le carrefour qui raccourcit                     |
        | villes/sans-lever              | Tracer sans lever le crayon                     |
        | villes/atelier                 | Atelier des villes                              |
        | vivant/arbre-du-vivant         | L'arbre du vivant                               |
        | vivant/fiches-especes          | Les fiches des espèces                          |
        | vivant/duel-especes            | Le duel des espèces                             |
        | vivant/qui-suis-je-vivant      | Qui suis-je ? (vivant)                          |
        | vivant/zoom-tailles            | De la spore au calmar géant                     |
        | vivant/descente                | La grande descente                              |
        | vivant/couleurs-abysses        | Rouge dans le noir                              |
        | vivant/bioluminescence         | Les lumières des abysses                        |
        | vivant/neige-marine            | La neige marine                                 |
        | vivant/sources-chaudes         | La vie sans soleil                              |
        | vivant/chute-de-baleine        | Quand une baleine tombe                         |
        | vivant/fabrique-abysses        | Fabrique ton animal des abysses                 |
        | vivant/cle-determination       | Qui es-tu, petite bête ?                        |
        | vivant/scarabee-loupe          | Le scarabée à la loupe                          |
        | vivant/metamorphose            | La métamorphose                                 |
        | vivant/records-insectes        | Les records des insectes                        |
        | vivant/compter-insectes        | Compter ce qu'on ne peut pas compter            |
        | vivant/pas-de-geant            | Pourquoi pas de scarabée géant ?                |
        | vivant/couleurs-insectes       | Des couleurs sans peinture                      |
        | vivant/bousier-etoiles         | Le bousier et la Voie lactée                    |
        | vivant/bombardier              | Le scarabée bombardier                          |
        | vivant/securite-champignons    | On ne goûte jamais                              |
        | vivant/mycelium                | Le réseau sous la forêt                         |
        | vivant/sporee                  | Des milliards de spores                         |
        | vivant/ni-plante-ni-animal     | Ni plante ni animal                             |
        | vivant/decomposeurs            | Les recycleurs de la forêt                      |
        | vivant/ronds-sorcieres         | Les ronds de sorcières                          |
        | vivant/champignons-zombies     | Les champignons zombies                         |
        | science/boite-noire            | La machine mystère                              |
        | science/atelier-machines       | L'atelier des machines mystères                 |
        | science/bonne-experience       | Une expérience honnête                          |
        | science/cause-ou-hasard        | Ensemble ne veut pas dire « à cause de »        |
        | science/carnet                 | Mon carnet d'expériences                        |
        | science/mesurer                | Mesurer, c'est se tromper un peu                |
        | science/unites-si              | Le Système international : les unités du monde  |
        | science/modeles                | Tous les modèles sont faux…                     |
        | science/vrai-ou-utile          | Vrai ou utile ?                                 |
        | science/intuitions             | Quand l'intuition se trompe                     |
        | science/remise-en-question     | Les savants qui avaient tort                    |
        | science/etre-sur               | Comment être sûr ?                              |
        | robots/electricite             | C'est quoi, l'électricité ?                     |
        | robots/circuit                 | Le circuit qui fait le tour                     |
        | robots/tension-courant         | Pousser et couler : tension et courant          |
        | robots/composants              | La boîte des composants                         |
        | robots/lire-schema             | Lire un schéma                                  |
        | robots/labo-circuits           | Le labo des circuits                            |
        | robots/semi-conducteurs        | Conducteurs, isolants… et entre les deux        |
        | robots/dopage                  | Le dopage : N et P                              |
        | robots/jonction-pn             | La jonction PN : la diode                       |
        | robots/transistor              | Le transistor, un robinet à électrons           |
        | robots/atelier-puce            | Construis tes composants                        |
        | robots/fabriquer-puce          | Comment on fabrique une puce                    |
        | robots/electroaimant           | L'aimant qu'on allume                           |
        | robots/moteur                  | Comment tourne un moteur                        |
        | robots/vitesse-sens            | Plus vite, moins vite, à l'envers               |
        | robots/actionneurs             | Les muscles des robots                          |
        | robots/engrenages              | Engrenages : vite ou fort ?                     |
        | robots/piezo-cristal           | Le cristal qu'on écrase                         |
        | robots/piezo-inverse           | Le cristal qui bouge quand on l'allume          |
        | robots/piezo-moteurs           | Les moteurs à cristaux                          |
        | robots/capteurs                | Les sens des robots                             |
        | robots/suiveur-ligne           | Voir une ligne noire                            |
        | robots/ultrason                | Voir avec des échos                             |
        | robots/capteurs-tablette       | Les capteurs cachés de ta tablette              |
        | robots/programmer-blocs        | Programmer avec des blocs                       |
        | robots/sentir-decider-agir     | Sentir, décider, agir                           |
        | robots/vehicules               | Les petits véhicules qui ont peur ou qui aiment |
        | robots/roues-pattes            | Roues, chenilles ou pattes ?                    |
        | robots/bras-robot              | Le bras qui attrape                             |
        | robots/atelier-robot           | L'atelier du robot                              |
        | robots/porte-transistor        | Une porte NON avec un transistor                |
        | robots/portes-logiques         | Les portes logiques                             |
        | robots/non-et                  | NON-ET, la porte qui sait tout faire            |
        | robots/aiguillages             | Aiguilleurs et bus                              |
        | robots/horloge                 | L'horloge et le chronogramme                    |
        | robots/memoire                 | La mémoire : des portes qui se tiennent la main |
        | robots/registres               | Registres et compteur                           |
        | robots/binaire                 | Compter en binaire                              |
        | robots/additionneur            | L'additionneur                                  |
        | robots/soustraction            | Soustraire et comparer                          |
        | robots/operations              | ET, OU et décalage                              |
        | robots/ual                     | L'UAL et l'accumulateur                         |
        | robots/bus                     | Le bus : chacun son tour                        |
        | robots/memoire-vive            | La mémoire vive                                 |
        | robots/suivre-programme        | Suivre un programme                             |
        | robots/unite-controle          | Le chef d'orchestre                             |
        | robots/processeur              | Le processeur                                   |
        | robots/programmer-octets       | Programmer en octets                            |
        | robots/programmer-processeur   | Programmer mon processeur                       |
        | robots/du-bloc-au-binaire      | Du bloc au binaire                              |
        | robots/souris-processeur       | Le processeur labyrinthe                        |
        | robots/souris-programmer       | Ma souris a un processeur                       |
        | robots/processeur-v2           | Le processeur labyrinthe v2                     |
        | robots/processeur-generateur   | Mon processeur fabrique des labyrinthes         |
        | robots/labo-logique            | Le labo de logique                              |
        | robots/securite                | Avant de bricoler : la sécurité                 |
        | robots/fabriquer-led           | Allumer une LED                                 |
        | robots/fabriquer-electroaimant | Fabriquer un électroaimant                      |
        | robots/moteur-simple           | Le moteur le plus simple du monde               |
        | robots/aller-plus-loin         | Pour aller plus loin                            |
        | energie/c-est-quoi             | C'est quoi, l'énergie ?                         |
        | energie/transformations        | Rien ne se perd, tout se transforme             |
        | energie/joule                  | Le joule                                        |
        | energie/puissance              | Énergie et puissance                            |
        | energie/rendement              | Où va l'énergie perdue ?                        |
        | energie/sources                | D'où vient notre énergie ?                      |
        | energie/machine                | La machine à énergie                            |
        | energie/entropie               | Du chaud vers le froid : l'entropie             |
        | energie/qualite                | L'énergie de bonne qualité                      |
        | energie/moteur-thermique       | Le moteur à chaleur de Carnot                   |
        | energie/vie-entropie           | La vie et la flèche du temps                    |
        | energie/zero-absolu            | Le zéro absolu                                  |
        | creer/histoire-heros           | Le héros et ce qu'il veut                       |
        | creer/histoire-obstacle        | Le problème et le méchant                       |
        | creer/histoire-chemin          | Le chemin d'une histoire                        |
        | creer/histoire-ameliorer       | Rendre une histoire meilleure                   |
        | creer/histoire-libre           | Toutes les histoires sont permises              |
        | creer/perso-silhouette         | Du croquis à la fiche                           |
        | creer/perso-arc                | Ce qu'il veut, ce qui l'en empêche, son défaut  |
        | creer/perso-montrer            | Le montrer plutôt que le dire                   |
        | creer/perso-duo                | Les amis, le duo et le rival                    |
        | creer/perso-fabrique           | Fabrique ton personnage                         |
        | creer/mythes-familles          | Conte, fable, mythe, légende, épopée            |
        | creer/voyage-heros             | Le voyage du héros                              |
        | creer/contes-propp             | Les cartes des contes                           |
        | creer/genres                   | Les genres et les grandes intrigues             |
        | creer/mythes-pourquoi          | Pourquoi les mythes ?                           |
        | creer/methode-jardinier        | Jardinier ou architecte ?                       |
        | creer/methode-fin              | Partir de la fin                                |
        | creer/methode-debut            | Partir du début et déambuler                    |
        | creer/methode-flocon           | La méthode du flocon                            |
        | creer/methode-contraintes      | Écrire avec des contraintes et à plusieurs      |
        | creer/methode-melanger         | Mélanger les méthodes : mon carnet d'écrivain   |
        | creer/bd-lire                  | Comment marche une BD                           |
        | creer/raconter-images          | Raconter en images                              |
        | creer/atelier-bd               | L'atelier de bande dessinée                     |
        | creer/droit-auteur             | C'est moi qui l'ai créé !                       |
        | creer/permis-interdit          | Ce qu'on peut faire, ce qu'on ne peut pas       |
        | creer/licences                 | Les licences : donner la permission             |
        | creer/ma-licence               | Choisis la licence de ton œuvre                 |

  @a-faire
  Règle: Dans chaque livre, « Faire » ne défile pas

    Plan du scénario: <titre> : « Faire » ne défile pas
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors « Faire » ne défile à aucune page, à aucun des quatre écrans (sauf bandeau « tablette » en attendant la variante)

      Exemples:
        | chemin                         | titre                                           |
        | labyrinthes/secret             | Le secret des labyrinthes parfaits              |
        | labyrinthes/arbre-binaire      | L'arbre binaire                                 |
        | labyrinthes/sidewinder         | Le serpentin                                    |
        | labyrinthes/aldous-broder      | La promenade au hasard                          |
        | labyrinthes/backtracker        | Le fil d'Ariane                                 |
        | labyrinthes/chasse-et-tue      | Chasse et tue                                   |
        | labyrinthes/prim               | La tache qui pousse                             |
        | labyrinthes/kruskal            | Les familles qui fusionnent                     |
        | labyrinthes/wilson             | Le promeneur qui efface ses boucles             |
        | labyrinthes/eller              | Ligne par ligne                                 |
        | labyrinthes/division           | La division                                     |
        | labyrinthes/automate           | Le labyrinthe qui pousse tout seul              |
        | labyrinthes/hilbert            | La courbe de Hilbert                            |
        | labyrinthes/fractal            | Le labyrinthe fractal                           |
        | labyrinthes/tresse             | Le labyrinthe tressé                            |
        | labyrinthes/unicursal          | Le labyrinthe à un seul chemin                  |
        | labyrinthes/un-seul-chemin     | Un seul chemin                                  |
        | labyrinthes/main-sur-le-mur    | La main sur le mur                              |
        | labyrinthes/tremaux            | La craie de Trémaux                             |
        | labyrinthes/culs-de-sac        | Boucher les culs-de-sac                         |
        | labyrinthes/profondeur-largeur | Le fil et l'onde                                |
        | labyrinthes/a-etoile           | A*, l'onde avec une boussole                    |
        | labyrinthes/course             | La course des chercheurs                        |
        | labyrinthes/atelier-libre      | Atelier libre                                   |
        | labyrinthes/atelier-blocs      | Atelier à blocs                                 |
        | probabilites/fractions         | Fractions et pourcentages                       |
        | probabilites/somme-deux-des    | La somme de deux dés                            |
        | probabilites/au-moins          | Faire au moins…                                 |
        | probabilites/meilleur-de-deux  | Le meilleur de deux dés                         |
        | probabilites/attendre-le-6     | Combien de lancers pour un 6 ?                  |
        | probabilites/classiques        | Le livre des classiques                         |
        | probabilites/non-transitifs    | Les dés qui tournent en rond                    |
        | probabilites/forme-des         | La forme des dés                                |
        | probabilites/atelier-blocs     | Atelier à blocs des dés                         |
        | cartes/compter                 | Compter les chances                             |
        | cartes/et-ou-sauf              | Et, ou, sauf                                    |
        | cartes/je-sais-deja            | Je sais déjà quelque chose                      |
        | cartes/deux-cartes             | Deux cartes de suite                            |
        | cartes/combien-de-facons       | Combien de façons ?                             |
        | cartes/jeu-juste               | Est-ce un jeu juste ?                           |
        | cartes/pieges                  | Les pièges du hasard                            |
        | atomes/atome                   | C'est quoi, un atome ?                          |
        | atomes/tableau                 | Le tableau des 118 éléments                     |
        | atomes/duel                    | Le duel des éléments                            |
        | atomes/qui-suis-je             | Qui suis-je ?                                   |
        | atomes/materiaux-anciens       | Les matériaux des Anciens                       |
        | atomes/lumiere-couleurs        | La lumière et les couleurs                      |
        | villes/relier                  | Relier toutes les villes                        |
        | villes/moins-de-fil            | Le moins de fil possible                        |
        | villes/panne                   | Le réseau qui résiste à une panne               |
        | villes/chemin-court            | Le chemin le plus court                         |
        | villes/grand-tour              | Le grand tour                                   |
        | villes/carrefour               | Le carrefour qui raccourcit                     |
        | villes/sans-lever              | Tracer sans lever le crayon                     |
        | villes/atelier                 | Atelier des villes                              |
        | vivant/arbre-du-vivant         | L'arbre du vivant                               |
        | vivant/fiches-especes          | Les fiches des espèces                          |
        | vivant/duel-especes            | Le duel des espèces                             |
        | vivant/qui-suis-je-vivant      | Qui suis-je ? (vivant)                          |
        | vivant/zoom-tailles            | De la spore au calmar géant                     |
        | vivant/descente                | La grande descente                              |
        | vivant/couleurs-abysses        | Rouge dans le noir                              |
        | vivant/bioluminescence         | Les lumières des abysses                        |
        | vivant/neige-marine            | La neige marine                                 |
        | vivant/sources-chaudes         | La vie sans soleil                              |
        | vivant/chute-de-baleine        | Quand une baleine tombe                         |
        | vivant/fabrique-abysses        | Fabrique ton animal des abysses                 |
        | vivant/cle-determination       | Qui es-tu, petite bête ?                        |
        | vivant/scarabee-loupe          | Le scarabée à la loupe                          |
        | vivant/metamorphose            | La métamorphose                                 |
        | vivant/records-insectes        | Les records des insectes                        |
        | vivant/compter-insectes        | Compter ce qu'on ne peut pas compter            |
        | vivant/pas-de-geant            | Pourquoi pas de scarabée géant ?                |
        | vivant/couleurs-insectes       | Des couleurs sans peinture                      |
        | vivant/bousier-etoiles         | Le bousier et la Voie lactée                    |
        | vivant/bombardier              | Le scarabée bombardier                          |
        | vivant/securite-champignons    | On ne goûte jamais                              |
        | vivant/mycelium                | Le réseau sous la forêt                         |
        | vivant/sporee                  | Des milliards de spores                         |
        | vivant/ni-plante-ni-animal     | Ni plante ni animal                             |
        | vivant/decomposeurs            | Les recycleurs de la forêt                      |
        | vivant/ronds-sorcieres         | Les ronds de sorcières                          |
        | vivant/champignons-zombies     | Les champignons zombies                         |
        | science/boite-noire            | La machine mystère                              |
        | science/atelier-machines       | L'atelier des machines mystères                 |
        | science/bonne-experience       | Une expérience honnête                          |
        | science/cause-ou-hasard        | Ensemble ne veut pas dire « à cause de »        |
        | science/carnet                 | Mon carnet d'expériences                        |
        | science/mesurer                | Mesurer, c'est se tromper un peu                |
        | science/unites-si              | Le Système international : les unités du monde  |
        | science/modeles                | Tous les modèles sont faux…                     |
        | science/vrai-ou-utile          | Vrai ou utile ?                                 |
        | science/intuitions             | Quand l'intuition se trompe                     |
        | science/remise-en-question     | Les savants qui avaient tort                    |
        | science/etre-sur               | Comment être sûr ?                              |
        | robots/electricite             | C'est quoi, l'électricité ?                     |
        | robots/circuit                 | Le circuit qui fait le tour                     |
        | robots/tension-courant         | Pousser et couler : tension et courant          |
        | robots/composants              | La boîte des composants                         |
        | robots/lire-schema             | Lire un schéma                                  |
        | robots/labo-circuits           | Le labo des circuits                            |
        | robots/semi-conducteurs        | Conducteurs, isolants… et entre les deux        |
        | robots/dopage                  | Le dopage : N et P                              |
        | robots/jonction-pn             | La jonction PN : la diode                       |
        | robots/transistor              | Le transistor, un robinet à électrons           |
        | robots/atelier-puce            | Construis tes composants                        |
        | robots/fabriquer-puce          | Comment on fabrique une puce                    |
        | robots/electroaimant           | L'aimant qu'on allume                           |
        | robots/moteur                  | Comment tourne un moteur                        |
        | robots/vitesse-sens            | Plus vite, moins vite, à l'envers               |
        | robots/actionneurs             | Les muscles des robots                          |
        | robots/engrenages              | Engrenages : vite ou fort ?                     |
        | robots/piezo-cristal           | Le cristal qu'on écrase                         |
        | robots/piezo-inverse           | Le cristal qui bouge quand on l'allume          |
        | robots/piezo-moteurs           | Les moteurs à cristaux                          |
        | robots/capteurs                | Les sens des robots                             |
        | robots/suiveur-ligne           | Voir une ligne noire                            |
        | robots/ultrason                | Voir avec des échos                             |
        | robots/capteurs-tablette       | Les capteurs cachés de ta tablette              |
        | robots/programmer-blocs        | Programmer avec des blocs                       |
        | robots/sentir-decider-agir     | Sentir, décider, agir                           |
        | robots/vehicules               | Les petits véhicules qui ont peur ou qui aiment |
        | robots/roues-pattes            | Roues, chenilles ou pattes ?                    |
        | robots/bras-robot              | Le bras qui attrape                             |
        | robots/atelier-robot           | L'atelier du robot                              |
        | robots/porte-transistor        | Une porte NON avec un transistor                |
        | robots/portes-logiques         | Les portes logiques                             |
        | robots/non-et                  | NON-ET, la porte qui sait tout faire            |
        | robots/aiguillages             | Aiguilleurs et bus                              |
        | robots/horloge                 | L'horloge et le chronogramme                    |
        | robots/memoire                 | La mémoire : des portes qui se tiennent la main |
        | robots/registres               | Registres et compteur                           |
        | robots/binaire                 | Compter en binaire                              |
        | robots/additionneur            | L'additionneur                                  |
        | robots/soustraction            | Soustraire et comparer                          |
        | robots/operations              | ET, OU et décalage                              |
        | robots/ual                     | L'UAL et l'accumulateur                         |
        | robots/bus                     | Le bus : chacun son tour                        |
        | robots/memoire-vive            | La mémoire vive                                 |
        | robots/suivre-programme        | Suivre un programme                             |
        | robots/unite-controle          | Le chef d'orchestre                             |
        | robots/processeur              | Le processeur                                   |
        | robots/programmer-octets       | Programmer en octets                            |
        | robots/programmer-processeur   | Programmer mon processeur                       |
        | robots/du-bloc-au-binaire      | Du bloc au binaire                              |
        | robots/souris-processeur       | Le processeur labyrinthe                        |
        | robots/souris-programmer       | Ma souris a un processeur                       |
        | robots/processeur-v2           | Le processeur labyrinthe v2                     |
        | robots/processeur-generateur   | Mon processeur fabrique des labyrinthes         |
        | robots/labo-logique            | Le labo de logique                              |
        | robots/securite                | Avant de bricoler : la sécurité                 |
        | robots/fabriquer-led           | Allumer une LED                                 |
        | robots/fabriquer-electroaimant | Fabriquer un électroaimant                      |
        | robots/moteur-simple           | Le moteur le plus simple du monde               |
        | robots/aller-plus-loin         | Pour aller plus loin                            |
        | energie/c-est-quoi             | C'est quoi, l'énergie ?                         |
        | energie/transformations        | Rien ne se perd, tout se transforme             |
        | energie/joule                  | Le joule                                        |
        | energie/puissance              | Énergie et puissance                            |
        | energie/rendement              | Où va l'énergie perdue ?                        |
        | energie/sources                | D'où vient notre énergie ?                      |
        | energie/machine                | La machine à énergie                            |
        | energie/entropie               | Du chaud vers le froid : l'entropie             |
        | energie/qualite                | L'énergie de bonne qualité                      |
        | energie/moteur-thermique       | Le moteur à chaleur de Carnot                   |
        | energie/vie-entropie           | La vie et la flèche du temps                    |
        | energie/zero-absolu            | Le zéro absolu                                  |
        | creer/histoire-heros           | Le héros et ce qu'il veut                       |
        | creer/histoire-obstacle        | Le problème et le méchant                       |
        | creer/histoire-chemin          | Le chemin d'une histoire                        |
        | creer/histoire-ameliorer       | Rendre une histoire meilleure                   |
        | creer/histoire-libre           | Toutes les histoires sont permises              |
        | creer/perso-silhouette         | Du croquis à la fiche                           |
        | creer/perso-arc                | Ce qu'il veut, ce qui l'en empêche, son défaut  |
        | creer/perso-montrer            | Le montrer plutôt que le dire                   |
        | creer/perso-duo                | Les amis, le duo et le rival                    |
        | creer/perso-fabrique           | Fabrique ton personnage                         |
        | creer/mythes-familles          | Conte, fable, mythe, légende, épopée            |
        | creer/voyage-heros             | Le voyage du héros                              |
        | creer/contes-propp             | Les cartes des contes                           |
        | creer/genres                   | Les genres et les grandes intrigues             |
        | creer/mythes-pourquoi          | Pourquoi les mythes ?                           |
        | creer/methode-jardinier        | Jardinier ou architecte ?                       |
        | creer/methode-fin              | Partir de la fin                                |
        | creer/methode-debut            | Partir du début et déambuler                    |
        | creer/methode-flocon           | La méthode du flocon                            |
        | creer/methode-contraintes      | Écrire avec des contraintes et à plusieurs      |
        | creer/methode-melanger         | Mélanger les méthodes : mon carnet d'écrivain   |
        | creer/bd-lire                  | Comment marche une BD                           |
        | creer/raconter-images          | Raconter en images                              |
        | creer/atelier-bd               | L'atelier de bande dessinée                     |
        | creer/droit-auteur             | C'est moi qui l'ai créé !                       |
        | creer/permis-interdit          | Ce qu'on peut faire, ce qu'on ne peut pas       |
        | creer/licences                 | Les licences : donner la permission             |
        | creer/ma-licence               | Choisis la licence de ton œuvre                 |

  @a-faire
  Règle: Dans chaque livre, les « Montre-moi » et les verrous se voient sans défiler

    Plan du scénario: <titre> : les « Montre-moi » et les verrous se voient sans défiler
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors chaque « Montre-moi » et chaque « 🔒 Je verrouille » se voit sans défiler, sur sa sous-page

      Exemples:
        | chemin                         | titre                                           |
        | labyrinthes/secret             | Le secret des labyrinthes parfaits              |
        | labyrinthes/arbre-binaire      | L'arbre binaire                                 |
        | labyrinthes/sidewinder         | Le serpentin                                    |
        | labyrinthes/aldous-broder      | La promenade au hasard                          |
        | labyrinthes/backtracker        | Le fil d'Ariane                                 |
        | labyrinthes/chasse-et-tue      | Chasse et tue                                   |
        | labyrinthes/prim               | La tache qui pousse                             |
        | labyrinthes/kruskal            | Les familles qui fusionnent                     |
        | labyrinthes/wilson             | Le promeneur qui efface ses boucles             |
        | labyrinthes/eller              | Ligne par ligne                                 |
        | labyrinthes/division           | La division                                     |
        | labyrinthes/automate           | Le labyrinthe qui pousse tout seul              |
        | labyrinthes/hilbert            | La courbe de Hilbert                            |
        | labyrinthes/fractal            | Le labyrinthe fractal                           |
        | labyrinthes/tresse             | Le labyrinthe tressé                            |
        | labyrinthes/unicursal          | Le labyrinthe à un seul chemin                  |
        | labyrinthes/un-seul-chemin     | Un seul chemin                                  |
        | labyrinthes/main-sur-le-mur    | La main sur le mur                              |
        | labyrinthes/tremaux            | La craie de Trémaux                             |
        | labyrinthes/culs-de-sac        | Boucher les culs-de-sac                         |
        | labyrinthes/profondeur-largeur | Le fil et l'onde                                |
        | labyrinthes/a-etoile           | A*, l'onde avec une boussole                    |
        | labyrinthes/course             | La course des chercheurs                        |
        | labyrinthes/atelier-libre      | Atelier libre                                   |
        | labyrinthes/atelier-blocs      | Atelier à blocs                                 |
        | probabilites/fractions         | Fractions et pourcentages                       |
        | probabilites/somme-deux-des    | La somme de deux dés                            |
        | probabilites/au-moins          | Faire au moins…                                 |
        | probabilites/meilleur-de-deux  | Le meilleur de deux dés                         |
        | probabilites/attendre-le-6     | Combien de lancers pour un 6 ?                  |
        | probabilites/classiques        | Le livre des classiques                         |
        | probabilites/non-transitifs    | Les dés qui tournent en rond                    |
        | probabilites/forme-des         | La forme des dés                                |
        | probabilites/atelier-blocs     | Atelier à blocs des dés                         |
        | cartes/compter                 | Compter les chances                             |
        | cartes/et-ou-sauf              | Et, ou, sauf                                    |
        | cartes/je-sais-deja            | Je sais déjà quelque chose                      |
        | cartes/deux-cartes             | Deux cartes de suite                            |
        | cartes/combien-de-facons       | Combien de façons ?                             |
        | cartes/jeu-juste               | Est-ce un jeu juste ?                           |
        | cartes/pieges                  | Les pièges du hasard                            |
        | atomes/atome                   | C'est quoi, un atome ?                          |
        | atomes/tableau                 | Le tableau des 118 éléments                     |
        | atomes/duel                    | Le duel des éléments                            |
        | atomes/qui-suis-je             | Qui suis-je ?                                   |
        | atomes/materiaux-anciens       | Les matériaux des Anciens                       |
        | atomes/lumiere-couleurs        | La lumière et les couleurs                      |
        | villes/relier                  | Relier toutes les villes                        |
        | villes/moins-de-fil            | Le moins de fil possible                        |
        | villes/panne                   | Le réseau qui résiste à une panne               |
        | villes/chemin-court            | Le chemin le plus court                         |
        | villes/grand-tour              | Le grand tour                                   |
        | villes/carrefour               | Le carrefour qui raccourcit                     |
        | villes/sans-lever              | Tracer sans lever le crayon                     |
        | villes/atelier                 | Atelier des villes                              |
        | vivant/arbre-du-vivant         | L'arbre du vivant                               |
        | vivant/fiches-especes          | Les fiches des espèces                          |
        | vivant/duel-especes            | Le duel des espèces                             |
        | vivant/qui-suis-je-vivant      | Qui suis-je ? (vivant)                          |
        | vivant/zoom-tailles            | De la spore au calmar géant                     |
        | vivant/descente                | La grande descente                              |
        | vivant/couleurs-abysses        | Rouge dans le noir                              |
        | vivant/bioluminescence         | Les lumières des abysses                        |
        | vivant/neige-marine            | La neige marine                                 |
        | vivant/sources-chaudes         | La vie sans soleil                              |
        | vivant/chute-de-baleine        | Quand une baleine tombe                         |
        | vivant/fabrique-abysses        | Fabrique ton animal des abysses                 |
        | vivant/cle-determination       | Qui es-tu, petite bête ?                        |
        | vivant/scarabee-loupe          | Le scarabée à la loupe                          |
        | vivant/metamorphose            | La métamorphose                                 |
        | vivant/records-insectes        | Les records des insectes                        |
        | vivant/compter-insectes        | Compter ce qu'on ne peut pas compter            |
        | vivant/pas-de-geant            | Pourquoi pas de scarabée géant ?                |
        | vivant/couleurs-insectes       | Des couleurs sans peinture                      |
        | vivant/bousier-etoiles         | Le bousier et la Voie lactée                    |
        | vivant/bombardier              | Le scarabée bombardier                          |
        | vivant/securite-champignons    | On ne goûte jamais                              |
        | vivant/mycelium                | Le réseau sous la forêt                         |
        | vivant/sporee                  | Des milliards de spores                         |
        | vivant/ni-plante-ni-animal     | Ni plante ni animal                             |
        | vivant/decomposeurs            | Les recycleurs de la forêt                      |
        | vivant/ronds-sorcieres         | Les ronds de sorcières                          |
        | vivant/champignons-zombies     | Les champignons zombies                         |
        | science/boite-noire            | La machine mystère                              |
        | science/atelier-machines       | L'atelier des machines mystères                 |
        | science/bonne-experience       | Une expérience honnête                          |
        | science/cause-ou-hasard        | Ensemble ne veut pas dire « à cause de »        |
        | science/carnet                 | Mon carnet d'expériences                        |
        | science/mesurer                | Mesurer, c'est se tromper un peu                |
        | science/unites-si              | Le Système international : les unités du monde  |
        | science/modeles                | Tous les modèles sont faux…                     |
        | science/vrai-ou-utile          | Vrai ou utile ?                                 |
        | science/intuitions             | Quand l'intuition se trompe                     |
        | science/remise-en-question     | Les savants qui avaient tort                    |
        | science/etre-sur               | Comment être sûr ?                              |
        | robots/electricite             | C'est quoi, l'électricité ?                     |
        | robots/circuit                 | Le circuit qui fait le tour                     |
        | robots/tension-courant         | Pousser et couler : tension et courant          |
        | robots/composants              | La boîte des composants                         |
        | robots/lire-schema             | Lire un schéma                                  |
        | robots/labo-circuits           | Le labo des circuits                            |
        | robots/semi-conducteurs        | Conducteurs, isolants… et entre les deux        |
        | robots/dopage                  | Le dopage : N et P                              |
        | robots/jonction-pn             | La jonction PN : la diode                       |
        | robots/transistor              | Le transistor, un robinet à électrons           |
        | robots/atelier-puce            | Construis tes composants                        |
        | robots/fabriquer-puce          | Comment on fabrique une puce                    |
        | robots/electroaimant           | L'aimant qu'on allume                           |
        | robots/moteur                  | Comment tourne un moteur                        |
        | robots/vitesse-sens            | Plus vite, moins vite, à l'envers               |
        | robots/actionneurs             | Les muscles des robots                          |
        | robots/engrenages              | Engrenages : vite ou fort ?                     |
        | robots/piezo-cristal           | Le cristal qu'on écrase                         |
        | robots/piezo-inverse           | Le cristal qui bouge quand on l'allume          |
        | robots/piezo-moteurs           | Les moteurs à cristaux                          |
        | robots/capteurs                | Les sens des robots                             |
        | robots/suiveur-ligne           | Voir une ligne noire                            |
        | robots/ultrason                | Voir avec des échos                             |
        | robots/capteurs-tablette       | Les capteurs cachés de ta tablette              |
        | robots/programmer-blocs        | Programmer avec des blocs                       |
        | robots/sentir-decider-agir     | Sentir, décider, agir                           |
        | robots/vehicules               | Les petits véhicules qui ont peur ou qui aiment |
        | robots/roues-pattes            | Roues, chenilles ou pattes ?                    |
        | robots/bras-robot              | Le bras qui attrape                             |
        | robots/atelier-robot           | L'atelier du robot                              |
        | robots/porte-transistor        | Une porte NON avec un transistor                |
        | robots/portes-logiques         | Les portes logiques                             |
        | robots/non-et                  | NON-ET, la porte qui sait tout faire            |
        | robots/aiguillages             | Aiguilleurs et bus                              |
        | robots/horloge                 | L'horloge et le chronogramme                    |
        | robots/memoire                 | La mémoire : des portes qui se tiennent la main |
        | robots/registres               | Registres et compteur                           |
        | robots/binaire                 | Compter en binaire                              |
        | robots/additionneur            | L'additionneur                                  |
        | robots/soustraction            | Soustraire et comparer                          |
        | robots/operations              | ET, OU et décalage                              |
        | robots/ual                     | L'UAL et l'accumulateur                         |
        | robots/bus                     | Le bus : chacun son tour                        |
        | robots/memoire-vive            | La mémoire vive                                 |
        | robots/suivre-programme        | Suivre un programme                             |
        | robots/unite-controle          | Le chef d'orchestre                             |
        | robots/processeur              | Le processeur                                   |
        | robots/programmer-octets       | Programmer en octets                            |
        | robots/programmer-processeur   | Programmer mon processeur                       |
        | robots/du-bloc-au-binaire      | Du bloc au binaire                              |
        | robots/souris-processeur       | Le processeur labyrinthe                        |
        | robots/souris-programmer       | Ma souris a un processeur                       |
        | robots/processeur-v2           | Le processeur labyrinthe v2                     |
        | robots/processeur-generateur   | Mon processeur fabrique des labyrinthes         |
        | robots/labo-logique            | Le labo de logique                              |
        | robots/securite                | Avant de bricoler : la sécurité                 |
        | robots/fabriquer-led           | Allumer une LED                                 |
        | robots/fabriquer-electroaimant | Fabriquer un électroaimant                      |
        | robots/moteur-simple           | Le moteur le plus simple du monde               |
        | robots/aller-plus-loin         | Pour aller plus loin                            |
        | energie/c-est-quoi             | C'est quoi, l'énergie ?                         |
        | energie/transformations        | Rien ne se perd, tout se transforme             |
        | energie/joule                  | Le joule                                        |
        | energie/puissance              | Énergie et puissance                            |
        | energie/rendement              | Où va l'énergie perdue ?                        |
        | energie/sources                | D'où vient notre énergie ?                      |
        | energie/machine                | La machine à énergie                            |
        | energie/entropie               | Du chaud vers le froid : l'entropie             |
        | energie/qualite                | L'énergie de bonne qualité                      |
        | energie/moteur-thermique       | Le moteur à chaleur de Carnot                   |
        | energie/vie-entropie           | La vie et la flèche du temps                    |
        | energie/zero-absolu            | Le zéro absolu                                  |
        | creer/histoire-heros           | Le héros et ce qu'il veut                       |
        | creer/histoire-obstacle        | Le problème et le méchant                       |
        | creer/histoire-chemin          | Le chemin d'une histoire                        |
        | creer/histoire-ameliorer       | Rendre une histoire meilleure                   |
        | creer/histoire-libre           | Toutes les histoires sont permises              |
        | creer/perso-silhouette         | Du croquis à la fiche                           |
        | creer/perso-arc                | Ce qu'il veut, ce qui l'en empêche, son défaut  |
        | creer/perso-montrer            | Le montrer plutôt que le dire                   |
        | creer/perso-duo                | Les amis, le duo et le rival                    |
        | creer/perso-fabrique           | Fabrique ton personnage                         |
        | creer/mythes-familles          | Conte, fable, mythe, légende, épopée            |
        | creer/voyage-heros             | Le voyage du héros                              |
        | creer/contes-propp             | Les cartes des contes                           |
        | creer/genres                   | Les genres et les grandes intrigues             |
        | creer/mythes-pourquoi          | Pourquoi les mythes ?                           |
        | creer/methode-jardinier        | Jardinier ou architecte ?                       |
        | creer/methode-fin              | Partir de la fin                                |
        | creer/methode-debut            | Partir du début et déambuler                    |
        | creer/methode-flocon           | La méthode du flocon                            |
        | creer/methode-contraintes      | Écrire avec des contraintes et à plusieurs      |
        | creer/methode-melanger         | Mélanger les méthodes : mon carnet d'écrivain   |
        | creer/bd-lire                  | Comment marche une BD                           |
        | creer/raconter-images          | Raconter en images                              |
        | creer/atelier-bd               | L'atelier de bande dessinée                     |
        | creer/droit-auteur             | C'est moi qui l'ai créé !                       |
        | creer/permis-interdit          | Ce qu'on peut faire, ce qu'on ne peut pas       |
        | creer/licences                 | Les licences : donner la permission             |
        | creer/ma-licence               | Choisis la licence de ton œuvre                 |

  @a-faire
  Règle: Dans chaque livre, toutes les cibles font au moins 44 px

    Plan du scénario: <titre> : toutes les cibles font au moins 44 px
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors toutes les cibles font au moins 44 px, à toutes les pages

      Exemples:
        | chemin                         | titre                                           |
        | labyrinthes/secret             | Le secret des labyrinthes parfaits              |
        | labyrinthes/arbre-binaire      | L'arbre binaire                                 |
        | labyrinthes/sidewinder         | Le serpentin                                    |
        | labyrinthes/aldous-broder      | La promenade au hasard                          |
        | labyrinthes/backtracker        | Le fil d'Ariane                                 |
        | labyrinthes/chasse-et-tue      | Chasse et tue                                   |
        | labyrinthes/prim               | La tache qui pousse                             |
        | labyrinthes/kruskal            | Les familles qui fusionnent                     |
        | labyrinthes/wilson             | Le promeneur qui efface ses boucles             |
        | labyrinthes/eller              | Ligne par ligne                                 |
        | labyrinthes/division           | La division                                     |
        | labyrinthes/automate           | Le labyrinthe qui pousse tout seul              |
        | labyrinthes/hilbert            | La courbe de Hilbert                            |
        | labyrinthes/fractal            | Le labyrinthe fractal                           |
        | labyrinthes/tresse             | Le labyrinthe tressé                            |
        | labyrinthes/unicursal          | Le labyrinthe à un seul chemin                  |
        | labyrinthes/un-seul-chemin     | Un seul chemin                                  |
        | labyrinthes/main-sur-le-mur    | La main sur le mur                              |
        | labyrinthes/tremaux            | La craie de Trémaux                             |
        | labyrinthes/culs-de-sac        | Boucher les culs-de-sac                         |
        | labyrinthes/profondeur-largeur | Le fil et l'onde                                |
        | labyrinthes/a-etoile           | A*, l'onde avec une boussole                    |
        | labyrinthes/course             | La course des chercheurs                        |
        | labyrinthes/atelier-libre      | Atelier libre                                   |
        | labyrinthes/atelier-blocs      | Atelier à blocs                                 |
        | probabilites/fractions         | Fractions et pourcentages                       |
        | probabilites/somme-deux-des    | La somme de deux dés                            |
        | probabilites/au-moins          | Faire au moins…                                 |
        | probabilites/meilleur-de-deux  | Le meilleur de deux dés                         |
        | probabilites/attendre-le-6     | Combien de lancers pour un 6 ?                  |
        | probabilites/classiques        | Le livre des classiques                         |
        | probabilites/non-transitifs    | Les dés qui tournent en rond                    |
        | probabilites/forme-des         | La forme des dés                                |
        | probabilites/atelier-blocs     | Atelier à blocs des dés                         |
        | cartes/compter                 | Compter les chances                             |
        | cartes/et-ou-sauf              | Et, ou, sauf                                    |
        | cartes/je-sais-deja            | Je sais déjà quelque chose                      |
        | cartes/deux-cartes             | Deux cartes de suite                            |
        | cartes/combien-de-facons       | Combien de façons ?                             |
        | cartes/jeu-juste               | Est-ce un jeu juste ?                           |
        | cartes/pieges                  | Les pièges du hasard                            |
        | atomes/atome                   | C'est quoi, un atome ?                          |
        | atomes/tableau                 | Le tableau des 118 éléments                     |
        | atomes/duel                    | Le duel des éléments                            |
        | atomes/qui-suis-je             | Qui suis-je ?                                   |
        | atomes/materiaux-anciens       | Les matériaux des Anciens                       |
        | atomes/lumiere-couleurs        | La lumière et les couleurs                      |
        | villes/relier                  | Relier toutes les villes                        |
        | villes/moins-de-fil            | Le moins de fil possible                        |
        | villes/panne                   | Le réseau qui résiste à une panne               |
        | villes/chemin-court            | Le chemin le plus court                         |
        | villes/grand-tour              | Le grand tour                                   |
        | villes/carrefour               | Le carrefour qui raccourcit                     |
        | villes/sans-lever              | Tracer sans lever le crayon                     |
        | villes/atelier                 | Atelier des villes                              |
        | vivant/arbre-du-vivant         | L'arbre du vivant                               |
        | vivant/fiches-especes          | Les fiches des espèces                          |
        | vivant/duel-especes            | Le duel des espèces                             |
        | vivant/qui-suis-je-vivant      | Qui suis-je ? (vivant)                          |
        | vivant/zoom-tailles            | De la spore au calmar géant                     |
        | vivant/descente                | La grande descente                              |
        | vivant/couleurs-abysses        | Rouge dans le noir                              |
        | vivant/bioluminescence         | Les lumières des abysses                        |
        | vivant/neige-marine            | La neige marine                                 |
        | vivant/sources-chaudes         | La vie sans soleil                              |
        | vivant/chute-de-baleine        | Quand une baleine tombe                         |
        | vivant/fabrique-abysses        | Fabrique ton animal des abysses                 |
        | vivant/cle-determination       | Qui es-tu, petite bête ?                        |
        | vivant/scarabee-loupe          | Le scarabée à la loupe                          |
        | vivant/metamorphose            | La métamorphose                                 |
        | vivant/records-insectes        | Les records des insectes                        |
        | vivant/compter-insectes        | Compter ce qu'on ne peut pas compter            |
        | vivant/pas-de-geant            | Pourquoi pas de scarabée géant ?                |
        | vivant/couleurs-insectes       | Des couleurs sans peinture                      |
        | vivant/bousier-etoiles         | Le bousier et la Voie lactée                    |
        | vivant/bombardier              | Le scarabée bombardier                          |
        | vivant/securite-champignons    | On ne goûte jamais                              |
        | vivant/mycelium                | Le réseau sous la forêt                         |
        | vivant/sporee                  | Des milliards de spores                         |
        | vivant/ni-plante-ni-animal     | Ni plante ni animal                             |
        | vivant/decomposeurs            | Les recycleurs de la forêt                      |
        | vivant/ronds-sorcieres         | Les ronds de sorcières                          |
        | vivant/champignons-zombies     | Les champignons zombies                         |
        | science/boite-noire            | La machine mystère                              |
        | science/atelier-machines       | L'atelier des machines mystères                 |
        | science/bonne-experience       | Une expérience honnête                          |
        | science/cause-ou-hasard        | Ensemble ne veut pas dire « à cause de »        |
        | science/carnet                 | Mon carnet d'expériences                        |
        | science/mesurer                | Mesurer, c'est se tromper un peu                |
        | science/unites-si              | Le Système international : les unités du monde  |
        | science/modeles                | Tous les modèles sont faux…                     |
        | science/vrai-ou-utile          | Vrai ou utile ?                                 |
        | science/intuitions             | Quand l'intuition se trompe                     |
        | science/remise-en-question     | Les savants qui avaient tort                    |
        | science/etre-sur               | Comment être sûr ?                              |
        | robots/electricite             | C'est quoi, l'électricité ?                     |
        | robots/circuit                 | Le circuit qui fait le tour                     |
        | robots/tension-courant         | Pousser et couler : tension et courant          |
        | robots/composants              | La boîte des composants                         |
        | robots/lire-schema             | Lire un schéma                                  |
        | robots/labo-circuits           | Le labo des circuits                            |
        | robots/semi-conducteurs        | Conducteurs, isolants… et entre les deux        |
        | robots/dopage                  | Le dopage : N et P                              |
        | robots/jonction-pn             | La jonction PN : la diode                       |
        | robots/transistor              | Le transistor, un robinet à électrons           |
        | robots/atelier-puce            | Construis tes composants                        |
        | robots/fabriquer-puce          | Comment on fabrique une puce                    |
        | robots/electroaimant           | L'aimant qu'on allume                           |
        | robots/moteur                  | Comment tourne un moteur                        |
        | robots/vitesse-sens            | Plus vite, moins vite, à l'envers               |
        | robots/actionneurs             | Les muscles des robots                          |
        | robots/engrenages              | Engrenages : vite ou fort ?                     |
        | robots/piezo-cristal           | Le cristal qu'on écrase                         |
        | robots/piezo-inverse           | Le cristal qui bouge quand on l'allume          |
        | robots/piezo-moteurs           | Les moteurs à cristaux                          |
        | robots/capteurs                | Les sens des robots                             |
        | robots/suiveur-ligne           | Voir une ligne noire                            |
        | robots/ultrason                | Voir avec des échos                             |
        | robots/capteurs-tablette       | Les capteurs cachés de ta tablette              |
        | robots/programmer-blocs        | Programmer avec des blocs                       |
        | robots/sentir-decider-agir     | Sentir, décider, agir                           |
        | robots/vehicules               | Les petits véhicules qui ont peur ou qui aiment |
        | robots/roues-pattes            | Roues, chenilles ou pattes ?                    |
        | robots/bras-robot              | Le bras qui attrape                             |
        | robots/atelier-robot           | L'atelier du robot                              |
        | robots/porte-transistor        | Une porte NON avec un transistor                |
        | robots/portes-logiques         | Les portes logiques                             |
        | robots/non-et                  | NON-ET, la porte qui sait tout faire            |
        | robots/aiguillages             | Aiguilleurs et bus                              |
        | robots/horloge                 | L'horloge et le chronogramme                    |
        | robots/memoire                 | La mémoire : des portes qui se tiennent la main |
        | robots/registres               | Registres et compteur                           |
        | robots/binaire                 | Compter en binaire                              |
        | robots/additionneur            | L'additionneur                                  |
        | robots/soustraction            | Soustraire et comparer                          |
        | robots/operations              | ET, OU et décalage                              |
        | robots/ual                     | L'UAL et l'accumulateur                         |
        | robots/bus                     | Le bus : chacun son tour                        |
        | robots/memoire-vive            | La mémoire vive                                 |
        | robots/suivre-programme        | Suivre un programme                             |
        | robots/unite-controle          | Le chef d'orchestre                             |
        | robots/processeur              | Le processeur                                   |
        | robots/programmer-octets       | Programmer en octets                            |
        | robots/programmer-processeur   | Programmer mon processeur                       |
        | robots/du-bloc-au-binaire      | Du bloc au binaire                              |
        | robots/souris-processeur       | Le processeur labyrinthe                        |
        | robots/souris-programmer       | Ma souris a un processeur                       |
        | robots/processeur-v2           | Le processeur labyrinthe v2                     |
        | robots/processeur-generateur   | Mon processeur fabrique des labyrinthes         |
        | robots/labo-logique            | Le labo de logique                              |
        | robots/securite                | Avant de bricoler : la sécurité                 |
        | robots/fabriquer-led           | Allumer une LED                                 |
        | robots/fabriquer-electroaimant | Fabriquer un électroaimant                      |
        | robots/moteur-simple           | Le moteur le plus simple du monde               |
        | robots/aller-plus-loin         | Pour aller plus loin                            |
        | energie/c-est-quoi             | C'est quoi, l'énergie ?                         |
        | energie/transformations        | Rien ne se perd, tout se transforme             |
        | energie/joule                  | Le joule                                        |
        | energie/puissance              | Énergie et puissance                            |
        | energie/rendement              | Où va l'énergie perdue ?                        |
        | energie/sources                | D'où vient notre énergie ?                      |
        | energie/machine                | La machine à énergie                            |
        | energie/entropie               | Du chaud vers le froid : l'entropie             |
        | energie/qualite                | L'énergie de bonne qualité                      |
        | energie/moteur-thermique       | Le moteur à chaleur de Carnot                   |
        | energie/vie-entropie           | La vie et la flèche du temps                    |
        | energie/zero-absolu            | Le zéro absolu                                  |
        | creer/histoire-heros           | Le héros et ce qu'il veut                       |
        | creer/histoire-obstacle        | Le problème et le méchant                       |
        | creer/histoire-chemin          | Le chemin d'une histoire                        |
        | creer/histoire-ameliorer       | Rendre une histoire meilleure                   |
        | creer/histoire-libre           | Toutes les histoires sont permises              |
        | creer/perso-silhouette         | Du croquis à la fiche                           |
        | creer/perso-arc                | Ce qu'il veut, ce qui l'en empêche, son défaut  |
        | creer/perso-montrer            | Le montrer plutôt que le dire                   |
        | creer/perso-duo                | Les amis, le duo et le rival                    |
        | creer/perso-fabrique           | Fabrique ton personnage                         |
        | creer/mythes-familles          | Conte, fable, mythe, légende, épopée            |
        | creer/voyage-heros             | Le voyage du héros                              |
        | creer/contes-propp             | Les cartes des contes                           |
        | creer/genres                   | Les genres et les grandes intrigues             |
        | creer/mythes-pourquoi          | Pourquoi les mythes ?                           |
        | creer/methode-jardinier        | Jardinier ou architecte ?                       |
        | creer/methode-fin              | Partir de la fin                                |
        | creer/methode-debut            | Partir du début et déambuler                    |
        | creer/methode-flocon           | La méthode du flocon                            |
        | creer/methode-contraintes      | Écrire avec des contraintes et à plusieurs      |
        | creer/methode-melanger         | Mélanger les méthodes : mon carnet d'écrivain   |
        | creer/bd-lire                  | Comment marche une BD                           |
        | creer/raconter-images          | Raconter en images                              |
        | creer/atelier-bd               | L'atelier de bande dessinée                     |
        | creer/droit-auteur             | C'est moi qui l'ai créé !                       |
        | creer/permis-interdit          | Ce qu'on peut faire, ce qu'on ne peut pas       |
        | creer/licences                 | Les licences : donner la permission             |
        | creer/ma-licence               | Choisis la licence de ton œuvre                 |

  # Déjà vrai avant le chantier : garde-fou.
  Règle: Dans chaque livre, rien ne dépasse en largeur

    Plan du scénario: <titre> : rien ne dépasse en largeur
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors rien ne dépasse en largeur, à aucune page

      Exemples:
        | chemin                         | titre                                           |
        | labyrinthes/secret             | Le secret des labyrinthes parfaits              |
        | labyrinthes/arbre-binaire      | L'arbre binaire                                 |
        | labyrinthes/sidewinder         | Le serpentin                                    |
        | labyrinthes/aldous-broder      | La promenade au hasard                          |
        | labyrinthes/backtracker        | Le fil d'Ariane                                 |
        | labyrinthes/chasse-et-tue      | Chasse et tue                                   |
        | labyrinthes/prim               | La tache qui pousse                             |
        | labyrinthes/kruskal            | Les familles qui fusionnent                     |
        | labyrinthes/wilson             | Le promeneur qui efface ses boucles             |
        | labyrinthes/eller              | Ligne par ligne                                 |
        | labyrinthes/division           | La division                                     |
        | labyrinthes/automate           | Le labyrinthe qui pousse tout seul              |
        | labyrinthes/hilbert            | La courbe de Hilbert                            |
        | labyrinthes/fractal            | Le labyrinthe fractal                           |
        | labyrinthes/tresse             | Le labyrinthe tressé                            |
        | labyrinthes/unicursal          | Le labyrinthe à un seul chemin                  |
        | labyrinthes/un-seul-chemin     | Un seul chemin                                  |
        | labyrinthes/main-sur-le-mur    | La main sur le mur                              |
        | labyrinthes/tremaux            | La craie de Trémaux                             |
        | labyrinthes/culs-de-sac        | Boucher les culs-de-sac                         |
        | labyrinthes/profondeur-largeur | Le fil et l'onde                                |
        | labyrinthes/a-etoile           | A*, l'onde avec une boussole                    |
        | labyrinthes/course             | La course des chercheurs                        |
        | labyrinthes/atelier-libre      | Atelier libre                                   |
        | labyrinthes/atelier-blocs      | Atelier à blocs                                 |
        | probabilites/fractions         | Fractions et pourcentages                       |
        | probabilites/somme-deux-des    | La somme de deux dés                            |
        | probabilites/au-moins          | Faire au moins…                                 |
        | probabilites/meilleur-de-deux  | Le meilleur de deux dés                         |
        | probabilites/attendre-le-6     | Combien de lancers pour un 6 ?                  |
        | probabilites/classiques        | Le livre des classiques                         |
        | probabilites/non-transitifs    | Les dés qui tournent en rond                    |
        | probabilites/forme-des         | La forme des dés                                |
        | probabilites/atelier-blocs     | Atelier à blocs des dés                         |
        | cartes/compter                 | Compter les chances                             |
        | cartes/et-ou-sauf              | Et, ou, sauf                                    |
        | cartes/je-sais-deja            | Je sais déjà quelque chose                      |
        | cartes/deux-cartes             | Deux cartes de suite                            |
        | cartes/combien-de-facons       | Combien de façons ?                             |
        | cartes/jeu-juste               | Est-ce un jeu juste ?                           |
        | cartes/pieges                  | Les pièges du hasard                            |
        | atomes/atome                   | C'est quoi, un atome ?                          |
        | atomes/tableau                 | Le tableau des 118 éléments                     |
        | atomes/duel                    | Le duel des éléments                            |
        | atomes/qui-suis-je             | Qui suis-je ?                                   |
        | atomes/materiaux-anciens       | Les matériaux des Anciens                       |
        | atomes/lumiere-couleurs        | La lumière et les couleurs                      |
        | villes/relier                  | Relier toutes les villes                        |
        | villes/moins-de-fil            | Le moins de fil possible                        |
        | villes/panne                   | Le réseau qui résiste à une panne               |
        | villes/chemin-court            | Le chemin le plus court                         |
        | villes/grand-tour              | Le grand tour                                   |
        | villes/carrefour               | Le carrefour qui raccourcit                     |
        | villes/sans-lever              | Tracer sans lever le crayon                     |
        | villes/atelier                 | Atelier des villes                              |
        | vivant/arbre-du-vivant         | L'arbre du vivant                               |
        | vivant/fiches-especes          | Les fiches des espèces                          |
        | vivant/duel-especes            | Le duel des espèces                             |
        | vivant/qui-suis-je-vivant      | Qui suis-je ? (vivant)                          |
        | vivant/zoom-tailles            | De la spore au calmar géant                     |
        | vivant/descente                | La grande descente                              |
        | vivant/couleurs-abysses        | Rouge dans le noir                              |
        | vivant/bioluminescence         | Les lumières des abysses                        |
        | vivant/neige-marine            | La neige marine                                 |
        | vivant/sources-chaudes         | La vie sans soleil                              |
        | vivant/chute-de-baleine        | Quand une baleine tombe                         |
        | vivant/fabrique-abysses        | Fabrique ton animal des abysses                 |
        | vivant/cle-determination       | Qui es-tu, petite bête ?                        |
        | vivant/scarabee-loupe          | Le scarabée à la loupe                          |
        | vivant/metamorphose            | La métamorphose                                 |
        | vivant/records-insectes        | Les records des insectes                        |
        | vivant/compter-insectes        | Compter ce qu'on ne peut pas compter            |
        | vivant/pas-de-geant            | Pourquoi pas de scarabée géant ?                |
        | vivant/couleurs-insectes       | Des couleurs sans peinture                      |
        | vivant/bousier-etoiles         | Le bousier et la Voie lactée                    |
        | vivant/bombardier              | Le scarabée bombardier                          |
        | vivant/securite-champignons    | On ne goûte jamais                              |
        | vivant/mycelium                | Le réseau sous la forêt                         |
        | vivant/sporee                  | Des milliards de spores                         |
        | vivant/ni-plante-ni-animal     | Ni plante ni animal                             |
        | vivant/decomposeurs            | Les recycleurs de la forêt                      |
        | vivant/ronds-sorcieres         | Les ronds de sorcières                          |
        | vivant/champignons-zombies     | Les champignons zombies                         |
        | science/boite-noire            | La machine mystère                              |
        | science/atelier-machines       | L'atelier des machines mystères                 |
        | science/bonne-experience       | Une expérience honnête                          |
        | science/cause-ou-hasard        | Ensemble ne veut pas dire « à cause de »        |
        | science/carnet                 | Mon carnet d'expériences                        |
        | science/mesurer                | Mesurer, c'est se tromper un peu                |
        | science/unites-si              | Le Système international : les unités du monde  |
        | science/modeles                | Tous les modèles sont faux…                     |
        | science/vrai-ou-utile          | Vrai ou utile ?                                 |
        | science/intuitions             | Quand l'intuition se trompe                     |
        | science/remise-en-question     | Les savants qui avaient tort                    |
        | science/etre-sur               | Comment être sûr ?                              |
        | robots/electricite             | C'est quoi, l'électricité ?                     |
        | robots/circuit                 | Le circuit qui fait le tour                     |
        | robots/tension-courant         | Pousser et couler : tension et courant          |
        | robots/composants              | La boîte des composants                         |
        | robots/lire-schema             | Lire un schéma                                  |
        | robots/labo-circuits           | Le labo des circuits                            |
        | robots/semi-conducteurs        | Conducteurs, isolants… et entre les deux        |
        | robots/dopage                  | Le dopage : N et P                              |
        | robots/jonction-pn             | La jonction PN : la diode                       |
        | robots/transistor              | Le transistor, un robinet à électrons           |
        | robots/atelier-puce            | Construis tes composants                        |
        | robots/fabriquer-puce          | Comment on fabrique une puce                    |
        | robots/electroaimant           | L'aimant qu'on allume                           |
        | robots/moteur                  | Comment tourne un moteur                        |
        | robots/vitesse-sens            | Plus vite, moins vite, à l'envers               |
        | robots/actionneurs             | Les muscles des robots                          |
        | robots/engrenages              | Engrenages : vite ou fort ?                     |
        | robots/piezo-cristal           | Le cristal qu'on écrase                         |
        | robots/piezo-inverse           | Le cristal qui bouge quand on l'allume          |
        | robots/piezo-moteurs           | Les moteurs à cristaux                          |
        | robots/capteurs                | Les sens des robots                             |
        | robots/suiveur-ligne           | Voir une ligne noire                            |
        | robots/ultrason                | Voir avec des échos                             |
        | robots/capteurs-tablette       | Les capteurs cachés de ta tablette              |
        | robots/programmer-blocs        | Programmer avec des blocs                       |
        | robots/sentir-decider-agir     | Sentir, décider, agir                           |
        | robots/vehicules               | Les petits véhicules qui ont peur ou qui aiment |
        | robots/roues-pattes            | Roues, chenilles ou pattes ?                    |
        | robots/bras-robot              | Le bras qui attrape                             |
        | robots/atelier-robot           | L'atelier du robot                              |
        | robots/porte-transistor        | Une porte NON avec un transistor                |
        | robots/portes-logiques         | Les portes logiques                             |
        | robots/non-et                  | NON-ET, la porte qui sait tout faire            |
        | robots/aiguillages             | Aiguilleurs et bus                              |
        | robots/horloge                 | L'horloge et le chronogramme                    |
        | robots/memoire                 | La mémoire : des portes qui se tiennent la main |
        | robots/registres               | Registres et compteur                           |
        | robots/binaire                 | Compter en binaire                              |
        | robots/additionneur            | L'additionneur                                  |
        | robots/soustraction            | Soustraire et comparer                          |
        | robots/operations              | ET, OU et décalage                              |
        | robots/ual                     | L'UAL et l'accumulateur                         |
        | robots/bus                     | Le bus : chacun son tour                        |
        | robots/memoire-vive            | La mémoire vive                                 |
        | robots/suivre-programme        | Suivre un programme                             |
        | robots/unite-controle          | Le chef d'orchestre                             |
        | robots/processeur              | Le processeur                                   |
        | robots/programmer-octets       | Programmer en octets                            |
        | robots/programmer-processeur   | Programmer mon processeur                       |
        | robots/du-bloc-au-binaire      | Du bloc au binaire                              |
        | robots/souris-processeur       | Le processeur labyrinthe                        |
        | robots/souris-programmer       | Ma souris a un processeur                       |
        | robots/processeur-v2           | Le processeur labyrinthe v2                     |
        | robots/processeur-generateur   | Mon processeur fabrique des labyrinthes         |
        | robots/labo-logique            | Le labo de logique                              |
        | robots/securite                | Avant de bricoler : la sécurité                 |
        | robots/fabriquer-led           | Allumer une LED                                 |
        | robots/fabriquer-electroaimant | Fabriquer un électroaimant                      |
        | robots/moteur-simple           | Le moteur le plus simple du monde               |
        | robots/aller-plus-loin         | Pour aller plus loin                            |
        | energie/c-est-quoi             | C'est quoi, l'énergie ?                         |
        | energie/transformations        | Rien ne se perd, tout se transforme             |
        | energie/joule                  | Le joule                                        |
        | energie/puissance              | Énergie et puissance                            |
        | energie/rendement              | Où va l'énergie perdue ?                        |
        | energie/sources                | D'où vient notre énergie ?                      |
        | energie/machine                | La machine à énergie                            |
        | energie/entropie               | Du chaud vers le froid : l'entropie             |
        | energie/qualite                | L'énergie de bonne qualité                      |
        | energie/moteur-thermique       | Le moteur à chaleur de Carnot                   |
        | energie/vie-entropie           | La vie et la flèche du temps                    |
        | energie/zero-absolu            | Le zéro absolu                                  |
        | creer/histoire-heros           | Le héros et ce qu'il veut                       |
        | creer/histoire-obstacle        | Le problème et le méchant                       |
        | creer/histoire-chemin          | Le chemin d'une histoire                        |
        | creer/histoire-ameliorer       | Rendre une histoire meilleure                   |
        | creer/histoire-libre           | Toutes les histoires sont permises              |
        | creer/perso-silhouette         | Du croquis à la fiche                           |
        | creer/perso-arc                | Ce qu'il veut, ce qui l'en empêche, son défaut  |
        | creer/perso-montrer            | Le montrer plutôt que le dire                   |
        | creer/perso-duo                | Les amis, le duo et le rival                    |
        | creer/perso-fabrique           | Fabrique ton personnage                         |
        | creer/mythes-familles          | Conte, fable, mythe, légende, épopée            |
        | creer/voyage-heros             | Le voyage du héros                              |
        | creer/contes-propp             | Les cartes des contes                           |
        | creer/genres                   | Les genres et les grandes intrigues             |
        | creer/mythes-pourquoi          | Pourquoi les mythes ?                           |
        | creer/methode-jardinier        | Jardinier ou architecte ?                       |
        | creer/methode-fin              | Partir de la fin                                |
        | creer/methode-debut            | Partir du début et déambuler                    |
        | creer/methode-flocon           | La méthode du flocon                            |
        | creer/methode-contraintes      | Écrire avec des contraintes et à plusieurs      |
        | creer/methode-melanger         | Mélanger les méthodes : mon carnet d'écrivain   |
        | creer/bd-lire                  | Comment marche une BD                           |
        | creer/raconter-images          | Raconter en images                              |
        | creer/atelier-bd               | L'atelier de bande dessinée                     |
        | creer/droit-auteur             | C'est moi qui l'ai créé !                       |
        | creer/permis-interdit          | Ce qu'on peut faire, ce qu'on ne peut pas       |
        | creer/licences                 | Les licences : donner la permission             |
        | creer/ma-licence               | Choisis la licence de ton œuvre                 |
