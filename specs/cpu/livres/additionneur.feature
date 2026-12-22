# language: fr
# Livre « L'additionneur » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/additionneur.js (la retenue qui voyage, au ralenti), logique/niveaux.js
#        (demi-add, add-complet, add4, add8), logique/plan.js (option ralenti), logique/jeu.js.

Fonctionnalité: Des portes qui font une addition posée
  Une colonne de l'addition, c'est un OU exclusif pour le chiffre et un ET pour la retenue.
  À la file, les colonnes additionnent des nombres : la retenue voyage de colonne en colonne.

  Règle: Les additionneurs du livre (moteur, sans navigateur)

    Scénario: Une colonne : 1 + 1 = 10, et 1 + 1 + 1 = 11
      Étant donné le montage de référence du niveau « Le demi-additionneur »
      Quand les entrées valent A = 1, B = 1
      Alors les lampes valent S = 0, Rs = 1
      Étant donné le montage de référence du niveau « L'additionneur complet »
      Quand les entrées valent A = 1, B = 1, Re = 1
      Alors les lampes valent S = 1, Rs = 1

    Scénario: Quatre colonnes : 7 + 1 = 8, et 15 + 1 fait le tour avec une retenue
      Étant donné le montage de référence du niveau « L'additionneur de 4 bits »
      Quand les entrées valent A = 7, B = 1, Re = 0
      Alors les lampes valent S = 8, Rs = 0
      Quand les entrées valent A = 15, B = 1, Re = 0
      Alors les lampes valent S = 0, Rs = 1

    Scénario: Huit colonnes : 200 + 100 ne tient pas dans un octet
      Étant donné le montage de référence du niveau « L'additionneur de 8 bits »
      Quand les entrées valent A = 200, B = 100, Re = 0
      Alors les lampes valent S = 44, Rs = 1

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | Le demi-additionneur | DEMI-ADD | Toutes les lignes de la table sont justes ! |
        | L'additionneur complet | ADD-1 | Toutes les lignes de la table sont justes ! |
        | L'additionneur de 4 bits | ADD-4 | Toutes les lignes de la table sont justes ! |
        | L'additionneur de 8 bits | ADD-8 | Les 3 000 cas essayés (dont les plus piégeux) sont justes ! |

  @navigateur
  Règle: Dans le livre

    Scénario: Le demi-additionneur réussi devient la boîte DEMI-ADD
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le demi-additionneur » sont réussis avec les montages de référence
      Et le livre « L'additionneur » ouvert à la page « Le demi-additionneur »
      Alors la réserve du plan propose « ⚖️ OU-X »
      Quand le montage de référence du niveau « Le demi-additionneur » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et la boîte « DEMI-ADD » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte DEMI-ADD est prête. Un OU exclusif pour le chiffre, un ET pour la retenue : additionner, c'est de la logique ! » dans la page de gauche

    Scénario: L'additionneur de 8 bits : trop de lignes pour toutes les essayer, le juge prend les plus piégeuses
      Étant donné une bibliothèque du labo où les niveaux d'avant « L'additionneur de 8 bits » sont réussis avec les montages de référence
      Et le livre « L'additionneur » ouvert à la page « L'additionneur de 8 bits »
      Quand le montage de référence du niveau « L'additionneur de 8 bits » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : sur les 3000 cas qu'il va essayer, combien ton montage va-t-il en réussir ? »
      Et mon hypothèse rappelle « 131 072 lignes en tout : trop pour toutes les essayer ; il prend les plus piégeuses. »
      Quand j'écris « 3000 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Les 3 000 cas essayés (dont les plus piégeux) sont justes ! »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 3 000 lignes. Le résultat : 3 000 lignes. Pile la bonne valeur ! »

    Scénario: La retenue qui voyage : 7 + 1 prend plusieurs temps de porte
      Étant donné le livre « L'additionneur » ouvert à la page « La retenue qui voyage »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Les 4 colonnes calculent en même temps : 1 seul »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 temps de porte. Le résultat : 4 temps de porte. »
      Et la comparaison de mon hypothèse dit « La retenue a traversé les colonnes une par une : chaque colonne attend la précédente. »
      Et la règle rappelée sous la comparaison dit « la colonne des 2 ne connaît sa retenue qu'après la colonne des 1, et ainsi de suite. »
      Et je lis « ✅ Calme après 4 temps de porte. Résultat : 8. » dans l'appli
      Et je lis « ✅ Tu as vu la retenue voyager : il a fallu plusieurs temps de porte avant que tout soit calme. » dans la page de gauche
