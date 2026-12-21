# language: fr
# Rayon Faire de la science, planche « 📏 Mesurer et modéliser » — « Quand l'intuition se trompe » (livre « science/intuitions »).
# Code : rayons/science/livres/intuitions.js (les 10 pages et leurs applis), rayons/science/modeles/calculs.js (chute avec l'air,
#        ficelle, détecteur, tournoi), commun/hypothese.js (la boîte « Mon hypothèse »).

Fonctionnalité: Quand l'intuition se trompe : parier d'abord, regarder ensuite
  Des casse-tête célèbres où la première idée est souvent fausse. Je parie avant de voir, et une surprise n'est jamais
  une faute : « c'est comme ça qu'on apprend quelque chose de nouveau ».

  Règle: Les calculs derrière les surprises

    Scénario: Fer ou bois, lâchés de 10 m : presque ensemble
      Alors lâchées de 10 m dans l'air, la boule de fer met 1,43 s et la boule de bois 1,44 s

    Scénario: La ficelle : 62,8 cm de plus, autour de la Terre comme autour d'un gobelet
      Alors écarter de 10 cm une ficelle autour de la Terre demande 62,8 cm de ficelle en plus
      Et écarter de 10 cm une ficelle autour d'un gobelet demande 62,8 cm de ficelle en plus

    Scénario: Le détecteur de scarabées dorés : la plupart des bips viennent des normaux
      Alors sur 1 000 scarabées dont 1 sur 100 est doré, le détecteur bipe 108 fois, dont 9 fois pour un vrai doré
      Et la chance qu'un scarabée qui bipe soit doré est alors inférieure à 1 sur 10
      Et sur 1 000 scarabées dont 1 sur 50 est doré, le détecteur bipe 116 fois, dont 18 fois pour un vrai doré

    Scénario: Les champions d'une manche avaient aussi de la chance
      Alors les 5 champions de la manche 1 du tournoi font en moyenne moins bien à la manche 2

  @navigateur
  Règle: Ce qui tombe : trois paris

    Scénario: Lourd ou léger : la surprise est une chance d'apprendre
      Étant donné le livre de science « Quand l'intuition se trompe » ouvert à la page « Lourd ou léger ? »
      Quand je choisis la carte « Le fer arrive bien avant » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Presque ensemble. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée après mon hypothèse est « Sans l'air, tout tombe à la même vitesse »
      Et je lis dans la page de gauche du livre : « Presque ensemble ! Avec notre simulation : fer 1,43 s, bois 1,44 s. »

    Scénario: Les deux pierres attachées : les deux réponses se défendent, c'est l'idée de départ qui est fausse
      Étant donné le livre de science « Quand l'intuition se trompe » ouvert à la page « Les deux pierres attachées »
      Quand je choisis la carte « Moins vite que 8 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Elle se défend très bien… et l'autre réponse aussi ! »
      Et la comparaison de mon hypothèse dit « c'est l'idée de départ, « plus lourd = plus rapide », qui est fausse. C'est le raisonnement de Galilée. »

    Scénario: La feuille et le livre : le livre d'abord
      Étant donné le livre de science « Quand l'intuition se trompe » ouvert à la page « La feuille et le livre »
      Quand je choisis la carte « Le livre d'abord » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et la règle rappelée après mon hypothèse est « L'air freine la feuille, large et légère »

  @navigateur
  Règle: Calculer et compter : la ficelle, les scarabées dorés, les champions

    Scénario: La ficelle autour de la Terre : moins d'un mètre
      Étant donné le livre de science « Quand l'intuition se trompe » ouvert à la page « La ficelle autour de la Terre »
      Quand je choisis la carte « Moins d'un mètre » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! 6,28 × 10 cm = 62,8 cm, quelle que soit la taille du rond. »
      Et je lis dans la page de gauche du livre : « Seulement 62,8 cm ! Et c'est pareil pour un gobelet ou une table : essaie. »

    Scénario: Les scarabées dorés : « 9 sur 10 » est le piège
      Étant donné le livre de science « Quand l'intuition se trompe » ouvert à la page « Les scarabées dorés »
      Quand je choisis la carte « Environ 9 sur 10 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Moins de 1 sur 10. »
      Et la comparaison de mon hypothèse dit « Le compte avec les jetons (« Étape suivante ») va montrer pourquoi : environ 9 dorés sur 108 bips. »
      Et la règle rappelée après mon hypothèse est « Les dorés sont si rares que la plupart des bips viennent des normaux »

    Scénario: Les champions du premier tour : la chance ne se répète pas
      Étant donné le livre de science « Quand l'intuition se trompe » ouvert à la page « Les champions du premier tour »
      Quand je choisis la carte « Mieux » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Moins bien. »
      Et la règle rappelée après mon hypothèse est « Ils ont aussi eu de la chance aux dés, et elle ne se répète pas »
      Et je lis dans la page de gauche du livre : « Moins bien, presque toujours ! Pas parce qu'ils ont pris la grosse tête »

    Scénario: À toi de compter : une autre prairie, et le calcul détaillé quand j'ai juste
      Étant donné le livre de science « Quand l'intuition se trompe » ouvert à la page « À toi de compter »
      Quand j'écris « 116 » dans le 1er champ de l'appli
      Et j'écris « 18 » dans le 2e champ de l'appli
      Et je touche dans l'appli le bouton « 🔒 Vérifier mon calcul »
      Alors je lis dans l'appli du livre : « 🎉 Exact ! Le calcul : 1 000 ÷ 50 = 20 dorés, dont 9 sur 10 bipent : 18. Les 980 normaux : 1 sur 10 bipe, ça fait 98. »
      Et je lis dans l'appli du livre : « Plus de dorés dans la prairie… et le bip devient plus fiable. »
