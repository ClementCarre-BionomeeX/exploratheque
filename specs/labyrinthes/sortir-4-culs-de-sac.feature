# language: fr
# Rayon Labyrinthes — le livre « Boucher les culs-de-sac » (livre.html?l=labyrinthes/culs-de-sac).
# Code : rayons/labyrinthes/livres/culs-de-sac.js (les pages et le jeu), rayons/labyrinthes/chemins/chercheurs.js (les méthodes de recherche),
#        rayons/labyrinthes/chemins/vue.js (l'appli, le lecteur pas à pas), chemins/labyrinthes.js (les labyrinthes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Boucher les culs-de-sac
  On bouche les culs-de-sac, encore et encore : dans un labyrinthe parfait, il ne reste que le chemin.

  Règle: À toi de jouer — je bouche les culs-de-sac, et seulement eux

    Scénario: Je bouche tous les culs-de-sac : il ne reste que le chemin
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « À toi de boucher »
      Quand je bouche les culs-de-sac un par un, jusqu'au dernier
      Alors la bulle dit « Plus aucun cul-de-sac ! »
      Et la bulle dit que j'ai bouché autant de cases que j'en ai touché
      Et la bulle dit « Il reste exactement le chemin : »
      Et la réussite « boucher » du livre est gardée

    Scénario: Chaque case bouchée est comptée
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « À toi de boucher »
      Quand je bouche 1 cul-de-sac
      Alors la bulle dit « Bouchée ! Encore »

    Scénario: On ne bouche jamais la maison ni le fromage
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « À toi de boucher »
      Quand je touche la maison 🏠 du labyrinthe
      Alors la bulle dit « On ne bouche jamais 🏠 ni 🧀 : ce sont les deux bouts du chemin ! »

    Scénario: Une case qui a encore deux sorties n'est pas un cul-de-sac
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « À toi de boucher »
      Quand je touche une case du chemin, qui a encore deux sorties
      Alors la bulle dit « a encore 2 sorties pas bouchées : ce n'est pas un cul-de-sac. Elle est peut-être sur le chemin ! »

    Scénario: Une case déjà bouchée ne se rebouche pas
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « À toi de boucher »
      Quand je bouche 2 culs-de-sac
      Et je retouche une case déjà bouchée
      Alors la bulle dit « Cette case est déjà bouchée. »

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Tout d'un seul coup » : je parie « 15 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « Tout d'un seul coup »
      Alors mon hypothèse me demande « Tout d'un coup, combien de tours faudra-t-il pour boucher tous les culs-de-sac ? »
      Et le bouton « Remontre-moi, tout d'un coup » du texte est encore caché
      Quand j'écris « 15 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 15 tours. Le résultat : 15 tours. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi, tout d'un coup » du texte est maintenant visible

    Scénario: Page « Tout d'un seul coup » : je parie « 33 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « Tout d'un seul coup »
      Alors mon hypothèse me demande « Tout d'un coup, combien de tours faudra-t-il pour boucher tous les culs-de-sac ? »
      Et le bouton « Remontre-moi, tout d'un coup » du texte est encore caché
      Quand j'écris « 33 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 33 tours. Le résultat : 15 tours. Il y a 18 tours d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Remontre-moi, tout d'un coup » du texte est maintenant visible

    Scénario: Page « Pas à pas » : je parie « 29 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « Pas à pas »
      Alors mon hypothèse me demande « Quand il n'y aura plus aucun cul-de-sac, combien de cases resteront pas bouchées ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. À chaque étape, on bouche le premier cul-de-sac dans l'ordre » est encore cachée
      Quand j'écris « 29 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 29 cases. Le résultat : 29 cases. Pile la bonne valeur ! Ce qui reste, c'est le chemin de 🏠 à 🧀 (avec 🏠 et 🧀). »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. À chaque étape, on bouche le premier cul-de-sac dans l'ordre » est maintenant visible

    Scénario: Page « Pas à pas » : je parie « 2 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « Pas à pas »
      Alors mon hypothèse me demande « Quand il n'y aura plus aucun cul-de-sac, combien de cases resteront pas bouchées ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. À chaque étape, on bouche le premier cul-de-sac dans l'ordre » est encore cachée
      Quand j'écris « 2 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2 cases. Le résultat : 29 cases. Il y a 27 cases d'écart : le résultat est plus grand que ce que tu pensais. Ce qui reste, c'est le chemin de 🏠 à 🧀 (avec 🏠 et 🧀). »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. À chaque étape, on bouche le premier cul-de-sac dans l'ordre » est maintenant visible

    Scénario: Page « Pourquoi il ne reste que le chemin » : je parie « Presque tout le labyrinthe, avec ses boucles », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « Pourquoi il ne reste que le chemin »
      Alors mon hypothèse me demande « On bouche les culs-de-sac d'un labyrinthe tressé 8 × 8. Que restera-t-il à la fin ? »
      Et le bouton « Remontre-moi dans un labyrinthe tressé » du texte est encore caché
      Quand je choisis la carte « Presque tout le labyrinthe, avec ses boucles » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Presque tout le labyrinthe, avec ses boucles. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi dans un labyrinthe tressé » du texte est maintenant visible

    Scénario: Page « Pourquoi il ne reste que le chemin » : je parie « Seulement le chemin », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Boucher les culs-de-sac » ouvert à la page « Pourquoi il ne reste que le chemin »
      Alors mon hypothèse me demande « On bouche les culs-de-sac d'un labyrinthe tressé 8 × 8. Que restera-t-il à la fin ? »
      Et le bouton « Remontre-moi dans un labyrinthe tressé » du texte est encore caché
      Quand je choisis la carte « Seulement le chemin » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Seulement le chemin. Ce qui se passe : Presque tout le labyrinthe, avec ses boucles. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi dans un labyrinthe tressé » du texte est maintenant visible
