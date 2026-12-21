# language: fr
# Rayon Villes — le livre « Le moins de fil possible » (livre.html?l=villes/moins-de-fil).
# Code : rayons/villes/livres/moins-de-fil.js (les pages), rayons/villes/geo.js (les calculs), rayons/villes/jeu.js (relier au doigt, les films),
#        rayons/villes/carte.js (la carte), rayons/villes/donnees.js (les cartes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/villes-*.mjs, labyrinthes-commun.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le moins de fil possible
  Cette fois on compte les kilomètres : les familles (Kruskal) et la tache (Prim) trouvent le réseau le plus court.

  Règle: La règle mesure un fil entre deux points de la grille — largeur, hauteur, et le fil en travers

    Scénario: Avant mon hypothèse, la règle ne mesure rien
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Mesurer un fil »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Quand je touche le point (1 ; 1) de la grille de la carte
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »

    Scénario: Après mon hypothèse, la règle mesure la diagonale d'un carreau, puis les fils que je choisis
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Mesurer un fil »
      Quand je choisis la carte « Environ 1,4 km » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors les pastilles de la carte disent « 1 carreau en largeur »
      Et les pastilles de la carte disent « 1 carreau en hauteur »
      Et les pastilles de la carte disent « le fil : 1,4 km »
      Quand je touche le point (1 ; 1) de la grille de la carte
      Alors les pastilles de la carte disent « Touche un deuxième point de la grille… »
      Quand je touche le point (4 ; 5) de la grille de la carte
      Alors les pastilles de la carte disent « 3 carreaux en largeur »
      Et les pastilles de la carte disent « 4 carreaux en hauteur »
      Et les pastilles de la carte disent « le fil : 5,0 km »

  Règle: À toi, le réseau le plus court — je parie sur une idée, je relie, et « Est-ce le plus court ? » compare avec le vrai minimum

    Scénario: Tant que je n'ai pas parié, la carte attend
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « À toi : le réseau le plus court »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Et l'outil « Est-ce le plus court ? » sous la carte n'est pas proposé

    Scénario: « Est-ce le plus court ? » demande d'abord que tout soit relié, et « Faire l'échange » d'avoir d'abord demandé
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « À toi : le réseau le plus court »
      Quand je choisis la carte « Faire une chaîne qui passe par toutes les villes » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle dit « Hypothèse verrouillée. Relie les 7 villes en suivant ton idée, puis ✔ Est-ce le plus court ? »
      Quand je touche l'outil « Faire l'échange » sous la carte
      Alors la bulle dit « Appuie d'abord sur « Est-ce le plus court ? ». »
      Quand je touche l'outil « Est-ce le plus court ? » sous la carte
      Alors la bulle dit « D'abord, relie tout : ton pays est en 7 morceaux. »
      Et mon hypothèse est verrouillée et attend la fin de mon essai : « On regarde… »

    Scénario: Une boucle est refusée : le plus long fil de la boucle est de trop
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « À toi : le réseau le plus court »
      Quand je choisis la carte « Relier toutes les villes à celle du milieu » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je relie sur la carte les villes « B–E, A–B, F–G, E–F, A–D, B–C, A–E »
      Alors la carte montre 7 fils, dont 3 en rouge
      Quand je touche l'outil « Est-ce le plus court ? » sous la carte
      Alors la bulle dit « Il y a une boucle (en rouge) : un de ses fils est de trop. Enlève le plus long fil de la boucle, ça raccourcit forcément ! »

    Scénario: Ma chaîne relie tout mais n'est pas la plus courte : le livre me montre un échange, et d'échange en échange j'arrive au minimum
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « À toi : le réseau le plus court »
      Quand je choisis la carte « Faire une chaîne qui passe par toutes les villes » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je relie sur la carte les villes « A–B, B–C, C–D, D–E, E–F, F–G »
      Alors les pastilles de la carte disent « total : 27,5 km »
      Quand je touche l'outil « Est-ce le plus court ? » sous la carte
      Alors la bulle dit « Ton réseau fait 27,5 km. Le plus court fait 21,2 km. »
      Et la bulle dit « Un échange pour raccourcir : ajoute le fil bleu B–E »
      Et la comparaison de mon hypothèse dit « Ton réseau fait 27,5 km ; le plus court fait 21,2 km. »
      Et la suite du texte « Un échange : on ajoute un fil plus court (bleu) » est maintenant visible
      Quand je fais chaque échange que le livre propose, jusqu'à ce qu'il n'en propose plus
      Alors la bulle dit « Bravo ! 21,2 km : c'est le réseau le plus court possible. Personne ne peut faire mieux. »
      Et les pastilles de la carte disent « total : 21,2 km »
      Et la carte montre 6 fils, dont 0 en rouge

    Scénario: Les fils les plus courts d'abord, sans boucle : du premier coup le réseau le plus court
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « À toi : le réseau le plus court »
      Quand je choisis la carte « Prendre les fils les plus courts d'abord, en sautant ceux qui font une boucle » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je relie sur la carte les villes « B–E, A–B, F–G, E–F, A–D, B–C »
      Et je touche l'outil « Est-ce le plus court ? » sous la carte
      Alors la bulle dit « Bravo ! 21,2 km : c'est le réseau le plus court possible. Personne ne peut faire mieux. »
      Et la comparaison de mon hypothèse dit « Ton réseau fait 21,2 km ; le plus court fait 21,2 km. »
      Et la suite du texte « Tu as trouvé le réseau le plus court ! » est maintenant visible

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Mesurer un fil » : je parie « Environ 1,4 km », et c'est ce qui arrive
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Mesurer un fil »
      Alors mon hypothèse me demande « Un fil qui traverse un carreau en diagonale (d'un coin au coin opposé) mesure… »
      Et la suite du texte « Un fil qui traverse un carreau en diagonale mesure environ 1,4 km, pas 2 ! » est encore cachée
      Quand je choisis la carte « Environ 1,4 km » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Environ 1,4 km. C'est bien ce qui se passe ! »
      Et la suite du texte « Un fil qui traverse un carreau en diagonale mesure environ 1,4 km, pas 2 ! » est maintenant visible

    Scénario: Page « Mesurer un fil » : je parie « 1 km, comme un côté », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Mesurer un fil »
      Alors mon hypothèse me demande « Un fil qui traverse un carreau en diagonale (d'un coin au coin opposé) mesure… »
      Et la suite du texte « Un fil qui traverse un carreau en diagonale mesure environ 1,4 km, pas 2 ! » est encore cachée
      Quand je choisis la carte « 1 km, comme un côté » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 km, comme un côté. La règle mesure : Environ 1,4 km. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la suite du texte « Un fil qui traverse un carreau en diagonale mesure environ 1,4 km, pas 2 ! » est maintenant visible

    Scénario: Page « Bonus : le truc des carrés » : je parie « 10 », et c'est ce qui arrive
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Bonus : le truc des carrés »
      Alors mon hypothèse me demande « Un fil fait 6 carreaux en largeur et 8 carreaux en hauteur. Combien mesure-t-il ? »
      Et la suite du texte « Essaie avec d'autres points : la ligne sous le titre fait le calcul. » est encore cachée
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10,0 km. Le résultat : 10,0 km. Pile la bonne valeur ! 6 × 6 = 36 et 8 × 8 = 64 ; 36 + 64 = 100, et 10 × 10 = 100 : le fil fait 10 km. C'est le triangle 3-4-5 agrandi deux fois ! »
      Et la suite du texte « Essaie avec d'autres points : la ligne sous le titre fait le calcul. » est maintenant visible

    Scénario: Page « Bonus : le truc des carrés » : je parie « 14 », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Bonus : le truc des carrés »
      Alors mon hypothèse me demande « Un fil fait 6 carreaux en largeur et 8 carreaux en hauteur. Combien mesure-t-il ? »
      Et la suite du texte « Essaie avec d'autres points : la ligne sous le titre fait le calcul. » est encore cachée
      Quand j'écris « 14 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 14,0 km. Le résultat : 10,0 km. Il y a 4 km d'écart : le résultat est plus petit que ce que tu pensais. 6 × 6 = 36 et 8 × 8 = 64 ; 36 + 64 = 100, et 10 × 10 = 100 : le fil fait 10 km. C'est le triangle 3-4-5 agrandi deux fois ! »
      Et la suite du texte « Essaie avec d'autres points : la ligne sous le titre fait le calcul. » est maintenant visible

    Scénario: Page « Deux méthodes, un seul total » : je parie « Le même total de km », et c'est ce qui arrive
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Deux méthodes, un seul total »
      Alors mon hypothèse me demande « Sur une nouvelle carte de 8 villes, les familles (Kruskal) et la tache (Prim) trouveront… »
      Et le bouton « Montre-moi sur une autre carte » du texte est encore caché
      Quand je choisis la carte « Le même total de km » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le même total de km. C'est bien ce qui se passe ! »
      Et le bouton « Montre-moi sur une autre carte » du texte est maintenant visible

    Scénario: Page « Deux méthodes, un seul total » : je parie « Des totaux différents », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Deux méthodes, un seul total »
      Alors mon hypothèse me demande « Sur une nouvelle carte de 8 villes, les familles (Kruskal) et la tache (Prim) trouveront… »
      Et le bouton « Montre-moi sur une autre carte » du texte est encore caché
      Quand je choisis la carte « Des totaux différents » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Des totaux différents. Sur la carte : Le même total de km. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Montre-moi sur une autre carte » du texte est maintenant visible

    Scénario: Page « Le truc de l'échange » : je parie « Le réseau le plus court (21,2 km) », et c'est ce qui arrive
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Le truc de l'échange »
      Alors mon hypothèse me demande « Ce réseau fait 26,6 km. On fait des échanges tant qu'il y en a un qui raccourcit. À la fin, on aura… »
      Et le bouton « Remontre-moi les échanges » du texte est encore caché
      Quand je choisis la carte « Le réseau le plus court (21,2 km) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le réseau le plus court (21,2 km). C'est bien ce qui se passe ! Tant que le réseau n'est pas le plus court, il oublie un fil court : il y a donc toujours un échange qui raccourcit. (Regarde le film sous la carte.) »
      Et le bouton « Remontre-moi les échanges » du texte est maintenant visible

    Scénario: Page « Le truc de l'échange » : je parie « Un réseau un peu plus long que le plus court », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le moins de fil possible » ouvert à la page « Le truc de l'échange »
      Alors mon hypothèse me demande « Ce réseau fait 26,6 km. On fait des échanges tant qu'il y en a un qui raccourcit. À la fin, on aura… »
      Et le bouton « Remontre-moi les échanges » du texte est encore caché
      Quand je choisis la carte « Un réseau un peu plus long que le plus court » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un réseau un peu plus long que le plus court. Après les échanges : Le réseau le plus court (21,2 km). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi les échanges » du texte est maintenant visible
