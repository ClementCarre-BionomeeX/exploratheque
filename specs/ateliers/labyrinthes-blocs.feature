# language: fr
# Rayon Labyrinthes — l'atelier à blocs (livre « labyrinthes/atelier-blocs »).
# Code : rayons/labyrinthes/blocs/atelier.js (l'atelier), interprete.js (le moteur), programmes/ (les 10 méthodes officielles),
#        livres/atelier-blocs.js (les pages et les défis).

@navigateur
Fonctionnalité: Fabriquer des labyrinthes avec des blocs
  L'enfant assemble des blocs façon Scratch (« pour chaque case », « si la pièce dit pile », « casser le mur… »)
  puis fait tourner son programme sur une grille. Le juge dit si le labyrinthe obtenu est parfait :
  tout est relié, et il n'y a aucune boucle.

  Scénario: Un programme officiel s'ouvre par son adresse, en blocs
    Étant donné l'atelier à blocs des labyrinthes ouvert avec la méthode « Le fil d'Ariane »
    Alors le programme est chargé en plus de 6 blocs
    Et la bulle dit « écrit en blocs »

  Plan du scénario: Les méthodes officielles donnent un labyrinthe parfait
    Étant donné l'atelier à blocs des labyrinthes ouvert avec la méthode « <methode> »
    Quand la vitesse est mise au plus rapide et je touche « ▶ Lecture »
    Alors le juge dit que le labyrinthe est parfait
    Et la bulle dit « Bravo, ton labyrinthe est parfait ! »

    Exemples:
      | methode         |
      | Le fil d'Ariane |
      | L'arbre binaire |

  Scénario: Le pas à pas avance d'une étape et allume le bloc en cours
    Étant donné l'atelier à blocs des labyrinthes ouvert avec la méthode « Le fil d'Ariane »
    Quand je touche le bouton « ⏹ Recommencer »
    Et je touche 5 fois le bouton « ⏭ Pas à pas »
    Alors l'atelier a fait 5 étapes
    Et un bloc est allumé dans le programme

  Scénario: Aucun bloc n'a de petit trou rond
    Étant donné l'atelier à blocs des labyrinthes ouvert
    Alors aucun bloc, ni du programme ni de la réserve, n'a de petit trou rond à remplir

  Scénario: Un programme qui tourne en rond est arrêté gentiment
    Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Lecture, vitesse et juge »
    Quand je touche le « Montre-moi » du programme qui ne s'arrête jamais
    Alors l'atelier finit par s'arrêter tout seul
    Et la bulle dit « il tourne en rond sans rien changer sur le plateau »

  Règle: Les défis sont vérifiés par le juge

    Scénario: Défi 1, jamais vers l'ouest : le fil d'Ariane est refusé, l'arbre binaire réussit
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi 1 : jamais vers l'ouest »
      Quand la méthode « Le fil d'Ariane » est chargée, sur une grille 5 × 5
      Et je touche le bouton « ✔ Vérifie mon programme »
      Alors la bulle dit « Le pion a fait un pas vers l'ouest »
      Et le défi « defi-ouest » n'est pas réussi
      Quand la méthode « L'arbre binaire » est chargée, sur une grille 5 × 5
      Et je touche le bouton « ✔ Vérifie mon programme »
      Alors le défi « defi-ouest » est réussi

    Scénario: Défi 2, 5 blocs au plus
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi 2 : 5 blocs au plus »
      Quand la méthode « Le fil d'Ariane » est chargée, sur une grille 5 × 5
      Et je touche le bouton « ✔ Vérifie mon programme »
      Alors la bulle dit « 9 blocs »
      Et le défi « defi-cinq » n'est pas réussi
      Quand le programme « aller au hasard, puis répéter 3 fois : avancer vers l'est » est chargé, sur une grille 5 × 5
      Et je touche le bouton « ✔ Vérifie mon programme »
      Alors la bulle dit « Pas encore »
      Et le défi « defi-cinq » n'est pas réussi
      Quand le programme « marquer, puis tant qu'il reste des cases non visitées : aller en une case visitée, avancer vers un voisin non visité » est chargé, sur une grille 5 × 5
      Et je touche le bouton « ✔ Vérifie mon programme »
      Alors la bulle dit « 4 blocs »
      Et le défi « defi-cinq » est réussi

    Scénario: Défi 3, réparer la promenade qui fait des boucles
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi 3 : répare ce programme »
      Quand je touche le bouton « Montre-moi le programme »
      Et l'atelier est mis en pause
      Et je touche le bouton « ✔ Vérifie mon programme »
      Alors la bulle dit « boucles (cases en rouge) »
      Et le défi « defi-boucles » n'est pas réussi
      Quand le programme « aller au départ, marquer, puis tant qu'il reste des cases non visitées : aller en un voisin, et si la case n'est pas visitée : casser le mur vers la case d'avant, marquer » est chargé, sur une grille 5 × 5
      Et je touche le bouton « ✔ Vérifie mon programme »
      Alors le défi « defi-boucles » est réussi
