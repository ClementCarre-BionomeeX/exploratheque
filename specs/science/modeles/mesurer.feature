# language: fr
# Rayon Faire de la science, planche « 📏 Mesurer et modéliser » — « Mesurer, c'est se tromper un peu » (livre « science/mesurer »).
# Code : rayons/science/livres/mesurer.js (les 10 pages et leurs applis), rayons/science/modeles/calculs.js (moyenne, médiane,
#        écart typique, chute, chiffres utiles), rayons/science/modeles/dessins.js (histogrammes), rayons/graphiques/lecture.js (❓ l'aide).

Fonctionnalité: Mesurer, c'est se tromper un peu : la moyenne, l'étalement, la barre d'erreur
  Cinq enfants mesurent le même crayon et ne trouvent pas le même nombre. Personne n'a triché : aucune mesure n'est
  parfaite. Le travail du savant, c'est de savoir de combien il se trompe.

  Règle: Les calculs du livre : moyenne, médiane, étalement, chiffres utiles

    Scénario: Une mesure très loin des autres tire la moyenne, pas la médiane
      Alors la moyenne de « 1, 2, 3, 6 » vaut 3 et leur médiane 2,5
      Et la moyenne de « 1, 2, 3, 100 » vaut 26,5 et leur médiane 2,5

    Scénario: L'écart typique dit de combien les mesures s'étalent
      Alors l'écart typique de « 2, 4, 4, 4, 5, 5, 7, 9 » vaut 2,14

    Scénario: Les « vraies » valeurs du jeu, que les mesures cherchent
      Alors le crayon du jeu mesure en vrai 14,23 cm
      Et une balle lâchée de 2 m met 0,64 s à tomber

    Scénario: On garde le premier chiffre qui tremble, pas ceux d'après
      Alors pour des mesures qui s'étalent de 0,07 s, on garde 2 chiffres après la virgule
      Et pour des mesures qui s'étalent de 0,2 s, on garde 1 chiffre après la virgule
      Et pour des mesures qui s'étalent de 0,004 s, on garde 3 chiffres après la virgule

  @navigateur
  Règle: Les mesures ne tombent jamais toutes pareil

    Scénario: Cinq enfants, cinq mesures : l'explication n'arrive qu'après avoir regardé
      Étant donné le livre de science « Mesurer, c'est se tromper un peu » ouvert à la page « Cinq enfants, un crayon »
      Alors la page de gauche du livre cache encore : « Personne n'a triché ! »
      Quand je touche le bouton de la page de gauche « Montre-moi les cinq mesures »
      Alors je lis dans l'appli du livre : « Enfant 5 : »
      Et je lis dans la page de gauche du livre : « Personne n'a triché ! »

    Scénario: Vingt mesures forment un tas, et l'appli en donne la moyenne et l'écart typique
      Étant donné le livre de science « Mesurer, c'est se tromper un peu » ouvert à la page « Les mesures s'étalent »
      Quand je touche le bouton de la page de gauche « Montre-moi 20 mesures »
      Alors je lis dans l'appli du livre : « mesures 20 »
      Et je lis dans l'appli du livre : « écart typique »
      Et je lis dans la page de gauche du livre : « Les ronds forment un tas : beaucoup au milieu, peu sur les bords. »

    Scénario: L'aide « ❓ Comment lire ce graphique » est repliée, et explique l'histogramme quand je la déplie
      Étant donné le livre de science « Mesurer, c'est se tromper un peu » ouvert à la page « Les mesures s'étalent »
      Quand je déplie l'aide « ❓ Comment lire ce graphique » de l'appli
      Alors cette aide explique : « Chaque rond est une mesure. »
      Et cette aide explique : « plus la pile est haute, plus cette durée est sortie souvent »

    Scénario: Une erreur toujours dans le même sens ne se corrige pas avec la moyenne
      Étant donné le livre de science « Mesurer, c'est se tromper un peu » ouvert à la page « Les chronos à la main se trompent »
      Quand je touche le bouton de la page de gauche « Montre-moi 20 mesures de chaque »
      Alors je lis dans l'appli du livre : « vraie durée 0,64 s »
      Et je lis dans l'appli du livre : « Les retards de la main sont simulés (joue au feu vert pour utiliser les tiens). »
      Et je lis dans la page de gauche du livre : « En bas, tout le tas est décalé d'environ 0,2 s : la moyenne ne corrige rien ! »

  @navigateur
  Règle: La mesure bizarre : je la désigne, le livre explique

    Scénario: Je trouve la mesure bizarre
      Étant donné le livre de science « Mesurer, c'est se tromper un peu » ouvert à la page « Une mesure bizarre »
      Quand je touche dans l'appli le bouton « 1,15 s »
      Alors je lis dans l'appli du livre : « Bien vu ! 1,15 s, c'est beaucoup plus que les autres (de 0,54 à 0,71 s). »
      Et je lis dans l'appli du livre : « Moyenne avec elle : 0,68 s ; sans elle : 0,64 s. »

    Scénario: Si je me trompe de mesure, le livre montre la bonne et donne l'astuce
      Étant donné le livre de science « Mesurer, c'est se tromper un peu » ouvert à la page « Une mesure bizarre »
      Quand je touche dans l'appli le bouton « 0,63 s »
      Alors je lis dans l'appli du livre : « Ton soupçon : 0,63 s. Elle est dans le tas des autres (de 0,54 à 0,71 s). La bizarre était 1,15 s : la plus loin de toutes. »
      Et je lis dans l'appli du livre : « L'astuce : chercher la plus grande et la plus petite, et regarder laquelle est loin du tas. »

  @navigateur
  Règle: Écrire un résultat honnêtement : les bons chiffres, la barre d'erreur

    Scénario: Écrire tous les chiffres du chronomètre, c'est trop
      Étant donné le livre de science « Mesurer, c'est se tromper un peu » ouvert à la page « Combien de chiffres écrire ? »
      Quand je choisis la carte « 0,6342 s » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qu'un scientifique écrit : 0,63 s. »
      Et la règle rappelée après mon hypothèse est « On garde le premier chiffre qui tremble, pas ceux d'après »

    Scénario: L'exemple de la barre d'erreur : 40 mesures, une barre étroite, puis la vraie durée révélée
      Étant donné le livre de science « Mesurer, c'est se tromper un peu » ouvert à la page « La barre d'erreur »
      Quand je touche le bouton de la page de gauche « Montre-moi un exemple »
      Alors je lis dans l'appli du livre : « 40 mesures. »
      Et je lis dans l'appli du livre : « La vraie durée (0,639 s) »
