# language: fr
# Rayon Labyrinthes — le livre « Le labyrinthe à un seul chemin » (livre.html?l=labyrinthes/unicursal).
# Code : rayons/labyrinthes/livres/unicursal.js, rayons/labyrinthes/boite/methodes/unicursal.js, rayons/labyrinthes/boite/bizarres.js, rayons/labyrinthes/boite/atelier.js.
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le labyrinthe à un seul chemin
  On double un labyrinthe parfait : chaque couloir devient deux voies, et l'on obtient un seul long chemin sans aucun choix.

  Règle: À toi de jouer — je double le modèle rouge : deux voies le long de chaque mur, puis je coupe la boucle

    Scénario: Les deux voies sans couper : presque, c'est une seule grande boucle
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le labyrinthe à un seul chemin »
      Quand je fabrique, en touchant les murs un par un, les deux voies le long des murs rouges du modèle, sans couper la boucle
      Et je fais valider le labyrinthe de l'atelier
      Alors la bulle dit « Presque ! Tes voies font une seule grande boucle qui passe par toutes les cases. »
      Et la bulle dit « remets le mur entre A1 et A2, puis valide encore. »

    Scénario: Avec le mur remis entre A1 et A2 : un seul couloir, sans aucun choix
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le labyrinthe à un seul chemin »
      Quand je fabrique, en touchant les murs un par un, les deux voies le long des murs rouges du modèle, avec le mur remis entre A1 et A2
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe réussi
      Et la bulle dit « Bravo : un seul couloir qui passe par toutes les cases ! »
      Et la bulle dit « Le couloir va de A1 à A2. »

    Scénario: Une voie qui traverse un mur rouge du modèle est refusée
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le labyrinthe à un seul chemin »
      Quand je fabrique, en touchant les murs un par un, les deux voies le long des murs rouges du modèle, avec le mur remis entre A1 et A2
      Et je casse dans l'atelier un mur qui traverse un mur rouge du modèle
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi
      Et la bulle dit « traverse un mur rouge du modèle : les voies doivent le longer, pas passer à travers. »

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Regarde, pas à pas » : je parie « 35 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le labyrinthe à un seul chemin » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Le film fabrique un labyrinthe parfait de 6 × 6 = 36 cases. À la fin, combien de passages (murs cassés) affichera le compteur ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Surveille le compteur : quand tout est doublé, il y a autant de passages que de cases » est encore cachée
      Quand j'écris « 35 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 35 passages. Le résultat : 35 passages. Pile la bonne valeur ! »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Surveille le compteur : quand tout est doublé, il y a autant de passages que de cases » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 36 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le labyrinthe à un seul chemin » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Le film fabrique un labyrinthe parfait de 6 × 6 = 36 cases. À la fin, combien de passages (murs cassés) affichera le compteur ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Surveille le compteur : quand tout est doublé, il y a autant de passages que de cases » est encore cachée
      Quand j'écris « 36 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 36 passages. Le résultat : 35 passages. Il y a 1 passage d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Surveille le compteur : quand tout est doublé, il y a autant de passages que de cases » est maintenant visible

    Scénario: Page « Une seule boucle, grâce au parfait » : je parie « Plusieurs boucles séparées », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le labyrinthe à un seul chemin » ouvert à la page « Une seule boucle, grâce au parfait »
      Alors mon hypothèse me demande « Et si on doublait un labyrinthe tressé (avec des boucles, donc des îlots de murs) ? Combien de boucles de voies obtiendrait-on ? »
      Et le bouton « Remontre-moi le modèle tressé » du texte est encore caché
      Quand je choisis la carte « Plusieurs boucles séparées » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plusieurs boucles séparées. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi le modèle tressé » du texte est maintenant visible

    Scénario: Page « Une seule boucle, grâce au parfait » : je parie « Toujours une seule boucle », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le labyrinthe à un seul chemin » ouvert à la page « Une seule boucle, grâce au parfait »
      Alors mon hypothèse me demande « Et si on doublait un labyrinthe tressé (avec des boucles, donc des îlots de murs) ? Combien de boucles de voies obtiendrait-on ? »
      Et le bouton « Remontre-moi le modèle tressé » du texte est encore caché
      Quand je choisis la carte « Toujours une seule boucle » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours une seule boucle. Ce qui arrive : Plusieurs boucles séparées. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi le modèle tressé » du texte est maintenant visible
