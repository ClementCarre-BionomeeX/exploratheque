# language: fr
# Rayon Labyrinthes — le livre « A*, l'onde avec une boussole » (livre.html?l=labyrinthes/a-etoile).
# Code : rayons/labyrinthes/livres/a-etoile.js (les pages et le jeu), rayons/labyrinthes/chemins/chercheurs.js (les méthodes de recherche),
#        rayons/labyrinthes/chemins/vue.js (l'appli, le lecteur pas à pas), chemins/labyrinthes.js (les labyrinthes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: A*, l'onde avec une boussole
  A* : l'onde avec une boussole. Score = pas déjà faits + estimation de ce qu'il reste.

  Règle: À toi de jouer — je suis A* : je sors de la liste la case au plus petit score

    Scénario: Je choisis comme A* jusqu'au fromage
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Choisis la prochaine case »
      Quand je touche à chaque fois la case que choisirait A*, jusqu'au fromage
      Alors la bulle dit « 🧀 Trouvé ! Tu as choisi comme A* »
      Et la bulle dit que j'ai choisi comme A* à chaque fois
      Et la bulle dit « L'onde, sans boussole, en aurait sorti »
      Et la réussite « etoile » du livre est gardée

    Scénario: Un bon choix est confirmé, avec le score des nouvelles cases
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Choisis la prochaine case »
      Quand je touche 1 fois la case que choisirait A*
      Alors la bulle dit « sort de la liste. »

    Scénario: Une case au score plus grand est refusée, avec le calcul des scores
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Choisis la prochaine case »
      Quand je touche une case de la liste qui n'est pas celle que choisirait A*
      Alors la bulle dit « Pas celle-là : le score de »
      Et la bulle dit « un score plus petit : A* prend »

    Scénario: Une case hors de la liste « à visiter » ne peut pas être choisie
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Choisis la prochaine case »
      Quand je touche une case que A* n'a pas encore dans sa liste
      Alors la bulle dit « n'est pas dans la liste « à visiter » (pointillés orange). »

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « La boussole » : je parie « Plus long que 14 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « La boussole »
      Alors mon hypothèse me demande « L'estimation de A1 est 14. Le vrai chemin de A1 au fromage sera… »
      Et le bouton « Remontre-moi les estimations » du texte est encore caché
      Quand je choisis la carte « Plus long que 14 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plus long que 14. C'est bien ce qui se passe ! Le vrai chemin fait 30 pas, l'estimation disait 14. »
      Et le bouton « Remontre-moi les estimations » du texte est maintenant visible

    Scénario: Page « La boussole » : je parie « Plus court que 14 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « La boussole »
      Alors mon hypothèse me demande « L'estimation de A1 est 14. Le vrai chemin de A1 au fromage sera… »
      Et le bouton « Remontre-moi les estimations » du texte est encore caché
      Quand je choisis la carte « Plus court que 14 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plus court que 14. Ce qui se passe : Plus long que 14. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Le vrai chemin fait 30 pas, l'estimation disait 14. »
      Et le bouton « Remontre-moi les estimations » du texte est maintenant visible

    Scénario: Page « Pas à pas » : je parie « 31 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Pas à pas »
      Alors mon hypothèse me demande « Sur ce labyrinthe, l'onde sans boussole regarde 35 cases. Combien A* en regardera-t-il ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. Le panneau « À visiter » montre la liste rangée par score : « » est encore cachée
      Quand j'écris « 31 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 31 cases. Le résultat : 31 cases. Pile la bonne valeur ! »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. Le panneau « À visiter » montre la liste rangée par score : « » est maintenant visible

    Scénario: Page « Pas à pas » : je parie « 35 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Pas à pas »
      Alors mon hypothèse me demande « Sur ce labyrinthe, l'onde sans boussole regarde 35 cases. Combien A* en regardera-t-il ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. Le panneau « À visiter » montre la liste rangée par score : « » est encore cachée
      Quand j'écris « 35 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 35 cases. Le résultat : 31 cases. Il y a 4 cases d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. Le panneau « À visiter » montre la liste rangée par score : « » est maintenant visible

    Scénario: Page « Moins de cases que l'onde » : je parie « 53 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Moins de cases que l'onde »
      Alors mon hypothèse me demande « Dans la salle avec un mur en U, l'onde regarde 79 cases sur 80. Combien A* en regardera-t-il ? »
      Et le bouton « Remontre-moi A* dans la salle » du texte est encore caché
      Quand j'écris « 53 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 53 cases. Le résultat : 53 cases. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi A* dans la salle » du texte est maintenant visible

    Scénario: Page « Moins de cases que l'onde » : je parie « 79 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Moins de cases que l'onde »
      Alors mon hypothèse me demande « Dans la salle avec un mur en U, l'onde regarde 79 cases sur 80. Combien A* en regardera-t-il ? »
      Et le bouton « Remontre-moi A* dans la salle » du texte est encore caché
      Quand j'écris « 79 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 79 cases. Le résultat : 53 cases. Il y a 26 cases d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Remontre-moi A* dans la salle » du texte est maintenant visible

    Scénario: Page « Ne jamais exagérer » : je parie « Un chemin plus long », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Ne jamais exagérer »
      Alors mon hypothèse me demande « Le plus court chemin fait 14 pas. Avec la boussole × 3, quel chemin A* trouvera-t-il ? »
      Et le bouton « Remontre-moi A* avec la boussole qui exagère » du texte est encore caché
      Quand je choisis la carte « Un chemin plus long » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un chemin plus long. C'est bien ce qui se passe ! Boussole × 3 : 20 pas au lieu de 14. »
      Et le bouton « Remontre-moi A* avec la boussole qui exagère » du texte est maintenant visible

    Scénario: Page « Ne jamais exagérer » : je parie « Le plus court (14 pas) », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Ne jamais exagérer »
      Alors mon hypothèse me demande « Le plus court chemin fait 14 pas. Avec la boussole × 3, quel chemin A* trouvera-t-il ? »
      Et le bouton « Remontre-moi A* avec la boussole qui exagère » du texte est encore caché
      Quand je choisis la carte « Le plus court (14 pas) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le plus court (14 pas). Ce qui se passe : Un chemin plus long. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Boussole × 3 : 20 pas au lieu de 14. »
      Et le bouton « Remontre-moi A* avec la boussole qui exagère » du texte est maintenant visible

    Scénario: Page « Le glouton pressé » : je parie « Un chemin plus long, en regardant plus de cases », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Le glouton pressé »
      Alors mon hypothèse me demande « Dans ce labyrinthe tressé, A* trouve un chemin de 16 pas en regardant 27 cases. Et le glouton ? »
      Et le bouton « Remontre-moi le glouton dans ce labyrinthe tressé » du texte est encore caché
      Quand je choisis la carte « Un chemin plus long, en regardant plus de cases » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un chemin plus long, en regardant plus de cases. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi le glouton dans ce labyrinthe tressé » du texte est maintenant visible

    Scénario: Page « Le glouton pressé » : je parie « Aussi court, en regardant moins de cases », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « A*, l'onde avec une boussole » ouvert à la page « Le glouton pressé »
      Alors mon hypothèse me demande « Dans ce labyrinthe tressé, A* trouve un chemin de 16 pas en regardant 27 cases. Et le glouton ? »
      Et le bouton « Remontre-moi le glouton dans ce labyrinthe tressé » du texte est encore caché
      Quand je choisis la carte « Aussi court, en regardant moins de cases » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Aussi court, en regardant moins de cases. Ce qui se passe : Un chemin plus long, en regardant plus de cases. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi le glouton dans ce labyrinthe tressé » du texte est maintenant visible
