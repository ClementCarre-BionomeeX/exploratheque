# language: fr
# Rayon Villes — le livre « Tracer sans lever le crayon » (livre.html?l=villes/sans-lever).
# Code : rayons/villes/livres/sans-lever.js (les pages), rayons/villes/geo.js (les calculs), rayons/villes/jeu.js (relier au doigt, les films),
#        rayons/villes/carte.js (la carte), rayons/villes/donnees.js (les cartes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/villes-*.mjs, labyrinthes-commun.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Tracer sans lever le crayon
  Les sept ponts de Königsberg : on peut tracer un réseau sans lever le crayon seulement s'il a 0 ou 2 points impairs.

  Règle: Les sept ponts de Königsberg — je parie, puis j'essaie la promenade : c'est d'être coincé qui donne le résultat

    Scénario: Tant que je n'ai pas parié, la carte attend
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « Les sept ponts de Königsberg »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Et la carte montre 4 villes
      Et la carte montre 7 fils

    Scénario: Je pars, je passe les ponts un par un, et je finis coincé : il reste un pont
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « Les sept ponts de Königsberg »
      Quand je choisis la carte « C'est possible » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle dit « Hypothèse verrouillée. Essaie maintenant la promenade sur la carte. »
      Et les pastilles de la carte disent « Touche la ville de départ. »
      Et mon hypothèse est verrouillée et attend la fin de mon essai : « On regarde… »
      Quand je touche sur la carte, dans l'ordre, les villes « N, I, N, E »
      Alors les pastilles de la carte disent « 3 routes sur 7 »
      Et la carte montre 3 routes déjà tracées
      Quand je touche sur la carte, dans l'ordre, les villes « S, I, S »
      Alors la bulle dit « Coincé à S : il reste 1 route à parcourir, mais aucune ne part d'ici. Recommence avec ↺. »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : c'est possible. Tu as été coincé, comme tous les habitants. »
      Quand je touche l'outil « Recommencer » sous la carte
      Alors les pastilles de la carte disent « Touche la ville de départ. »
      Et la carte montre 0 route déjà tracée

  Règle: La maison — avec deux points impairs, on part de l'un et on arrive à l'autre

    Scénario: En partant d'un coin du bas, je trace les 8 routes sans lever le crayon
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « La règle d'Euler »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Et la ville « A » de la carte porte le nombre « 3 »
      Et la ville « E » de la carte porte le nombre « 2 »
      Quand je choisis la carte « Par un des deux coins du bas (3 routes) » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche sur la carte, dans l'ordre, les villes « A, B, C, D, A, C, E, D, B »
      Alors la bulle dit « Bravo ! Toutes les routes, une seule fois chacune, sans lever le crayon. »
      Et les pastilles de la carte disent « 8 routes sur 8 »
      Et la suite du texte « Il fallait partir d'un des deux coins du bas » est maintenant visible

    Scénario: En partant du toit, je finis coincé ; et on ne saute pas d'une ville à une autre sans route
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « La règle d'Euler »
      Quand je choisis la carte « Par le haut du toit (2 routes) » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche sur la carte, dans l'ordre, les villes « E, A »
      Alors la bulle dit « Pas de route libre entre E et A. »
      Quand je touche sur la carte la ville « E »
      Alors la bulle dit « Tu y es déjà ! »
      Quand je touche sur la carte, dans l'ordre, les villes « D, A, B, C, E »
      Alors la bulle dit « Coincé à E : il reste 3 routes à parcourir, mais aucune ne part d'ici. »
      Et la suite du texte « Il fallait partir d'un des deux coins du bas » est encore cachée

  Règle: Parie, puis essaie — sur chaque carte, je peux compter les routes de chaque ville avant de parier

    Scénario: « 🔢 Compter » écrit sur chaque ville combien de routes en partent, même avant mon hypothèse
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « Parie, puis essaie »
      Alors mon hypothèse me demande « La maison : peut-on tracer toutes les routes sans lever le crayon (chacune une seule fois) ? »
      Quand je touche l'outil « Compter » sous la carte
      Alors la ville « A » de la carte porte le nombre « 3 »
      Et la ville « C » de la carte porte le nombre « 4 »
      Et la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Et l'outil « Recommencer » sous la carte n'est pas proposé

    Scénario: Je change de carte : la croix a 4 points impairs, et l'hypothèse porte sur elle
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « Parie, puis essaie »
      Quand je touche « La croix »
      Alors mon hypothèse me demande « La croix : peut-on tracer toutes les routes sans lever le crayon (chacune une seule fois) ? »
      Quand je choisis la carte « C'est impossible » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « 4 points impairs »
      Quand je touche sur la carte, dans l'ordre, les villes « B, A, C »
      Alors la bulle dit « Coincé à C : il reste 2 routes à parcourir, mais aucune ne part d'ici. »

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « La règle d'Euler » : je parie « Par un des deux coins du bas (3 routes) », et c'est ce qui arrive
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « La règle d'Euler »
      Alors mon hypothèse me demande « Par où faut-il commencer pour tracer la maison sans lever le crayon ? »
      Et la suite du texte « Vérifie : trace la maison en partant du point que tu as choisi. » est encore cachée
      Quand je choisis la carte « Par un des deux coins du bas (3 routes) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Par un des deux coins du bas (3 routes). C'est bien ce qui se passe ! Les nombres : 3 et 3 en bas, 4 et 4 au milieu, 2 au toit. Deux points impairs : on part de l'un, on arrive à l'autre. »
      Et la suite du texte « Vérifie : trace la maison en partant du point que tu as choisi. » est maintenant visible

    Scénario: Page « La règle d'Euler » : je parie « Par le haut du toit (2 routes) », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « La règle d'Euler »
      Alors mon hypothèse me demande « Par où faut-il commencer pour tracer la maison sans lever le crayon ? »
      Et la suite du texte « Vérifie : trace la maison en partant du point que tu as choisi. » est encore cachée
      Quand je choisis la carte « Par le haut du toit (2 routes) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Par le haut du toit (2 routes). La règle d'Euler dit : Par un des deux coins du bas (3 routes). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Les nombres : 3 et 3 en bas, 4 et 4 au milieu, 2 au toit. »
      Et la suite du texte « Vérifie : trace la maison en partant du point que tu as choisi. » est maintenant visible

    Scénario: Page « Parie, puis essaie » : je parie « C'est possible », et c'est ce qui arrive
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « Parie, puis essaie »
      Alors mon hypothèse me demande « La maison : peut-on tracer toutes les routes sans lever le crayon (chacune une seule fois) ? »
      Et le bouton « Montre-moi un trajet » du texte est encore caché
      Quand je choisis la carte « C'est possible » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : C'est possible. C'est bien ce qui se passe ! 2 points impairs : c'est possible, en partant de l'un et en arrivant à l'autre. Vérifie en traçant, ou demande un trajet. »
      Et le bouton « Montre-moi un trajet » du texte est maintenant visible

    Scénario: Page « Parie, puis essaie » : je parie « C'est impossible », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « Parie, puis essaie »
      Alors mon hypothèse me demande « La maison : peut-on tracer toutes les routes sans lever le crayon (chacune une seule fois) ? »
      Et le bouton « Montre-moi un trajet » du texte est encore caché
      Quand je choisis la carte « C'est impossible » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : C'est impossible. La règle d'Euler dit : C'est possible. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. 2 points impairs : c'est possible, en partant de l'un et en arrivant à l'autre. »
      Et le bouton « Montre-moi un trajet » du texte est maintenant visible

    Scénario: Page « Jamais un seul point impair » : je parie « Non, jamais », et c'est ce qui arrive
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « Jamais un seul point impair »
      Alors mon hypothèse me demande « Peut-on dessiner un réseau qui a exactement un point impair ? »
      Et la suite du texte « Jamais 1, ni 3 ! Additionne les nombres de routes de tous les points. » est encore cachée
      Quand je choisis la carte « Non, jamais » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Non, jamais. C'est bien ce qui se passe ! Le nombre de points impairs est toujours pair : 0, 2, 4… L'explication est juste en dessous. (Tu peux essayer dans l'atelier : tu n'y arriveras jamais !) »
      Et la suite du texte « Jamais 1, ni 3 ! Additionne les nombres de routes de tous les points. » est maintenant visible

    Scénario: Page « Jamais un seul point impair » : je parie « Oui, en cherchant bien », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Tracer sans lever le crayon » ouvert à la page « Jamais un seul point impair »
      Alors mon hypothèse me demande « Peut-on dessiner un réseau qui a exactement un point impair ? »
      Et la suite du texte « Jamais 1, ni 3 ! Additionne les nombres de routes de tous les points. » est encore cachée
      Quand je choisis la carte « Oui, en cherchant bien » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, en cherchant bien. Ce qui est vrai : Non, jamais. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Le nombre de points impairs est toujours pair : 0, 2, 4… L'explication est juste en dessous. »
      Et la suite du texte « Jamais 1, ni 3 ! Additionne les nombres de routes de tous les points. » est maintenant visible
