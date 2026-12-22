# language: fr
# Rayon Probabilités avec des cartes — le paquet de 52 cartes et ses calculs.
# Code : rayons/cartes/jeu.js (le paquet, les conditions, compter), commun/outils.js (simplifier, pourcent).
# (Ces scénarios vérifient les nombres que les livres annoncent ; les gestes des livres sont parcourus par tests/cartes-parcours.cjs.)

Fonctionnalité: Les probabilités avec un paquet de 52 cartes
  Les cartes sont rangées en grille : 4 familles × 13 valeurs. Une chance, c'est « cas favorables sur cas possibles ».
  « Et », « ou », « sauf », « je sais déjà que… », et tirer deux cartes sans les remettre.

  Contexte:
    Étant donné un paquet de 52 cartes

  Scénario: Le paquet
    Alors il y a 13 cartes de chaque famille
    Et il y a 12 figures et 4 rois

  Plan du scénario: Une condition, puis sa chance
    Quand je compte les cartes qui sont <condition>
    Alors j'en trouve <nombre>
    Et la chance est <fraction>, soit <pourcent>

    # « 0/1 » : aucune chance, ça n'arrive jamais.
    Exemples:
      | condition                   | nombre | fraction | pourcent |
      | un cœur                     | 13     | 1/4      | 25 %     |
      | un roi                      | 4      | 1/13     | 7,7 %    |
      | une figure                  | 12     | 3/13     | 23,1 %   |
      | un cœur ET une figure       | 3      | 3/52     | 5,8 %    |
      | un cœur OU une figure       | 22     | 11/26    | 42,3 %   |
      | une carte rouge OU une figure | 32   | 8/13     | 61,5 %   |
      | un cœur ET un pique         | 0      | 0/1      | 0 %      |

  Scénario: « Ou » ne compte pas deux fois les cartes communes
    Alors les cœurs OU les figures font 13 + 12 − 3 = 22 cartes

  Plan du scénario: Je sais déjà que…
    Quand je sais déjà que la carte est <sachant>
    Alors la chance qu'elle soit <quoi> est <fraction>

    # « 0/1 » : aucune chance, ça n'arrive jamais.
    Exemples:
      | sachant        | quoi        | fraction |
      | une figure     | un roi      | 1/3      |
      | une figure     | un cœur     | 1/4      |
      | une carte rouge | un cœur    | 1/2      |
      | un cœur        | un pique    | 0/1      |

  # Contrôle de calcul : on compte toutes les paires de cartes une à une, pour vérifier les nombres
  # écrits dans le livre « Deux cartes » (rayons/cartes/livres/deux-cartes.js).
  Scénario: Deux as d'affilée, avec ou sans remettre la première carte
    Alors tirer deux as sans remettre la première carte a une chance de 1/221
    Et tirer deux as en remettant la première carte a une chance de 1/169
