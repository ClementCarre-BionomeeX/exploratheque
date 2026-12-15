# language: fr
# Planche « 🧠 Comment pense un ordinateur » (rayon Les robots) — le labo de logique.
# Code : rayons/robots/logique/moteur.js (la simulation), niveaux.js (l'arbre), verifier.js (le juge),
#        bibliotheque.js (les boîtes de l'enfant), solutions.js (les montages de référence, jamais montrés).

Fonctionnalité: Le labo de logique, des portes aux registres
  Pour comprendre comment pense un ordinateur, l'enfant pose des portes sur un plan de travail,
  tire des fils et fait battre l'horloge. Chaque niveau réussi devient une boîte qu'il réutilise
  dans les niveaux d'après, jusqu'au processeur.

  Plan du scénario: Chaque porte de base suit sa table de vérité
    Étant donné une porte <porte> seule sur le plan, branchée entre les interrupteurs et la lampe
    Quand j'essaie toutes les positions des interrupteurs, dans l'ordre 0-0, 0-1, 1-0, 1-1
    Alors la lampe donne <lampe>

    Exemples:
      | porte       | lampe   |
      | NON         | 1 0     |
      | ET          | 0 0 0 1 |
      | OU          | 0 1 1 1 |
      | NON-ET      | 1 1 1 0 |
      | NON-OU      | 1 0 0 0 |
      | OU exclusif | 0 1 1 0 |

  Scénario: Une porte NON branchée sur elle-même n'arrête jamais de changer
    Étant donné une porte NON dont la sortie revient sur sa propre entrée
    Quand je laisse le circuit se stabiliser
    Alors le circuit oscille : il ne se stabilise jamais

  Scénario: La bascule RS se souvient quand on relâche tout
    Étant donné le montage de référence du niveau « La bascule RS »
    Quand j'appuie sur M puis je relâche tout
    Alors la lampe Q vaut 1
    Quand j'appuie sur E puis je relâche tout
    Alors la lampe Q vaut 0

  Scénario: La bascule D ne prend sa photo qu'au moment où l'horloge monte
    Étant donné le montage de référence du niveau « La bascule D (au tic) »
    Et un tic avec D à 0
    Quand je mets D à 1 sans toucher l'horloge
    Alors la lampe Q vaut 0
    Quand l'horloge monte
    Alors la lampe Q vaut 1
    Quand je remets D à 0 pendant que l'horloge reste en haut
    Alors la lampe Q vaut 1

  Scénario: Le registre de 4 bits ne range D qu'au tic, et seulement si C vaut 1
    Étant donné le montage de référence du niveau « Le registre de 4 bits »
    Quand au tic les entrées valent D = 9, C = 1
    Alors la lampe Q vaut 9
    Quand au tic les entrées valent D = 5, C = 0
    Alors la lampe Q vaut 9
    Quand au tic les entrées valent D = 12, C = 1
    Alors la lampe Q vaut 12

  Scénario: Le juge dit ce qui ne va pas, sans jamais donner le montage
    Étant donné le niveau « Un ET fait de NON-ET »
    Quand je branche une seule porte NON-ET entre A, B et S
    Et je demande au juge de vérifier
    Alors le juge refuse le montage
    Et le juge dit « Avec A = 0, B = 0, S vaut 1 mais devrait valoir 0. »

  Scénario: Un niveau « seulement des NON-ET » refuse les autres portes
    Étant donné le niveau « Un NON fait de NON-ET »
    Quand je branche une porte NON entre A et S
    Et je demande au juge de vérifier
    Alors le juge refuse le montage
    Et le juge dit « Dans ce niveau, on n'a droit qu'aux portes NON-ET. Enlève : NON. »

  Scénario: Un bon montage est accepté
    Étant donné le niveau « Un NON fait de NON-ET »
    Quand je branche une porte NON-ET avec A sur ses deux entrées et sa sortie sur S
    Et je demande au juge de vérifier
    Alors le juge accepte le montage
    Et le juge dit « Toutes les lignes de la table sont justes ! »

  Scénario: Un niveau réussi ouvre les suivants et donne sa boîte
    Étant donné une bibliothèque toute neuve
    Alors le niveau « Le OU exclusif » est fermé 🔒
    Quand je réussis tous les niveaux avant « Le OU exclusif » avec les montages de référence
    Alors le niveau « Le OU exclusif » est ouvert
    Quand je réussis le niveau « Le OU exclusif » avec le montage de référence
    Alors la boîte « OU-X » est rangée dans ma bibliothèque

  Scénario: En mode libre, ce que je n'ai pas fabriqué arrive en boîtes d'usine scellées
    Étant donné une bibliothèque toute neuve
    Quand je passe en mode libre, tout débloqué
    Alors tous les niveaux sont ouverts
    Et la boîte « UAL » est une boîte d'usine scellée 🔒
