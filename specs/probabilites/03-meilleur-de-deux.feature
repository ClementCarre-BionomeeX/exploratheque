# language: fr
# Rayon Probabilités : les dés — le livre « Le meilleur de deux dés » (livre.html?l=probabilites/meilleur-de-deux).
# Code : rayons/probabilites/livres/meilleur-de-deux.js, moteur/grille.js (la grille du dé gardé),
#        moteur/comparateur.js (« les trois côte à côte »), moteur/simulation.js, moteur/hypothese-des.js.

@navigateur
Fonctionnalité: Garder le meilleur (ou le pire) de deux dés
  Avec l'avantage, je lance deux dés pareils et je garde le plus grand ; avec le désavantage, le plus petit.
  La grille écrit dans chaque case le dé gardé.

  Règle: Avec le meilleur de deux D6, le 6 sort le plus souvent

    Scénario: Je parie sur le 6, l'appli lance 100 fois
      Étant donné le livre de dés « Le meilleur de deux dés » ouvert à la page « Garder le meilleur »
      Alors les contours pointillés du graphique des lancers sont voilés
      Quand j'écris « 6 » comme hypothèse
      Et je choisis la raison « Il suffit qu'un seul des deux dés fasse ce nombre-là »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Pile la bonne valeur ! »
      Et l'explication de mon hypothèse dit « Le 6 sort 11/36 ≈ 30,6 % du temps : il suffit qu'un des deux dés fasse 6. »
      Et le compteur des lancers indique « 100 lancers »

    Scénario: Combien de cases gardent un 6 ? « 6 + 6 » compte deux fois la case du coin
      Étant donné le livre de dés « Le meilleur de deux dés » ouvert à la page « La grille du meilleur »
      Quand j'écris « 12 » comme hypothèse
      Et je choisis la raison « Une ligne et une colonne : 6 + 6 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12. Le résultat : 11. Il y a 1 d'écart »
      Et la règle rappelée sous ma comparaison dit « Presque ! La case « 6 et 6 » est à la fois dans la ligne et dans la colonne »
      Et 11 cases de la grille des deux dés sont entourées
      Quand je touche, dans la grille des deux dés, la case de la ligne 1 et de la colonne 1
      Alors 1 case de la grille des deux dés est entourée
      Et la bulle du livre finit par dire « 1 : 1 case sur 36 → 1/36 ≈ 2,8 % »

  Règle: Au D20, l'avantage double presque la chance du 20, et le désavantage est son miroir

    Scénario: Le 20 avec l'avantage
      Étant donné le livre de dés « Le meilleur de deux dés » ouvert à la page « Avantage au D20 »
      Quand je choisis la carte « 20 fois plus » de mon hypothèse
      Et je choisis la raison « On garde toujours le meilleur, donc souvent 20 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Presque 2 fois plus. Une surprise »
      Et l'explication de mon hypothèse dit « Avec l'avantage, le 20 sort 39/400 ≈ 9,8 % du temps, contre 1/20 = 5 % avec un seul dé. »
      Et la grille des deux dés a 400 cases
      Et 39 cases de la grille des deux dés sont entourées
      Quand je touche « Montre-moi « au moins 11 » »
      Alors 300 cases de la grille des deux dés sont entourées
      Et le tableau « les trois côte à côte » dit « au moins 11 »
      Et le tableau « les trois côte à côte » dit « 3/4 = 75 % »

    Scénario: Je passe moi-même au pire de deux D20
      Étant donné le livre de dés « Le meilleur de deux dés » ouvert à la page « Le désavantage »
      Alors l'appli de droite dit « Tous les cas (400) : dans chaque case, le plus petit des deux dés »
      Quand je choisis « Le meilleur de 2 » pour « On garde »
      Alors l'appli de droite dit « Tous les cas (400) : dans chaque case, le plus grand des deux dés »
      Quand je touche « Montre-moi le pire de deux D20 »
      Alors 100 cases de la grille des deux dés sont entourées
      Et le tableau « les trois côte à côte » dit « 1/4 = 25 % »

    Scénario: L'astuce du rectangle : les cases ratées forment un carré de 10 × 10
      Étant donné le livre de dés « Le meilleur de deux dés » ouvert à la page « L'astuce du rectangle »
      Alors 100 cases de la grille des deux dés sont entourées
      Et le tableau « les trois côte à côte » dit « rater (10 ou moins) »

  Règle: Les lancers remplissent les contours

    Scénario: 10 000 lancers de deux D20 en gardant le meilleur
      Étant donné le livre de dés « Le meilleur de deux dés » ouvert à la page « Vérifier avec des lancers »
      Quand je touche « Lancer 10 000 fois »
      Alors le compteur des lancers indique « 10 000 lancers »
      Et chaque barre pleine du graphique des lancers est à moins de 2 points de pourcentage de son contour pointillé
      Et la bulle du livre finit par dire « 10 000 lancers : écart »
      Quand je touche « 4 courses »
      Alors le graphique des lancers montre 4 courses
