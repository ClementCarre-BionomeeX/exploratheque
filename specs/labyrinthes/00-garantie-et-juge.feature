# language: fr
# Rayon Labyrinthes — ce qui est commun à tous les livres « méthode » : la définition d'un labyrinthe parfait,
# la garantie des méthodes de référence, et le juge silencieux de « À toi de jouer ».
# Code : rayons/labyrinthes/boite/modele.js (Labyrinthe, analyser, nomCase), boite/methode.js (derouler),
#        boite/methodes/*.js (les méthodes de référence), boite/journal.js (effectif), boite/juge.js (juger, jugerLibre).
# Étapes : tests/specs-etapes/labyrinthes-moteur.mjs (sans navigateur).

Fonctionnalité: La garantie des méthodes et le juge silencieux des labyrinthes
  Un labyrinthe est parfait quand tout est relié et qu'il n'y a aucune boucle : il a alors « cases − 1 » passages.
  Chaque méthode des livres fabrique un labyrinthe parfait à coup sûr, quel que soit le hasard.
  Dans « À toi de jouer », le juge ne dit rien pendant que je fabrique : à la fin, il rejoue la méthode
  avec mes dés, et ne me montre que la première erreur sur laquelle j'ai continué à construire.

  Règle: Parfait = tout est relié, et aucune boucle (moteur, sans navigateur)

    Scénario: Une grille pleine de murs, c'est une famille par case
      Étant donné une grille de labyrinthe 3 × 3 pleine de murs
      Alors l'analyse compte 9 familles, 0 passage pour 8 attendus
      Et le labyrinthe n'est pas parfait
      Et le juge libre dit « Pas tout relié : 8 cases (en violet) ne peuvent pas être atteintes depuis A1. Il y a 9 morceaux séparés. »

    Scénario: Un labyrinthe du fil d'Ariane est parfait
      Étant donné un labyrinthe 5 × 5 fabriqué par la méthode « Le fil d'Ariane » avec le hasard n° 3
      Alors l'analyse compte 1 famille, 24 passages pour 24 attendus
      Et le labyrinthe est parfait
      Et le juge libre dit « Bravo, ton labyrinthe est parfait ! »
      Et le juge libre dit « Compteur : 24 passages pour 25 cases (il en faut 24). »

    Scénario: Un seul mur cassé en trop fabrique une boucle
      Étant donné un labyrinthe 5 × 5 fabriqué par la méthode « Le fil d'Ariane » avec le hasard n° 3
      Quand je casse un mur de plus, le premier encore debout
      Alors le labyrinthe n'est pas parfait
      Et l'analyse trouve 1 boucle et 0 case qu'on ne peut pas atteindre depuis A1
      Et le juge libre dit « Une boucle (cases en rouge) : on peut tourner en rond. »
      Et le juge libre colorie au moins 4 cases en rouge

    Scénario: Un seul mur remis coupe le labyrinthe en deux
      Étant donné un labyrinthe 5 × 5 fabriqué par la méthode « Le fil d'Ariane » avec le hasard n° 3
      Quand je remets un mur sur un passage, le premier venu
      Alors le labyrinthe n'est pas parfait
      Et l'analyse compte 2 familles, 23 passages pour 24 attendus
      Et l'analyse trouve 0 boucle et des cases qu'on ne peut pas atteindre depuis A1
      Et le juge libre dit « Pas encore parfait. »

    Scénario: Les cases s'appellent comme à la bataille navale
      Alors le nom de la case n° 0 d'une grille 5 × 5 est « A1 »
      Et le nom de la case n° 7 d'une grille 5 × 5 est « C2 »
      Et le nom de la case n° 24 d'une grille 5 × 5 est « E5 »

  Règle: Chaque méthode fabrique un labyrinthe parfait, quel que soit le hasard (moteur, sans navigateur)

    Plan du scénario: La méthode « <méthode> » ne rate jamais
      Quand la méthode « <méthode> » fabrique 30 labyrinthes 6 × 5, chacun avec un hasard différent
      Alors les 30 labyrinthes sont parfaits : tout relié, aucune boucle, 29 passages

      Exemples:
        | méthode                             |
        | L'arbre binaire                     |
        | Le serpentin                        |
        | La promenade au hasard              |
        | Le fil d'Ariane                     |
        | Chasse et tue                       |
        | La tache qui pousse                 |
        | Les familles qui fusionnent         |
        | Le promeneur qui efface ses boucles |
        | Ligne par ligne                     |
        | La division                         |

  Règle: Une partie jouée juste est validée, quels que soient mes dés (moteur, sans navigateur)

    Plan du scénario: Suivre « <méthode> » sans se tromper
      Étant donné une partie de « À toi de jouer » avec la méthode « <méthode> », sur une grille 5 × 5
      Quand le journal de la partie suit la méthode sans erreur, jusqu'au bout
      Et le juge regarde la partie
      Alors le juge dit que tout est juste et fini

      Exemples:
        | méthode                             |
        | L'arbre binaire                     |
        | Le serpentin                        |
        | La promenade au hasard              |
        | Le fil d'Ariane                     |
        | Chasse et tue                       |
        | La tache qui pousse                 |
        | Les familles qui fusionnent         |
        | Le promeneur qui efface ses boucles |
        | Ligne par ligne                     |
        | La division                         |

  Règle: Une erreur réparée tout de suite est oubliée (moteur, sans navigateur)

    Plan du scénario: Avec « <méthode> », un mauvais mur annulé aussitôt ne compte pas
      Étant donné une partie de « À toi de jouer » avec la méthode « <méthode> », sur une grille 5 × 5
      Quand le journal de la partie suit la méthode sans erreur pendant 4 gestes
      Et le journal reçoit un mur cassé que la méthode ne demandait pas
      Et le journal reçoit aussitôt une annulation (« ↶ Annuler »)
      Et le journal de la partie suit la méthode sans erreur, jusqu'au bout
      Et le juge regarde la partie
      Alors le juge dit que tout est juste et fini

      Exemples:
        | méthode                     |
        | L'arbre binaire             |
        | Le fil d'Ariane             |
        | La tache qui pousse         |
        | Les familles qui fusionnent |
        | Ligne par ligne             |

    Scénario: Retoucher le mur qu'on vient de casser le remet, et l'erreur est oubliée aussi
      Étant donné une partie de « À toi de jouer » avec la méthode « Le serpentin », sur une grille 5 × 5
      Quand le journal de la partie suit la méthode sans erreur pendant 3 gestes
      Et le journal reçoit un mur cassé que la méthode ne demandait pas
      Et le journal reçoit aussitôt le même mur, refermé
      Et le journal de la partie suit la méthode sans erreur, jusqu'au bout
      Et le juge regarde la partie
      Alors le juge dit que tout est juste et fini

  Règle: Seule l'erreur sur laquelle j'ai continué à construire est signalée (moteur, sans navigateur)

    Plan du scénario: Avec « <méthode> », le juge s'arrête là où j'ai continué sur un état faux
      Étant donné une partie de « À toi de jouer » avec la méthode « <méthode> », sur une grille 5 × 5
      Quand le journal de la partie suit la méthode sans erreur pendant 4 gestes
      Et le journal reçoit un mur cassé que la méthode ne demandait pas
      Et le journal reçoit quand même 3 gestes de plus sur ce mur
      Et le juge regarde la partie
      Alors le juge s'arrête sur ce geste-là, et dit « Ensuite tu as continué 3 fois à partir de cet état faux : tout ce qui suit est construit dessus. »

      Exemples:
        | méthode                             |
        | L'arbre binaire                     |
        | Le serpentin                        |
        | Le fil d'Ariane                     |
        | Chasse et tue                       |
        | La tache qui pousse                 |
        | Les familles qui fusionnent         |
        | Le promeneur qui efface ses boucles |
        | Ligne par ligne                     |
        | La division                         |

    Scénario: Une erreur au tout dernier geste est signalée sans « ensuite »
      Étant donné une partie de « À toi de jouer » avec la méthode « L'arbre binaire », sur une grille 5 × 5
      Quand le journal de la partie suit la méthode sans erreur pendant 6 gestes
      Et le journal reçoit un mur cassé que la méthode ne demandait pas
      Et le juge regarde la partie
      Alors le juge s'arrête sur ce geste-là, et dit « Il fallait casser le mur »

  Règle: Le hasard, c'est le dé : pas de geste sans le lancer demandé (moteur, sans navigateur)

    Scénario: Casser un mur sans lancer la pièce de l'arbre binaire
      Étant donné une partie de « À toi de jouer » avec la méthode « L'arbre binaire », sur une grille 5 × 5
      Quand la partie arrive à un moment où la méthode demande un dé
      Et le journal reçoit un mur cassé sans que ce dé ait été lancé
      Et le juge regarde la partie
      Alors le juge signale un dé oublié : « sans lancer la pièce. Il fallait d'abord le lancer : c'est le hasard qui choisit. »

    Scénario: Avancer sans lancer le dé des directions du fil d'Ariane
      Étant donné une partie de « À toi de jouer » avec la méthode « Le fil d'Ariane », sur une grille 5 × 5
      Quand la partie arrive à un moment où la méthode demande un dé
      Et le journal reçoit un mur cassé sans que ce dé ait été lancé
      Et le juge regarde la partie
      Alors le juge signale un dé oublié : « sans lancer le dé des directions »

    Scénario: Relancer avant d'agir n'est pas une faute : c'est le dernier lancer qui compte
      Étant donné une partie de « À toi de jouer » avec la méthode « L'arbre binaire », sur une grille 5 × 5
      Quand la partie arrive à un moment où la méthode demande un dé
      Et le journal reçoit 3 lancers de suite de ce dé avant le geste
      Et le journal de la partie suit la méthode sans erreur, jusqu'au bout
      Et le juge regarde la partie
      Alors le juge dit que tout est juste et fini
      Et le juge n'a retenu pour ce geste que le dernier des lancers

  Règle: S'arrêter trop tôt n'est pas une erreur (moteur, sans navigateur)

    Scénario: Une partie juste mais pas finie
      Étant donné une partie de « À toi de jouer » avec la méthode « Chasse et tue », sur une grille 5 × 5
      Quand le journal de la partie suit la méthode sans erreur pendant 5 gestes
      Et le juge regarde la partie
      Alors le juge ne signale aucune erreur : c'est juste, mais pas fini
