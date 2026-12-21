# language: fr
# Rayon Labyrinthes — le livre « Un seul chemin » (livre.html?l=labyrinthes/un-seul-chemin).
# Code : rayons/labyrinthes/livres/un-seul-chemin.js (les pages et le jeu), rayons/labyrinthes/chemins/chercheurs.js (les méthodes de recherche),
#        rayons/labyrinthes/chemins/vue.js (l'appli, le lecteur pas à pas), chemins/labyrinthes.js (les labyrinthes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Un seul chemin
  Dans un labyrinthe parfait, il y a exactement un chemin de la maison 🏠 au fromage 🧀.

  Règle: À toi de jouer — je trace le chemin en touchant les cases voisines

    Scénario: Je trace le seul chemin de la maison au fromage
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Trace le chemin »
      Quand je trace le chemin de la maison au fromage, une case après l'autre
      Alors la bulle dit « 🧀 Bravo ! Ton chemin fait »
      Et la bulle annonce un chemin d'autant de pas que le seul chemin du labyrinthe
      Et la bulle dit « C'est le chemin : il n'y en a pas d'autre. »
      Et la réussite « tracer » du livre est gardée

    Scénario: On n'avance que d'une case à la fois
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Trace le chemin »
      Quand je touche une case qui n'est pas à côté de la souris
      Alors la bulle dit « Touche une case juste à côté du pion. »

    Scénario: On ne traverse pas les murs
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Trace le chemin »
      Quand je touche une case voisine de la maison, de l'autre côté d'un mur
      Alors la bulle dit « Il y a un mur entre »

    Scénario: « ↺ Recommencer » remet la souris à la maison
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Trace le chemin »
      Quand je trace les 3 premiers pas du chemin
      Et je touche « ↺ Recommencer »
      Et je trace le chemin de la maison au fromage, une case après l'autre
      Alors la bulle annonce un chemin d'autant de pas que le seul chemin du labyrinthe

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Un seul chemin » : je parie « Plusieurs », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Un seul chemin »
      Alors mon hypothèse me demande « Et dans un labyrinthe tressé, entre 🏠 et 🧀, combien de chemins ? »
      Et le bouton « Remontre-moi le labyrinthe tressé » du texte est encore caché
      Quand je choisis la carte « Plusieurs » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plusieurs. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi le labyrinthe tressé » du texte est maintenant visible

    Scénario: Page « Un seul chemin » : je parie « Toujours un seul », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Un seul chemin »
      Alors mon hypothèse me demande « Et dans un labyrinthe tressé, entre 🏠 et 🧀, combien de chemins ? »
      Et le bouton « Remontre-moi le labyrinthe tressé » du texte est encore caché
      Quand je choisis la carte « Toujours un seul » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours un seul. Ce qui se passe : Plusieurs. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi le labyrinthe tressé » du texte est maintenant visible

    Scénario: Page « Le chemin, pas à pas » : je parie « 28 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Le chemin, pas à pas »
      Alors mon hypothèse me demande « Combien de pas fait le chemin de 🏠 à 🧀 ? Suis-le des yeux sur la carte, ou estime. »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle : on suit le seul chemin de 🏠 à 🧀. » est encore cachée
      Quand j'écris « 28 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 28 pas. Le résultat : 28 pas. Pile la bonne valeur ! Le chemin passe par 29 des 36 cases (avec 🏠 et 🧀). »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle : on suit le seul chemin de 🏠 à 🧀. » est maintenant visible

    Scénario: Page « Le chemin, pas à pas » : je parie « 10 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Le chemin, pas à pas »
      Alors mon hypothèse me demande « Combien de pas fait le chemin de 🏠 à 🧀 ? Suis-le des yeux sur la carte, ou estime. »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle : on suit le seul chemin de 🏠 à 🧀. » est encore cachée
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 pas. Le résultat : 28 pas. Il y a 18 pas d'écart : le résultat est plus grand que ce que tu pensais. Le chemin passe par 29 des 36 cases (avec 🏠 et 🧀). »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle : on suit le seul chemin de 🏠 à 🧀. » est maintenant visible

    Scénario: Page « Le même chemin pour tout le monde » : je parie « 9 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Le même chemin pour tout le monde »
      Alors mon hypothèse me demande « 9 méthodes cherchent la sortie de ce labyrinthe parfait, et toutes la trouvent. Combien trouveront exactement le même chemin ? »
      Et le bouton « Remontre-moi toutes les méthodes sur ce labyrinthe » du texte est encore caché
      Quand j'écris « 9 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 9 méthodes. Le résultat : 9 méthodes. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi toutes les méthodes sur ce labyrinthe » du texte est maintenant visible

    Scénario: Page « Le même chemin pour tout le monde » : je parie « 1 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Un seul chemin » ouvert à la page « Le même chemin pour tout le monde »
      Alors mon hypothèse me demande « 9 méthodes cherchent la sortie de ce labyrinthe parfait, et toutes la trouvent. Combien trouveront exactement le même chemin ? »
      Et le bouton « Remontre-moi toutes les méthodes sur ce labyrinthe » du texte est encore caché
      Quand j'écris « 1 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 méthode. Le résultat : 9 méthodes. Il y a 8 méthodes d'écart : le résultat est plus grand que ce que tu pensais. »
      Et le bouton « Remontre-moi toutes les méthodes sur ce labyrinthe » du texte est maintenant visible
