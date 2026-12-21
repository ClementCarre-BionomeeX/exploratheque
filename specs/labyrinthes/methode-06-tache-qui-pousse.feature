# language: fr
# Rayon Labyrinthes — le livre « La tache qui pousse » (livre.html?l=labyrinthes/prim).
# Code : rayons/labyrinthes/livres/prim.js (les pages), rayons/labyrinthes/boite/methodes/prim.js (la méthode de référence),
#        rayons/labyrinthes/boite/livre-methode.js, rayons/labyrinthes/boite/film.js (« Regarder »), rayons/labyrinthes/boite/jeu.js et rayons/labyrinthes/boite/juge.js (« À toi de jouer »), rayons/labyrinthes/boite/hypotheses.js (les variantes).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: La tache qui pousse
  Une tache d'encre grandit : on fait entrer, une par une, une case de la liste « à visiter ».

  Règle: À toi de jouer — le juge se tait pendant que je fabrique, puis il rejoue ma partie avec mes dés

    Scénario: Je suis la méthode jusqu'au bout, avec les vrais dés : bravo
      Étant donné la page « À toi de jouer » du livre des labyrinthes « La tache qui pousse »
      Quand je suis la méthode sans me tromper, jusqu'au bout
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge me félicite : j'ai suivi la méthode sans me tromper

    Scénario: Une erreur que je répare tout de suite avec « ↶ Annuler » n'est jamais signalée
      Étant donné la page « À toi de jouer » du livre des labyrinthes « La tache qui pousse »
      Quand je suis la méthode sans me tromper pendant 3 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je touche « ↶ Annuler »
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur sur laquelle je continue à construire est montrée, et je peux reprendre juste avant
      Étant donné la page « À toi de jouer » du livre des labyrinthes « La tache qui pousse »
      Quand je suis la méthode sans me tromper pendant 3 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je continue quand même : je touche 2 autres murs
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge s'arrête sur mon erreur : mon geste en rouge, le bon geste en vert pointillé
      Et la bulle dit « Ensuite tu as continué 2 fois à partir de cet état faux : tout ce qui suit est construit dessus. »
      Quand je touche « ✂ Reprendre juste avant l'erreur »
      Alors mon labyrinthe est revenu juste avant l'erreur, prêt à continuer

  Règle: La même méthode s'ouvre en blocs

    Scénario: Le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs
      Étant donné le livre des labyrinthes « La tache qui pousse » ouvert
      Alors le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs, avec le programme de cette méthode

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Regarde, pas à pas » : je parie « 15 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La tache qui pousse » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Combien de fois la tache va-t-elle pousser avant que la liste « à visiter » soit vide ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Cases grises : la tache. » est encore cachée
      Quand j'écris « 15 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 15 poussées. Le résultat : 15 poussées. Pile la bonne valeur ! Une poussée = une case de plus et un passage de plus : 15 poussées, 15 passages, cases − 1. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Cases grises : la tache. » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 30 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La tache qui pousse » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Combien de fois la tache va-t-elle pousser avant que la liste « à visiter » soit vide ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Cases grises : la tache. » est encore cachée
      Quand j'écris « 30 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 30 poussées. Le résultat : 15 poussées. Il y a 15 poussées d'écart : le résultat est plus petit que ce que tu pensais. Une poussée = une case de plus et un passage de plus : 15 poussées, 15 passages, cases − 1. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Cases grises : la tache. » est maintenant visible

    Scénario: Page « Une seule porte à chaque fois » : je parie « Une boucle (deux chemins) », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La tache qui pousse » ouvert à la page « Une seule porte à chaque fois »
      Alors mon hypothèse me demande « Et si, une seule fois, une case qui touche la tache de deux côtés entrait par deux portes ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Une boucle (deux chemins) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une boucle (deux chemins). C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Une seule porte à chaque fois » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La tache qui pousse » ouvert à la page « Une seule porte à chaque fois »
      Alors mon hypothèse me demande « Et si, une seule fois, une case qui touche la tache de deux côtés entrait par deux portes ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle (deux chemins). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi » du texte est maintenant visible
