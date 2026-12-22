# language: fr
# Rayon Labyrinthes — le livre « Le labyrinthe qui pousse tout seul » : la règle de l'automate, sans navigateur.
# Code : rayons/labyrinthes/boite/cellules.js (Cellules, REGLES, generation, pousser, mesurer, versCellules, toutReparer).
# Étapes : tests/specs-etapes/labyrinthes-moteur-automate.mjs.

Fonctionnalité: La règle de l'automate qui fait pousser un labyrinthe
  Chaque case est un mur ou du sol. À chaque génération, toutes les cases changent en même temps,
  chacune en comptant ses 8 voisines. Avec la règle B3/S1234 (« Mazectric ») : du sol avec exactement
  3 voisines murs devient un mur ; un mur reste un mur s'il a 1, 2, 3 ou 4 voisines murs.

  Règle: Naissance avec 3 voisines murs (le « B3 ») (moteur, sans navigateur)

    Scénario: Du sol entouré de 3 murs devient un mur
      Étant donné une grille de cellules 5 × 5 avec des murs en B2, C2 et D2
      Quand l'automate fait une génération avec la règle « Mazectric »
      Alors la cellule C1 est un mur
      Et la cellule C3 est un mur
      Et la cellule A1 est du sol

    Scénario: Du sol avec 2 voisines murs reste du sol
      Étant donné une grille de cellules 5 × 5 avec des murs en B2 et C2
      Quand l'automate fait une génération avec la règle « Mazectric »
      Alors la cellule B1 est du sol
      Et la cellule C1 est du sol

  Règle: Survie avec 1, 2, 3 ou 4 voisines murs (le « S1234 ») (moteur, sans navigateur)

    Scénario: Un mur tout seul s'écroule
      Étant donné une grille de cellules 5 × 5 avec des murs en C3
      Quand l'automate fait une génération avec la règle « Mazectric »
      Alors la cellule C3 est du sol

    Scénario: Un mur avec 5 voisines murs s'écroule, ses voisines moins entourées restent
      Étant donné une grille de cellules 5 × 5 avec des murs en C3, B2, C2, D2, B3 et D3
      Quand l'automate fait une génération avec la règle « Mazectric »
      Alors la cellule C3 est du sol
      Et la cellule B2 est un mur

    Scénario: Avec la règle « Maze » (B3/S12345), le même mur à 5 voisines tient debout
      Étant donné une grille de cellules 5 × 5 avec des murs en C3, B2, C2, D2, B3 et D3
      Quand l'automate fait une génération avec la règle « Maze »
      Alors la cellule C3 est un mur

    Scénario: Les trois règles connues portent leur nom en chiffres
      Alors la règle « Mazectric » s'écrit « B3/S1234 »
      Et la règle « Maze » s'écrit « B3/S12345 »
      Et la règle « Jeu de la vie » s'écrit « B3/S23 »

  Règle: Un petit labyrinthe à murs devient une grille de cellules deux fois plus grande, plus une (moteur, sans navigateur)

    Scénario: Un labyrinthe 4 × 4 devient une grille de 9 × 9 cellules
      Étant donné un labyrinthe 4 × 4 fabriqué par la méthode « Le fil d'Ariane » avec le hasard n° 3
      Quand ce labyrinthe est redessiné en cellules
      Alors la grille de cellules fait 9 × 9
      Et elle a 31 cellules de sol : 16 cases et 15 passages
      Et la mesure de cette grille trouve 1 morceau et 0 boucle

  Règle: L'automate n'a aucune garantie, les réparations en donnent une (moteur, sans navigateur)

    Scénario: Sur 20 graines, l'automate seul ne fabrique aucun labyrinthe parfait
      Quand l'automate pousse jusqu'au bout, avec la règle « Mazectric », sur 20 graines différentes
      Alors aucun des 20 labyrinthes n'est tout relié et sans boucle

    Plan du scénario: Après les 4 réparations (choix « <choix> »), tout est relié et un chemin va de l'entrée à la sortie
      Quand l'automate pousse jusqu'au bout, avec la règle « Mazectric », sur 20 graines différentes
      Et chaque labyrinthe est réparé avec le choix « <choix> »
      Alors les 20 labyrinthes réparés sont tout reliés, avec un chemin de l'entrée à la sortie

      Exemples:
        | choix                |
        | la tresse            |
        | couper les boucles   |

    Scénario: La tresse enlève presque tous les culs-de-sac, et fabrique beaucoup de boucles
      # (CONSTATS labyrinthes n° 5 : le livre écrit « Plus de culs-de-sac », en vrai il en reste quelques-uns.
      # Ce scénario décrit le moteur, qui est juste ; il ne fige pas le texte inexact.)
      Quand l'automate pousse jusqu'au bout, avec la règle « Mazectric », sur 20 graines différentes
      Et chaque labyrinthe est réparé avec le choix « la tresse »
      Alors chaque labyrinthe réparé a au plus 7 culs-de-sac, alors qu'il en avait au moins 30 avant ce choix
      Et chaque labyrinthe réparé a au moins 40 boucles

    Scénario: « Couper les boucles » se rapproche d'un labyrinthe parfait, mais les culs-de-sac restent
      Quand l'automate pousse jusqu'au bout, avec la règle « Mazectric », sur 20 graines différentes
      Et chaque labyrinthe est réparé avec le choix « couper les boucles »
      Alors chaque labyrinthe réparé a au plus 3 boucles, alors qu'il en avait au moins 7 avant ce choix
      Et chaque labyrinthe réparé a au moins 39 culs-de-sac
