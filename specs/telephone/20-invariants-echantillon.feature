# language: fr
# FICHIER ÉCRIT PAR specs/telephone/generer-invariants.mjs : ne pas le corriger à la main, relancer le script.
# Les invariants du téléphone, livre par livre, aux quatre écrans de l'audit (360×740, 740×360, 412×915, 915×412, tactile).
# Chaque livre est ouvert une fois, toutes ses pages (et sous-pages) sont mesurées à chaque écran ; la mesure sert aux cinq règles.
# Code mesuré : commun/livre.js, commun/style.css et chaque livre de rayons/*/livres/.
# Cadrage : « Méthode de l'audit » et la règle « tout en un clic ». Contrat : CONTRAT.md, § 11. Nombres de départ : MESURES.md.
# MESURES=/tmp/mesures.json écrit le relevé livre par livre et le bilan.

@telephone @navigateur
Fonctionnalité: Les invariants du téléphone sur un échantillon : un livre par rayon et tous les ateliers
  Ni Lire ni Faire ne défile ; chaque « Montre-moi » se voit sans défiler ; chaque cible fait 44 px ; rien ne dépasse
  en largeur. Mesuré ici sur un échantillon (quelques minutes). Tous les livres : 21-invariants-tous-les-livres.feature.

  Règle: La liste des livres mesurés suit le catalogue

    Scénario: L'échantillon a au moins un livre de chaque rayon
      Alors la feature « 20-invariants-echantillon.feature » mesure au moins un livre de chaque rayon

  @a-faire
  Règle: Dans chaque livre, « Lire » ne défile pas

    Plan du scénario: <titre> : « Lire » ne défile pas
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors « Lire » ne défile à aucune page, à aucun des quatre écrans

      Exemples:
        | chemin                       | titre                                         |
        | labyrinthes/secret           | Le secret des labyrinthes parfaits            |
        | labyrinthes/course           | La course des chercheurs                      |
        | labyrinthes/atelier-libre    | Atelier libre                                 |
        | labyrinthes/atelier-blocs    | Atelier à blocs                               |
        | probabilites/fractions       | Fractions et pourcentages                     |
        | probabilites/atelier-blocs   | Atelier à blocs des dés                       |
        | cartes/compter               | Compter les chances                           |
        | atomes/atome                 | C'est quoi, un atome ?                        |
        | atomes/tableau               | Le tableau des 118 éléments                   |
        | villes/relier                | Relier toutes les villes                      |
        | villes/atelier               | Atelier des villes                            |
        | vivant/arbre-du-vivant       | L'arbre du vivant                             |
        | vivant/fiches-especes        | Les fiches des espèces                        |
        | vivant/fabrique-abysses      | Fabrique ton animal des abysses               |
        | science/boite-noire          | La machine mystère                            |
        | science/atelier-machines     | L'atelier des machines mystères               |
        | science/carnet               | Mon carnet d'expériences                      |
        | robots/electricite           | C'est quoi, l'électricité ?                   |
        | robots/labo-circuits         | Le labo des circuits                          |
        | robots/atelier-puce          | Construis tes composants                      |
        | robots/vitesse-sens          | Plus vite, moins vite, à l'envers             |
        | robots/programmer-blocs      | Programmer avec des blocs                     |
        | robots/atelier-robot         | L'atelier du robot                            |
        | robots/registres             | Registres et compteur                         |
        | robots/ual                   | L'UAL et l'accumulateur                       |
        | robots/memoire-vive          | La mémoire vive                               |
        | robots/processeur            | Le processeur                                 |
        | robots/programmer-octets     | Programmer en octets                          |
        | robots/programmer-processeur | Programmer mon processeur                     |
        | robots/souris-processeur     | Le processeur labyrinthe                      |
        | robots/souris-programmer     | Ma souris a un processeur                     |
        | robots/processeur-v2         | Le processeur labyrinthe v2                   |
        | robots/processeur-generateur | Mon processeur fabrique des labyrinthes       |
        | robots/labo-logique          | Le labo de logique                            |
        | energie/c-est-quoi           | C'est quoi, l'énergie ?                       |
        | energie/machine              | La machine à énergie                          |
        | creer/histoire-heros         | Le héros et ce qu'il veut                     |
        | creer/perso-fabrique         | Fabrique ton personnage                       |
        | creer/methode-melanger       | Mélanger les méthodes : mon carnet d'écrivain |
        | creer/atelier-bd             | L'atelier de bande dessinée                   |
        | creer/ma-licence             | Choisis la licence de ton œuvre               |

  @a-faire
  Règle: Dans chaque livre, « Faire » ne défile pas

    Plan du scénario: <titre> : « Faire » ne défile pas
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors « Faire » ne défile à aucune page, à aucun des quatre écrans (sauf bandeau « tablette » en attendant la variante)

      Exemples:
        | chemin                       | titre                                         |
        | labyrinthes/secret           | Le secret des labyrinthes parfaits            |
        | labyrinthes/course           | La course des chercheurs                      |
        | labyrinthes/atelier-libre    | Atelier libre                                 |
        | labyrinthes/atelier-blocs    | Atelier à blocs                               |
        | probabilites/fractions       | Fractions et pourcentages                     |
        | probabilites/atelier-blocs   | Atelier à blocs des dés                       |
        | cartes/compter               | Compter les chances                           |
        | atomes/atome                 | C'est quoi, un atome ?                        |
        | atomes/tableau               | Le tableau des 118 éléments                   |
        | villes/relier                | Relier toutes les villes                      |
        | villes/atelier               | Atelier des villes                            |
        | vivant/arbre-du-vivant       | L'arbre du vivant                             |
        | vivant/fiches-especes        | Les fiches des espèces                        |
        | vivant/fabrique-abysses      | Fabrique ton animal des abysses               |
        | science/boite-noire          | La machine mystère                            |
        | science/atelier-machines     | L'atelier des machines mystères               |
        | science/carnet               | Mon carnet d'expériences                      |
        | robots/electricite           | C'est quoi, l'électricité ?                   |
        | robots/labo-circuits         | Le labo des circuits                          |
        | robots/atelier-puce          | Construis tes composants                      |
        | robots/vitesse-sens          | Plus vite, moins vite, à l'envers             |
        | robots/programmer-blocs      | Programmer avec des blocs                     |
        | robots/atelier-robot         | L'atelier du robot                            |
        | robots/registres             | Registres et compteur                         |
        | robots/ual                   | L'UAL et l'accumulateur                       |
        | robots/memoire-vive          | La mémoire vive                               |
        | robots/processeur            | Le processeur                                 |
        | robots/programmer-octets     | Programmer en octets                          |
        | robots/programmer-processeur | Programmer mon processeur                     |
        | robots/souris-processeur     | Le processeur labyrinthe                      |
        | robots/souris-programmer     | Ma souris a un processeur                     |
        | robots/processeur-v2         | Le processeur labyrinthe v2                   |
        | robots/processeur-generateur | Mon processeur fabrique des labyrinthes       |
        | robots/labo-logique          | Le labo de logique                            |
        | energie/c-est-quoi           | C'est quoi, l'énergie ?                       |
        | energie/machine              | La machine à énergie                          |
        | creer/histoire-heros         | Le héros et ce qu'il veut                     |
        | creer/perso-fabrique         | Fabrique ton personnage                       |
        | creer/methode-melanger       | Mélanger les méthodes : mon carnet d'écrivain |
        | creer/atelier-bd             | L'atelier de bande dessinée                   |
        | creer/ma-licence             | Choisis la licence de ton œuvre               |

  @a-faire
  Règle: Dans chaque livre, les « Montre-moi » et les verrous se voient sans défiler

    Plan du scénario: <titre> : les « Montre-moi » et les verrous se voient sans défiler
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors chaque « Montre-moi » et chaque « 🔒 Je verrouille » se voit sans défiler, sur sa sous-page

      Exemples:
        | chemin                       | titre                                         |
        | labyrinthes/secret           | Le secret des labyrinthes parfaits            |
        | labyrinthes/course           | La course des chercheurs                      |
        | labyrinthes/atelier-libre    | Atelier libre                                 |
        | labyrinthes/atelier-blocs    | Atelier à blocs                               |
        | probabilites/fractions       | Fractions et pourcentages                     |
        | probabilites/atelier-blocs   | Atelier à blocs des dés                       |
        | cartes/compter               | Compter les chances                           |
        | atomes/atome                 | C'est quoi, un atome ?                        |
        | atomes/tableau               | Le tableau des 118 éléments                   |
        | villes/relier                | Relier toutes les villes                      |
        | villes/atelier               | Atelier des villes                            |
        | vivant/arbre-du-vivant       | L'arbre du vivant                             |
        | vivant/fiches-especes        | Les fiches des espèces                        |
        | vivant/fabrique-abysses      | Fabrique ton animal des abysses               |
        | science/boite-noire          | La machine mystère                            |
        | science/atelier-machines     | L'atelier des machines mystères               |
        | science/carnet               | Mon carnet d'expériences                      |
        | robots/electricite           | C'est quoi, l'électricité ?                   |
        | robots/labo-circuits         | Le labo des circuits                          |
        | robots/atelier-puce          | Construis tes composants                      |
        | robots/vitesse-sens          | Plus vite, moins vite, à l'envers             |
        | robots/programmer-blocs      | Programmer avec des blocs                     |
        | robots/atelier-robot         | L'atelier du robot                            |
        | robots/registres             | Registres et compteur                         |
        | robots/ual                   | L'UAL et l'accumulateur                       |
        | robots/memoire-vive          | La mémoire vive                               |
        | robots/processeur            | Le processeur                                 |
        | robots/programmer-octets     | Programmer en octets                          |
        | robots/programmer-processeur | Programmer mon processeur                     |
        | robots/souris-processeur     | Le processeur labyrinthe                      |
        | robots/souris-programmer     | Ma souris a un processeur                     |
        | robots/processeur-v2         | Le processeur labyrinthe v2                   |
        | robots/processeur-generateur | Mon processeur fabrique des labyrinthes       |
        | robots/labo-logique          | Le labo de logique                            |
        | energie/c-est-quoi           | C'est quoi, l'énergie ?                       |
        | energie/machine              | La machine à énergie                          |
        | creer/histoire-heros         | Le héros et ce qu'il veut                     |
        | creer/perso-fabrique         | Fabrique ton personnage                       |
        | creer/methode-melanger       | Mélanger les méthodes : mon carnet d'écrivain |
        | creer/atelier-bd             | L'atelier de bande dessinée                   |
        | creer/ma-licence             | Choisis la licence de ton œuvre               |

  @a-faire
  Règle: Dans chaque livre, toutes les cibles font au moins 44 px

    Plan du scénario: <titre> : toutes les cibles font au moins 44 px
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors toutes les cibles font au moins 44 px, à toutes les pages

      Exemples:
        | chemin                       | titre                                         |
        | labyrinthes/secret           | Le secret des labyrinthes parfaits            |
        | labyrinthes/course           | La course des chercheurs                      |
        | labyrinthes/atelier-libre    | Atelier libre                                 |
        | labyrinthes/atelier-blocs    | Atelier à blocs                               |
        | probabilites/fractions       | Fractions et pourcentages                     |
        | probabilites/atelier-blocs   | Atelier à blocs des dés                       |
        | cartes/compter               | Compter les chances                           |
        | atomes/atome                 | C'est quoi, un atome ?                        |
        | atomes/tableau               | Le tableau des 118 éléments                   |
        | villes/relier                | Relier toutes les villes                      |
        | villes/atelier               | Atelier des villes                            |
        | vivant/arbre-du-vivant       | L'arbre du vivant                             |
        | vivant/fiches-especes        | Les fiches des espèces                        |
        | vivant/fabrique-abysses      | Fabrique ton animal des abysses               |
        | science/boite-noire          | La machine mystère                            |
        | science/atelier-machines     | L'atelier des machines mystères               |
        | science/carnet               | Mon carnet d'expériences                      |
        | robots/electricite           | C'est quoi, l'électricité ?                   |
        | robots/labo-circuits         | Le labo des circuits                          |
        | robots/atelier-puce          | Construis tes composants                      |
        | robots/vitesse-sens          | Plus vite, moins vite, à l'envers             |
        | robots/programmer-blocs      | Programmer avec des blocs                     |
        | robots/atelier-robot         | L'atelier du robot                            |
        | robots/registres             | Registres et compteur                         |
        | robots/ual                   | L'UAL et l'accumulateur                       |
        | robots/memoire-vive          | La mémoire vive                               |
        | robots/processeur            | Le processeur                                 |
        | robots/programmer-octets     | Programmer en octets                          |
        | robots/programmer-processeur | Programmer mon processeur                     |
        | robots/souris-processeur     | Le processeur labyrinthe                      |
        | robots/souris-programmer     | Ma souris a un processeur                     |
        | robots/processeur-v2         | Le processeur labyrinthe v2                   |
        | robots/processeur-generateur | Mon processeur fabrique des labyrinthes       |
        | robots/labo-logique          | Le labo de logique                            |
        | energie/c-est-quoi           | C'est quoi, l'énergie ?                       |
        | energie/machine              | La machine à énergie                          |
        | creer/histoire-heros         | Le héros et ce qu'il veut                     |
        | creer/perso-fabrique         | Fabrique ton personnage                       |
        | creer/methode-melanger       | Mélanger les méthodes : mon carnet d'écrivain |
        | creer/atelier-bd             | L'atelier de bande dessinée                   |
        | creer/ma-licence             | Choisis la licence de ton œuvre               |

  # Déjà vrai avant le chantier : garde-fou.
  Règle: Dans chaque livre, rien ne dépasse en largeur

    Plan du scénario: <titre> : rien ne dépasse en largeur
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors rien ne dépasse en largeur, à aucune page

      Exemples:
        | chemin                       | titre                                         |
        | labyrinthes/secret           | Le secret des labyrinthes parfaits            |
        | labyrinthes/course           | La course des chercheurs                      |
        | labyrinthes/atelier-libre    | Atelier libre                                 |
        | labyrinthes/atelier-blocs    | Atelier à blocs                               |
        | probabilites/fractions       | Fractions et pourcentages                     |
        | probabilites/atelier-blocs   | Atelier à blocs des dés                       |
        | cartes/compter               | Compter les chances                           |
        | atomes/atome                 | C'est quoi, un atome ?                        |
        | atomes/tableau               | Le tableau des 118 éléments                   |
        | villes/relier                | Relier toutes les villes                      |
        | villes/atelier               | Atelier des villes                            |
        | vivant/arbre-du-vivant       | L'arbre du vivant                             |
        | vivant/fiches-especes        | Les fiches des espèces                        |
        | vivant/fabrique-abysses      | Fabrique ton animal des abysses               |
        | science/boite-noire          | La machine mystère                            |
        | science/atelier-machines     | L'atelier des machines mystères               |
        | science/carnet               | Mon carnet d'expériences                      |
        | robots/electricite           | C'est quoi, l'électricité ?                   |
        | robots/labo-circuits         | Le labo des circuits                          |
        | robots/atelier-puce          | Construis tes composants                      |
        | robots/vitesse-sens          | Plus vite, moins vite, à l'envers             |
        | robots/programmer-blocs      | Programmer avec des blocs                     |
        | robots/atelier-robot         | L'atelier du robot                            |
        | robots/registres             | Registres et compteur                         |
        | robots/ual                   | L'UAL et l'accumulateur                       |
        | robots/memoire-vive          | La mémoire vive                               |
        | robots/processeur            | Le processeur                                 |
        | robots/programmer-octets     | Programmer en octets                          |
        | robots/programmer-processeur | Programmer mon processeur                     |
        | robots/souris-processeur     | Le processeur labyrinthe                      |
        | robots/souris-programmer     | Ma souris a un processeur                     |
        | robots/processeur-v2         | Le processeur labyrinthe v2                   |
        | robots/processeur-generateur | Mon processeur fabrique des labyrinthes       |
        | robots/labo-logique          | Le labo de logique                            |
        | energie/c-est-quoi           | C'est quoi, l'énergie ?                       |
        | energie/machine              | La machine à énergie                          |
        | creer/histoire-heros         | Le héros et ce qu'il veut                     |
        | creer/perso-fabrique         | Fabrique ton personnage                       |
        | creer/methode-melanger       | Mélanger les méthodes : mon carnet d'écrivain |
        | creer/atelier-bd             | L'atelier de bande dessinée                   |
        | creer/ma-licence             | Choisis la licence de ton œuvre               |
