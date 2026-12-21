# language: fr
# Rayon Probabilités : les dés — le livre « Faire au moins… » (livre.html?l=probabilites/au-moins).
# Code : rayons/probabilites/livres/au-moins.js (les pages et l'escalier des chances), moteur/des.js (auMoins),
#        moteur/simulation.js (vérifier avec des lancers), moteur/hypothese-des.js.

@navigateur
Fonctionnalité: Faire au moins un nombre avec un ou deux dés
  « Au moins 5 », c'est 5 ou plus. L'escalier des chances a une marche par nombre à atteindre :
  chaque marche empile tous les résultats qui réussissent.

  Règle: Chaque marche de l'escalier compte tous les résultats à partir de son nombre

    Contexte:
      Étant donné le livre de dés « Faire au moins… » ouvert à la page « L'escalier des chances »

    Plan du scénario: Je touche une marche du D6
      Quand je touche la marche « <marche> » de l'escalier des chances
      Alors le résultat de l'escalier dit « Avec D6 : <cas> cas sur 6 → <chance> »
      Et la phrase sous l'escalier dit « <phrase> »
      Et la bulle du livre finit par dire « Au moins <marche> : <chance> »

      Exemples:
        | marche | cas | chance        | phrase                                                                 |
        | 5      | 2   | 1/3 ≈ 33,3 %  | Au moins 5 : on réussit avec 5 ou 6. On empile leurs cas : 1 + 1 = 2   |
        | 4      | 3   | 1/2 = 50 %    | Au moins 4 : on réussit avec 4, 5 ou 6. On empile leurs cas : 1 + 1 + 1 = 3 |
        | 1      | 6   | 1 = 100 %     | Au moins 1 : on réussit avec 1, 2, 3, 4, 5 ou 6.                       |

    Scénario: La dernière marche, « au moins 7 », est impossible
      Quand je touche la marche « 7 » de l'escalier des chances
      Alors la phrase sous l'escalier dit « Au moins 7 : aucun résultat n'atteint 7 (le plus grand possible est 6). C'est impossible : 0 %, la marche est vide. »
      Et le résultat de l'escalier dit « Avec D6 : 1 cas sur 6 »
      # (le réglage est resté sur « au moins 6 » : une marche impossible ne se choisit pas)

    Scénario: Je fais glisser le curseur « Au moins »
      Quand je glisse le curseur « Au moins » de l'escalier sur 2
      Alors le résultat de l'escalier dit « Avec D6 : 5 cas sur 6 → 5/6 ≈ 83,3 % »
      Et les colonnes 2, 3, 4, 5, 6 du graphique des lancers sont en vert

    Scénario: L'aide « Comment lire l'escalier »
      Quand je déplie l'aide « Comment lire l'escalier »
      Alors l'aide dépliée explique « Une marche par nombre à atteindre, écrit dessous. La marche « 4 » veut dire « au moins 4 ». »
      Et l'aide dépliée explique « La dernière marche, marquée ×, est vide »

  Règle: Je parie avant que l'escalier ne montre la chance

    Scénario: Au moins 15 sur un D20, plus ou moins qu'une chance sur trois ?
      Étant donné le livre de dés « Faire au moins… » ouvert à la page « Avec un D20 »
      Alors l'escalier des chances est voilé
      Et le bouton « Montre-moi au moins 15 sur un D20 » reste bloqué tant que je n'ai pas verrouillé mon hypothèse
      Quand je choisis la carte « Plus que 1 sur 3 » de mon hypothèse
      Et je choisis la raison « 15 est un grand nombre, c'est difficile »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Moins que 1 sur 3. Une surprise »
      Et l'explication de mon hypothèse dit « Au moins 15 sur un D20 : 3/10 = 30 %, un peu moins que 1 chance sur 3 (33,3 %). »
      Et la règle rappelée sous ma comparaison dit « Ici il en reste 6 sur 20. »
      Et l'escalier des chances n'est plus voilé
      Et le résultat de l'escalier dit « Avec D20 : 6 cas sur 20 → 3/10 = 30 % »

    Scénario: Au moins 8 avec deux D6, c'est moins d'une chance sur deux
      Étant donné le livre de dés « Faire au moins… » ouvert à la page « Avec deux dés »
      Quand je choisis la carte « Moins de la moitié » de mon hypothèse
      Et je choisis la raison « Le 7 ne compte plus : j'enlève ses 6 cas aux 21 cas »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et la règle rappelée sous ma comparaison dit « Ta raison était la bonne règle »
      Et le résultat de l'escalier dit « Avec 2D6 : 15 cas sur 36 → 5/12 ≈ 41,7 % »
      Et la page de gauche dit « Au moins 8 : 15 cas sur 36, 5/12 ≈ 41,7 %. C'est moins de la moitié ! »

    Scénario: Un D20 ou deux D6 pour faire au moins 10 ? Et pour au moins 5 ?
      Étant donné le livre de dés « Faire au moins… » ouvert à la page « Un D20 ou deux D6 ? »
      Quand je choisis la carte « Les deux D6 » de mon hypothèse
      Et je choisis la raison « Deux dés, c'est plus que un »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Le D20. Une surprise »
      Et l'explication de mon hypothèse dit « Au moins 10 : 11/20 = 55 % avec le D20, 1/6 ≈ 16,7 % avec deux D6. »
      Quand je touche « 2D6, au moins 5 »
      Alors le résultat de l'escalier dit « Avec 2D6 : 30 cas sur 36 → 5/6 ≈ 83,3 % »
      Quand je touche « D20, au moins 5 »
      Alors le résultat de l'escalier dit « Avec D20 : 16 cas sur 20 → 4/5 = 80 % »

  Règle: Le truc du contraire : réussir = 1 − rater

    Scénario: Au moins 3 avec deux D6 : on enlève la seule case ratée
      Étant donné le livre de dés « Faire au moins… » ouvert à la page « Le truc du contraire »
      Alors le résultat de l'escalier dit « Avec 2D6 : 35 cas sur 36 → 35/36 ≈ 97,2 % »
      Et la page de gauche dit « Chance de réussir = 1 − chance de rater. »

  Règle: Beaucoup de lancers tombent tout près de la chance calculée

    Scénario: 10 000 lancers de deux D6, combien de fois au moins 8 ?
      Étant donné le livre de dés « Faire au moins… » ouvert à la page « Vérifier avec des lancers »
      Alors mon hypothèse rappelle « La chance calculée : 5/12 ≈ 41,7 %. »
      Quand j'écris « 4150 » comme hypothèse
      Et je choisis la raison « Je prends 41,7 % de 10 000 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 4 150 fois. »
      Et la comparaison de mon hypothèse me trouve proche du résultat
      Et l'explication de mon hypothèse dit « La chance calculée (41,7 %) donnait environ 4 170 fois. »
      Et le compteur des lancers indique « 10 000 lancers »
      Et le bilan sous le graphique des lancers dit « chance exacte 41,7 % »
      Et la part des lancers qui font au moins 8 est entre 39 % et 44 %
