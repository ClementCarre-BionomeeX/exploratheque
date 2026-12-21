# language: fr
# Rayon Labyrinthes — le livre « Ligne par ligne » (livre.html?l=labyrinthes/eller).
# Code : rayons/labyrinthes/livres/eller.js (les pages), rayons/labyrinthes/boite/methodes/eller.js (la méthode de référence),
#        rayons/labyrinthes/boite/livre-methode.js, rayons/labyrinthes/boite/film.js (« Regarder »), rayons/labyrinthes/boite/jeu.js et rayons/labyrinthes/boite/juge.js (« À toi de jouer »), rayons/labyrinthes/boite/hypotheses.js (les variantes).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Ligne par ligne
  Une ligne à la fois : on fusionne des familles voisines, puis chaque famille descend au moins une fois.

  Règle: À toi de jouer — le juge se tait pendant que je fabrique, puis il rejoue ma partie avec mes dés

    Scénario: Je suis la méthode jusqu'au bout, avec les vrais dés : bravo
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Ligne par ligne »
      Quand je suis la méthode sans me tromper, jusqu'au bout
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge me félicite : j'ai suivi la méthode sans me tromper

    Scénario: Une erreur que je répare tout de suite avec « ↶ Annuler » n'est jamais signalée
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Ligne par ligne »
      Quand je suis la méthode sans me tromper pendant 3 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je touche « ↶ Annuler »
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur sur laquelle je continue à construire est montrée, et je peux reprendre juste avant
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Ligne par ligne »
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
      Étant donné le livre des labyrinthes « Ligne par ligne » ouvert
      Alors le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs, avec le programme de cette méthode

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Regarde, pas à pas » : je parie « 9 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Ligne par ligne » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Sur les 24 murs intérieurs, combien seront gardés (encore debout à la fin) ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. La flèche violette : le mur qu'on regarde. » est encore cachée
      Quand j'écris « 9 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 9 murs. Le résultat : 9 murs. Pile la bonne valeur ! 16 cases → 15 passages (cases − 1). Donc 24 − 15 = 9 murs gardés, quel que soit le hasard. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. La flèche violette : le mur qu'on regarde. » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 12 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Ligne par ligne » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Sur les 24 murs intérieurs, combien seront gardés (encore debout à la fin) ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. La flèche violette : le mur qu'on regarde. » est encore cachée
      Quand j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12 murs. Le résultat : 9 murs. Il y a 3 murs d'écart : le résultat est plus petit que ce que tu pensais. 16 cases → 15 passages (cases − 1). Donc 24 − 15 = 9 murs gardés, quel que soit le hasard. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. La flèche violette : le mur qu'on regarde. » est maintenant visible

    Scénario: Page « Aucune famille abandonnée » : je parie « Des cases coupées du reste », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Ligne par ligne » ouvert à la page « Aucune famille abandonnée »
      Alors mon hypothèse me demande « Et si on oubliait l'obligation de descendre, et que la pièce décidait toujours ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Des cases coupées du reste » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Des cases coupées du reste. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Aucune famille abandonnée » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Ligne par ligne » ouvert à la page « Aucune famille abandonnée »
      Alors mon hypothèse me demande « Et si on oubliait l'obligation de descendre, et que la pièce décidait toujours ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Des cases coupées du reste. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi » du texte est maintenant visible
