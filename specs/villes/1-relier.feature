# language: fr
# Rayon Villes — le livre « Relier toutes les villes » (livre.html?l=villes/relier).
# Code : rayons/villes/livres/relier.js (les pages), rayons/villes/geo.js (les calculs), rayons/villes/jeu.js (relier au doigt, les films),
#        rayons/villes/carte.js (la carte), rayons/villes/donnees.js (les cartes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/villes-*.mjs, labyrinthes-commun.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Relier toutes les villes
  Relier toutes les villes par des fils de téléphone, avec le moins de fils possible : fils = villes − 1.

  Règle: À toi, le moins de fils — d'abord mon hypothèse, puis mon essai sur la carte : c'est mon réseau qui donne le résultat

    Scénario: Tant que je n'ai pas parié, la carte attend et ne se laisse pas relier
      Étant donné le livre « Relier toutes les villes » ouvert à la page « À toi : le moins de fils »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Et la carte montre 7 villes
      Et l'outil « J'ai fini » sous la carte n'est pas proposé
      Quand je relie sur la carte les villes « A–B »
      Alors la carte montre 0 fil

    Scénario: Mon pari verrouillé, « J'ai fini » me dit en combien de morceaux est encore mon pays
      Étant donné le livre « Relier toutes les villes » ouvert à la page « À toi : le moins de fils »
      Quand j'écris « 6 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Hypothèse verrouillée. À toi de vérifier : relie les 7 villes avec le moins de fils possible, puis ✔ J'ai fini. »
      Et mon hypothèse est verrouillée et attend la fin de mon essai : « On regarde… »
      Quand je relie sur la carte les villes « A–B, B–C »
      Alors la carte montre 2 fils
      Et les pastilles de la carte disent « 2 fils »
      Et les pastilles de la carte disent « 5 morceaux »
      Et les pastilles de la carte disent « pas de boucle »
      Quand je touche l'outil « J'ai fini » sous la carte
      Alors la bulle du livre dit « Pas encore tout relié : ton pays est en 5 morceaux (5 couleurs). Ajoute un fil entre deux couleurs différentes. »
      Et mon hypothèse est verrouillée et attend la fin de mon essai : « On regarde… »

    Scénario: Tout relié mais avec une boucle : les fils de la boucle sont rouges, et un fil est de trop
      Étant donné le livre « Relier toutes les villes » ouvert à la page « À toi : le moins de fils »
      Quand j'écris « 7 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je relie sur la carte les villes « A–B, B–C, C–D, D–G, G–F, F–E, A–F »
      Alors la carte montre 7 fils, dont 6 en rouge
      Et les pastilles de la carte disent « tout est relié »
      Et les pastilles de la carte disent « il y a une boucle »
      Quand je touche l'outil « J'ai fini » sous la carte
      Alors la bulle du livre dit « Tout est relié ! Mais il y a une boucle (les fils rouges) : un de ces fils est de trop. Tu as 7 fils, on peut faire avec moins. »
      Et la suite du texte « 6 fils pour 7 villes » est encore cachée

    Scénario: J'enlève le fil de trop en le touchant : 6 fils pour 7 villes, et la comparaison arrive enfin
      Étant donné le livre « Relier toutes les villes » ouvert à la page « À toi : le moins de fils »
      Quand j'écris « 7 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je relie sur la carte les villes « A–B, B–C, C–D, D–G, G–F, F–E, A–F »
      Et je touche sur la carte le fil « A–F »
      Alors la carte montre 6 fils, dont 0 en rouge
      Quand je touche l'outil « J'ai fini » sous la carte
      Alors la bulle du livre dit « Tout est relié avec 6 fils, sans boucle. Impossible de faire mieux. »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : 7 fils. Le résultat : 6 fils. »
      Et la comparaison de mon hypothèse dit « Ton réseau le montre : 7 villes, 6 fils, sans boucle. »
      Et la suite du texte « 6 fils pour 7 villes » est maintenant visible

    Scénario: Mon réseau et mon pari verrouillé sont gardés : en rouvrant le livre pendant l'essai, je continue sans reparier
      Étant donné le livre « Relier toutes les villes » ouvert à la page « À toi : le moins de fils »
      Quand j'écris « 6 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je relie sur la carte les villes « A–B, B–C, C–D »
      Et je touche l'outil « J'ai fini » sous la carte
      Et je recharge la page
      Et je tourne les pages jusqu'à « À toi : le moins de fils »
      Alors mon hypothèse reste verrouillée sur « 6 fils », sans rien de modifiable
      Et mon hypothèse est verrouillée et attend la fin de mon essai : « On regarde… »
      Et la carte montre 3 fils
      Quand je relie sur la carte les villes « D–G, G–F, F–E »
      Et je touche l'outil « J'ai fini » sous la carte
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6 fils. Le résultat : 6 fils. Pile la bonne valeur ! »
      Quand je recharge la page
      Et je tourne les pages jusqu'à « À toi : le moins de fils »
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6 fils. Le résultat : 6 fils. Pile la bonne valeur ! »

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Règle 1 : tout est relié » : je parie « 1 », et c'est ce qui arrive
      Étant donné le livre « Relier toutes les villes » ouvert à la page « Règle 1 : tout est relié »
      Alors mon hypothèse demande « Combien de fils faut-il ajouter, au moins, pour que tout soit relié ? »
      Et le bouton « Remontre-moi le pays coupé » du texte est encore caché
      Quand j'écris « 1 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 fil. Le résultat : 1 fil. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi le pays coupé » du texte est maintenant visible

    Scénario: Page « Règle 1 : tout est relié » : je parie « 3 », et la comparaison m'explique l'écart
      Étant donné le livre « Relier toutes les villes » ouvert à la page « Règle 1 : tout est relié »
      Alors mon hypothèse demande « Combien de fils faut-il ajouter, au moins, pour que tout soit relié ? »
      Et le bouton « Remontre-moi le pays coupé » du texte est encore caché
      Quand j'écris « 3 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 3 fils. Le résultat : 1 fil. Il y a 2 fils d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Remontre-moi le pays coupé » du texte est maintenant visible

    Scénario: Page « Règle 2 : pas de boucle » : je parie « Tout reste relié », et c'est ce qui arrive
      Étant donné le livre « Relier toutes les villes » ouvert à la page « Règle 2 : pas de boucle »
      Alors mon hypothèse demande « Si on coupe un des fils rouges, que se passe-t-il ? »
      Et le bouton « Remontre-moi la boucle » du texte est encore caché
      Quand je choisis la carte « Tout reste relié » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Tout reste relié. C'est bien ce qui se passe ! Quel que soit le fil rouge coupé, ses deux villes restent reliées par le reste de la boucle. »
      Et le bouton « Remontre-moi la boucle » du texte est maintenant visible

    Scénario: Page « Règle 2 : pas de boucle » : je parie « Le pays est coupé en deux », et la comparaison m'explique l'écart
      Étant donné le livre « Relier toutes les villes » ouvert à la page « Règle 2 : pas de boucle »
      Alors mon hypothèse demande « Si on coupe un des fils rouges, que se passe-t-il ? »
      Et le bouton « Remontre-moi la boucle » du texte est encore caché
      Quand je choisis la carte « Le pays est coupé en deux » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le pays est coupé en deux. Ce qui se passe : Tout reste relié. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Quel que soit le fil rouge coupé, ses deux villes restent reliées par le reste de la boucle. »
      Et le bouton « Remontre-moi la boucle » du texte est maintenant visible

    Scénario: Page « Parie : et pour 10 villes ? » : je parie « 9 fils », et c'est ce qui arrive
      Étant donné le livre « Relier toutes les villes » ouvert à la page « Parie : et pour 10 villes ? »
      Alors mon hypothèse demande « Combien de fils y aura-t-il à la fin ? »
      Et le bouton « Remontre-moi trois réseaux au hasard » du texte est encore caché
      Quand je choisis la carte « 9 fils » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 9 fils. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi trois réseaux au hasard » du texte est maintenant visible

    Scénario: Page « Parie : et pour 10 villes ? » : je parie « 5 fils », et la comparaison m'explique l'écart
      Étant donné le livre « Relier toutes les villes » ouvert à la page « Parie : et pour 10 villes ? »
      Alors mon hypothèse demande « Combien de fils y aura-t-il à la fin ? »
      Et le bouton « Remontre-moi trois réseaux au hasard » du texte est encore caché
      Quand je choisis la carte « 5 fils » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 5 fils. Ce qu'on trouve : 9 fils. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi trois réseaux au hasard » du texte est maintenant visible
