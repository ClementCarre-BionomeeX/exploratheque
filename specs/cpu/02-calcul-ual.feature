# language: fr
# Planche « 🧠 Comment pense un ordinateur » — l'étage du calcul (livres Additionneur, Soustraction, Opérations, UAL).
# Code : rayons/robots/logique/niveaux.js (ualAttendu), solutions.js, moteur.js.

Fonctionnalité: L'unité de calcul (UAL) et l'accumulateur
  Avec ses additionneurs, son soustracteur, ses ET et OU bit à bit et son sélecteur, l'enfant monte
  l'UAL : elle fait quatre opérations sur deux octets, choisies par OP, et allume le drapeau Z quand
  le résultat vaut 0. L'accumulateur ACC garde un nombre et calcule avec lui, au tic.

  Plan du scénario: L'UAL de référence calcule les quatre opérations sur des octets
    Étant donné le montage de référence du niveau « L'UAL (unité de calcul) »
    Quand les entrées valent A = <A>, B = <B>, OP = <OP>
    Alors les lampes valent S = <S>, Z = <Z>, Rs = <Rs>

    Exemples:
      | A   | B   | OP | S   | Z | Rs | ce que ça montre                                              |
      | 25  | 17  | 0  | 42  | 0 | 0  | une addition                                                  |
      | 200 | 100 | 0  | 44  | 0 | 1  | 300 ne tient pas dans un octet : il reste 44 et une retenue   |
      | 9   | 9   | 1  | 0   | 1 | 1  | 9 − 9 = 0 : le drapeau zéro s'allume                          |
      | 3   | 5   | 1  | 254 | 0 | 0  | 3 − 5 fait le tour des octets (254), sans retenue             |
      | 12  | 10  | 2  | 8   | 0 | 0  | ET bit à bit : 1100 ET 1010 = 1000                             |
      | 12  | 10  | 3  | 14  | 0 | 0  | OU bit à bit : 1100 OU 1010 = 1110                             |

  Scénario: L'accumulateur prend un nombre, puis calcule avec ce qu'il garde
    Étant donné le montage de référence du niveau « L'accumulateur »
    Quand au tic les entrées valent N = 30, P = 1, E = 1, OP = 0
    Alors les lampes valent ACC = 30, Z = 0
    Quand au tic les entrées valent N = 12, P = 0, E = 1, OP = 0
    Alors les lampes valent ACC = 42, Z = 0
    Quand au tic les entrées valent N = 99, P = 0, E = 0, OP = 0
    Alors les lampes valent ACC = 42, Z = 0
    Quand au tic les entrées valent N = 42, P = 0, E = 1, OP = 1
    Alors les lampes valent ACC = 0, Z = 1

  Scénario: Le juge de l'UAL refuse une UAL qui ne sait qu'additionner
    Étant donné le niveau « L'UAL (unité de calcul) »
    Quand je branche seulement mon additionneur de 8 bits entre A, B et S
    Et je demande au juge de vérifier
    Alors le juge refuse le montage
