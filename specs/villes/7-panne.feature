# language: fr
# Rayon Villes — le livre « Le réseau qui résiste à une panne » (livre.html?l=villes/panne).
# Code : rayons/villes/livres/panne.js (les pages), rayons/villes/geo.js (les calculs), rayons/villes/jeu.js (relier au doigt, les films),
#        rayons/villes/carte.js (la carte), rayons/villes/donnees.js (les cartes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/villes-*.mjs, labyrinthes-commun.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le réseau qui résiste à une panne
  Un réseau sans boucle casse au premier fil coupé. Avec des boucles, il résiste à une panne.

  Règle: Le saboteur — après mon hypothèse, je coupe un fil en le touchant et je vois quelles villes perdent le contact

    Scénario: Tant que je n'ai pas parié, le saboteur ne coupe rien
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Le saboteur »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Et la carte montre 6 fils
      Quand je touche sur la carte le fil « A–B »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »

    Scénario: Dans un réseau sans boucle, chaque fil coupé isole des villes ; retoucher le fil le répare
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Le saboteur »
      Quand j'écris « 6 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors les pastilles de la carte disent « 6 fils indispensables »
      Quand je touche sur la carte le fil « A–B »
      Alors les pastilles de la carte disent « 2 villes coupées ! »
      Et la carte montre 2 villes en gris, coupées du reste
      Quand je touche sur la carte le fil « A–B »
      Alors les pastilles de la carte disent « 6 fils indispensables »
      Et la carte montre 0 ville en gris, coupée du reste

  Règle: Défi, résister à n'importe quelle coupure — j'ajoute des fils, et « ✔ Vérifier » essaie toutes les coupures puis compare au moins cher

    Scénario: Le réseau le plus court ne résiste à rien : ses 6 fils sont indispensables
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Défi : résister à n'importe quelle coupure »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Quand j'écris « 7 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 7 fils. Le résultat : 7 fils. »
      Et les pastilles de la carte disent « 6 fils indispensables »
      Et la carte montre 6 fils en orange (indispensables)
      Quand je touche l'outil « Vérifier » sous la carte
      Alors la bulle dit « J'ai essayé de couper chaque fil, un à la fois. Si on coupe »
      Et la bulle dit « des villes sont coupées. Il reste 6 fils indispensables (en orange). »

    Scénario: Deux fils de plus ferment une grande boucle : le réseau résiste, mais il n'est pas le moins cher
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Défi : résister à n'importe quelle coupure »
      Quand j'écris « 7 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je relie sur la carte les villes « C–G, D–E »
      Alors les pastilles de la carte disent « 8 fils »
      Et les pastilles de la carte disent « 0 fil indispensable »
      Quand je touche l'outil « Vérifier » sous la carte
      Alors la bulle dit « J'ai essayé toutes les coupures : ton réseau résiste à tout, bravo ! »
      Et la bulle dit « j'ai trouvé un réseau solide de 27,4 km. Tu peux faire mieux ! »

    Scénario: J'enlève le fil B–E devenu inutile : 7 fils, 27,4 km, le moins cher possible ; et le saboteur n'y peut plus rien
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Défi : résister à n'importe quelle coupure »
      Quand j'écris « 7 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je relie sur la carte les villes « C–G, D–E, B–E »
      Alors les pastilles de la carte disent « 7 fils »
      Quand je touche l'outil « Vérifier » sous la carte
      Alors la bulle dit « J'ai essayé toutes les coupures : ton réseau résiste à tout ! Et avec 27,4 km, c'est le moins cher possible : j'ai essayé tous les réseaux. »
      Quand je touche l'outil « Saboteur » sous la carte
      Et je touche sur la carte le fil « A–B »
      Alors les pastilles de la carte disent « Tout le monde a encore le courant »
      Et la carte montre 0 ville en gris, coupée du reste

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Le saboteur » : je parie « 6 », et c'est ce qui arrive
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Le saboteur »
      Alors mon hypothèse me demande « Parmi les 6 fils, combien, coupés un seul à la fois, casseraient le pays en morceaux ? »
      Et la suite du texte « Vérifie : touche un fil pour le couper. Touche la carte ailleurs (ou le même fil) pour » est encore cachée
      Quand j'écris « 6 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6 fils. Le résultat : 6 fils. Pile la bonne valeur ! Les 6 ! Sans boucle, entre deux villes il n'y a qu'un seul chemin : si on coupe un de ses fils, c'est fini. Le saboteur te le montre. »
      Et la suite du texte « Vérifie : touche un fil pour le couper. Touche la carte ailleurs (ou le même fil) pour » est maintenant visible

    Scénario: Page « Le saboteur » : je parie « 3 », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Le saboteur »
      Alors mon hypothèse me demande « Parmi les 6 fils, combien, coupés un seul à la fois, casseraient le pays en morceaux ? »
      Et la suite du texte « Vérifie : touche un fil pour le couper. Touche la carte ailleurs (ou le même fil) pour » est encore cachée
      Quand j'écris « 3 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 3 fils. Le résultat : 6 fils. Il y a 3 fils d'écart : le résultat est plus grand que ce que tu pensais. Les 6 ! Sans boucle, entre deux villes il n'y a qu'un seul chemin : si on coupe un de ses fils, c'est fini. »
      Et la suite du texte « Vérifie : touche un fil pour le couper. Touche la carte ailleurs (ou le même fil) pour » est maintenant visible

    Scénario: Page « Une boucle, c'est un chemin de secours » : je parie « 3 », et c'est ce qui arrive
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Une boucle, c'est un chemin de secours »
      Alors mon hypothèse me demande « Avec le fil D–E en plus, combien de fils resteront indispensables (orange) ? »
      Quand j'écris « 3 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 3 fils. Le résultat : 3 fils. Pile la bonne valeur ! Suis le chemin de D à E dans l'ancien réseau : avec le fil bleu, il forme une boucle. Ces fils-là deviennent remplaçables ; les autres restent orange. »

    Scénario: Page « Une boucle, c'est un chemin de secours » : je parie « 4 », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Une boucle, c'est un chemin de secours »
      Alors mon hypothèse me demande « Avec le fil D–E en plus, combien de fils resteront indispensables (orange) ? »
      Quand j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 4 fils. Le résultat : 3 fils. Il y a 1 fil d'écart : le résultat est plus petit que ce que tu pensais. Suis le chemin de D à E dans l'ancien réseau : avec le fil bleu, il forme une boucle. »

    Scénario: Page « Les points faibles » : je parie « 1 », et c'est ce qui arrive
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Les points faibles »
      Alors mon hypothèse me demande « Combien de villes, si elles tombent en panne (une à la fois), couperaient d'autres villes ? »
      Et la suite du texte « Vérifie : touche une ville pour la mettre en panne, ou un fil pour le couper. » est encore cachée
      Quand j'écris « 1 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 ville. Le résultat : 1 ville. Pile la bonne valeur ! C'est E : les deux boucles du réseau passent par elle. Si E s'éteint, ses 5 fils s'arrêtent, et F et G sont coupées des autres. »
      Et la suite du texte « Vérifie : touche une ville pour la mettre en panne, ou un fil pour le couper. » est maintenant visible

    Scénario: Page « Les points faibles » : je parie « 0 », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Les points faibles »
      Alors mon hypothèse me demande « Combien de villes, si elles tombent en panne (une à la fois), couperaient d'autres villes ? »
      Et la suite du texte « Vérifie : touche une ville pour la mettre en panne, ou un fil pour le couper. » est encore cachée
      Quand j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0 ville. Le résultat : 1 ville. Il y a 1 ville d'écart : le résultat est plus grand que ce que tu pensais. C'est E : les deux boucles du réseau passent par elle. Si E s'éteint, ses 5 fils s'arrêtent, et F et G sont coupées des autres. »
      Et la suite du texte « Vérifie : touche une ville pour la mettre en panne, ou un fil pour le couper. » est maintenant visible

    Scénario: Page « Défi : résister à n'importe quelle coupure » : je parie « 7 », et c'est ce qui arrive
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Défi : résister à n'importe quelle coupure »
      Alors mon hypothèse me demande « Avant de construire : combien de fils faut-il, au moins, pour que les 7 villes résistent à n'importe quel fil coupé ? »
      Quand j'écris « 7 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 7 fils. Le résultat : 7 fils. Pile la bonne valeur ! Une ville qui n'a qu'un fil est coupée dès qu'on coupe ce fil : chaque ville a besoin de 2 fils au moins. 7 villes × 2 bouts de fil, et chaque fil a 2 bouts : 7 fils au moins. »

    Scénario: Page « Défi : résister à n'importe quelle coupure » : je parie « 12 », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Défi : résister à n'importe quelle coupure »
      Alors mon hypothèse me demande « Avant de construire : combien de fils faut-il, au moins, pour que les 7 villes résistent à n'importe quel fil coupé ? »
      Quand j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12 fils. Le résultat : 7 fils. Il y a 5 fils d'écart : le résultat est plus petit que ce que tu pensais. Une ville qui n'a qu'un fil est coupée dès qu'on coupe ce fil : chaque ville a besoin de 2 fils au moins. »

    Scénario: Page « Simple, mais pas parfaite » : je parie « Moins de 31,5 km », et c'est ce qui arrive
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Simple, mais pas parfaite »
      Alors mon hypothèse me demande « En essayant tous les réseaux solides possibles, le meilleur fera… »
      Et le bouton « Le réseau de la méthode simple » du texte est encore caché
      Quand je choisis la carte « Moins de 31,5 km » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Moins de 31,5 km. C'est bien ce qui se passe ! Le vrai meilleur fait 27,4 km : une grande boucle, qui n'utilise pas tous les fils du réseau le plus court. »
      Et le bouton « Le réseau de la méthode simple » du texte est maintenant visible

    Scénario: Page « Simple, mais pas parfaite » : je parie « Pareil : 31,5 km », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Simple, mais pas parfaite »
      Alors mon hypothèse me demande « En essayant tous les réseaux solides possibles, le meilleur fera… »
      Et le bouton « Le réseau de la méthode simple » du texte est encore caché
      Quand je choisis la carte « Pareil : 31,5 km » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Pareil : 31,5 km. En essayant tout : Moins de 31,5 km. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Le vrai meilleur fait 27,4 km : une grande boucle, qui n'utilise pas tous les fils du réseau le plus court. »
      Et le bouton « Le réseau de la méthode simple » du texte est maintenant visible

    Scénario: Page « Variante : une ville en panne » : je parie « Oui, toujours », et c'est ce qui arrive
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Variante : une ville en panne »
      Alors mon hypothèse me demande « Un réseau qui résiste à n'importe quelle ville en panne résiste-t-il aussi à n'importe quel fil coupé ? »
      Et la suite du texte « À toi : ajoute et enlève des fils jusqu'à ce qu'il n'y ait plus aucune ville orange. » est encore cachée
      Quand je choisis la carte « Oui, toujours » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, toujours. C'est bien ce qui se passe ! Couper un fil, c'est comme éteindre une de ses villes, mais en gardant ses autres fils : c'est moins grave. Si le réseau survit à la ville éteinte, il survit au fil coupé. »
      Et la suite du texte « À toi : ajoute et enlève des fils jusqu'à ce qu'il n'y ait plus aucune ville orange. » est maintenant visible

    Scénario: Page « Variante : une ville en panne » : je parie « Pas toujours », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le réseau qui résiste à une panne » ouvert à la page « Variante : une ville en panne »
      Alors mon hypothèse me demande « Un réseau qui résiste à n'importe quelle ville en panne résiste-t-il aussi à n'importe quel fil coupé ? »
      Et la suite du texte « À toi : ajoute et enlève des fils jusqu'à ce qu'il n'y ait plus aucune ville orange. » est encore cachée
      Quand je choisis la carte « Pas toujours » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Pas toujours. Ce qui est vrai : Oui, toujours. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Couper un fil, c'est comme éteindre une de ses villes, mais en gardant ses autres fils : c'est moins grave. »
      Et la suite du texte « À toi : ajoute et enlève des fils jusqu'à ce qu'il n'y ait plus aucune ville orange. » est maintenant visible
