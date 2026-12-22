# language: fr
# Livre « La vie et la flèche du temps » (planche 🔥 Les lois de la chaleur) : le corps rejette en chaleur ce qu'il mange,
# rester rangé en faisant descendre l'énergie, les plantes et les recycleurs, le film des billes passé à l'envers.
# Code : rayons/energie/livres/vie-entropie.js (pageFilm : un film fabriqué avec un hasard fixe, puis rembobiné),
#        rayons/energie/particules.js (boiteDeux), rayons/energie/calculs.js (boite), commun/hypothese.js.

@navigateur
Fonctionnalité: La vie et la flèche du temps
  Les êtres vivants mangent de l'énergie de bonne qualité et rendent de la chaleur tiède : c'est ce qui les garde rangés.

  Règle: Page « Ton corps chauffe la pièce » : 100 watts toute une journée

    Scénario: Avant mon hypothèse, le calcul n'est pas montré
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « Ton corps chauffe la pièce »
      Alors l'appli de l'énergie n'affiche pas encore « chaleur par jour »
      Et mon hypothèse rappelle « 1 watt = 1 joule par seconde. Une journée : 86 400 secondes. »
      Et le nombre de mon hypothèse est « 10 000 joules »
      Et la page de gauche renvoie vers le livre « Énergie et puissance » par le lien « Énergie et puissance »

    Scénario: J'écris 8 640 000 joules : pile
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « Ton corps chauffe la pièce »
      Quand j'écris « 8640000 » comme hypothèse
      Et je choisis la raison « 100 × 86 400 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 8,6 millions de joules. Le résultat : 8,6 millions de joules. Pile la bonne valeur ! »
      Et l'appli de l'énergie affiche « chaleur par jour » : « 8,6 millions de J »
      Et je lis « 100 joules chaque seconde, pendant 86 400 secondes : 8,6 millions de J de chaleur par jour. Presque exactement ce qu'un adulte mange en un jour, environ 8,4 millions de J [source] ! » dans la page de gauche

    Scénario: Je touche le repère « un million » : au repos, on ne dépense presque rien ?
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « Ton corps chauffe la pièce »
      Quand je touche le bouton « un million »
      Et je choisis la raison « Au repos, on ne dépense presque rien »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 million de joules. Le résultat : 8,6 millions de joules. Le résultat est 9 fois plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Même au repos, ton corps travaille sans arrêt : cœur, poumons, cerveau, température. »

  Règle: Page « Rester rangé » : pourquoi manger tous les jours

    Scénario: Je verrouille « Parce que le corps la change en chaleur tiède, qui ne peut plus servir »
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « Rester rangé »
      Quand je choisis la carte « Parce que le corps la change en chaleur tiède, qui ne peut plus servir » de mon hypothèse
      Et je choisis la raison « L'énergie se garde, mais sa qualité baisse »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Parce que le corps la change en chaleur tiède, qui ne peut plus servir. C'est bien ce qui se passe ! »
      Et je lis « Ton entropie reste basse… mais celle de la pièce autour de toi grandit, encore plus. » dans la page de gauche

    Scénario: Je pense que le corps détruit l'énergie, « parce qu'on a faim »
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « Rester rangé »
      Quand je choisis la carte « Parce que le corps détruit l'énergie » de mon hypothèse
      Et je choisis la raison « Parce qu'on a faim »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Parce que le corps détruit l'énergie. Ce qui se passe : Parce que le corps la change en chaleur tiède, qui ne peut plus servir. »
      Et la règle rappelée sous la comparaison dit « La faim est le signal ! La raison derrière, c'est que l'énergie mangée est devenue chaleur. »

  Règle: Page « Les plantes et les recycleurs » : le tas de compost est plus chaud que l'air

    Scénario: La chaîne de la vie, du Soleil à la chaleur tiède
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « Les plantes et les recycleurs »
      Alors je lis « ☀️ lumière (très bonne qualité) → 🌿 plantes → 🐛 animaux → 🍄 recycleurs → ♨️ chaleur tiède » dans l'appli
      Et la page de gauche renvoie vers le livre « La neige marine » par le lien « La neige marine »
      Et la page de gauche renvoie vers le livre « Les recycleurs de la forêt » par le lien « Les recycleurs de la forêt »

    Scénario: Je verrouille « Plus chaud »
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « Les plantes et les recycleurs »
      Quand je choisis la carte « Plus chaud » de mon hypothèse
      Et je choisis la raison « Les recycleurs rendent de la chaleur en mangeant, comme nous »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plus chaud. C'est bien ce qui se passe ! »
      Et je lis « Un tas de compost est plus chaud que l'air : en mangeant les feuilles mortes, les recycleurs font descendre leur énergie chimique, et la rendent en chaleur. » dans la page de gauche

    Scénario: Je pense « Plus froid », parce que c'est humide
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « Les plantes et les recycleurs »
      Quand je choisis la carte « Plus froid » de mon hypothèse
      Et je choisis la raison « C'est humide, donc froid »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plus froid. Ce qui se passe : Plus chaud. »
      Et la règle rappelée sous la comparaison dit « Humide, oui, mais plein de petits êtres vivants qui travaillent et chauffent. »

  Règle: Page « La flèche du temps » : un film de billes passé à l'envers

    Scénario: Le film passe tout seul, avant mon hypothèse : 24 billes mélangées finissent toutes à gauche
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « La flèche du temps »
      Alors la boîte de l'appli contient 24 billes
      Et le bouton « 🎬 Passer le film » de l'appli peut être touché
      Et l'appli de l'énergie finit par afficher pour « à gauche » un nombre supérieur à 23
      Et l'appli de l'énergie affiche « à droite » : « 0 »
      Et l'appli de l'énergie affiche « échanges » : « 0 »
      Et je lis « Le compteur d'échanges ne bouge pas : c'est un film qu'on regarde, pas une expérience en direct. » dans l'appli

    Scénario: « 🎬 Passer le film » le remet au début : les billes sont de nouveau mélangées
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « La flèche du temps »
      Alors l'appli de l'énergie finit par afficher pour « à gauche » un nombre supérieur à 23
      Quand je touche le bouton « 🎬 Passer le film » de l'appli
      Alors l'appli de l'énergie affiche pour « à droite » un nombre entre 6 et 18
      Et dans la boîte, « à gauche » et « à droite » font ensemble 24 billes
      Et l'appli de l'énergie finit par afficher pour « à gauche » un nombre supérieur à 23

    Scénario: Je verrouille « À l'envers »
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « La flèche du temps »
      Quand je choisis la carte « À l'envers » de mon hypothèse
      Et je choisis la raison « Les billes se rangent toutes d'un côté : c'est ultra improbable »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : À l'envers. C'est bien ce qui se passe ! »
      Et je lis « Le film passait à l'envers : on a filmé des billes qui se mélangent, puis on l'a rembobiné. » dans la page de gauche
      Et je lis « C'est peut-être ça, la flèche du temps : le sens dans lequel l'entropie grandit. » dans la page de gauche

    Scénario: Je pense « À l'endroit » : on ne peut pas savoir ?
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « La flèche du temps »
      Quand je choisis la carte « À l'endroit » de mon hypothèse
      Et je choisis la raison « On ne peut pas savoir, chaque bille bouge au hasard »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : À l'endroit. Ce qui se passe : À l'envers. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « Pour une seule bille, c'est vrai ! Mais pour 24 billes qui finissent toutes du même côté, on peut parier sans risque. »

  Règle: Page « Ce qu'il faut retenir »

    Scénario: « Montre-moi le film des billes » le repasse
      Étant donné le livre « La vie et la flèche du temps » ouvert à la page « Ce qu'il faut retenir »
      Alors l'appli de l'énergie finit par afficher pour « à gauche » un nombre supérieur à 23
      Quand je touche le bouton « Montre-moi le film des billes » de la page de gauche
      Alors l'appli de l'énergie affiche pour « à droite » un nombre entre 6 et 18
      Et l'appli de l'énergie finit par afficher pour « à gauche » un nombre supérieur à 23
      Et la page de gauche renvoie vers le livre « Le zéro absolu » par le lien « zéro absolu »
