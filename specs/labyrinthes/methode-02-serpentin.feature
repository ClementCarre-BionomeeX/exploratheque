# language: fr
# Rayon Labyrinthes — le livre « Le serpentin » (livre.html?l=labyrinthes/sidewinder).
# Code : rayons/labyrinthes/livres/sidewinder.js (les pages), rayons/labyrinthes/boite/methodes/sidewinder.js (la méthode de référence),
#        rayons/labyrinthes/boite/livre-methode.js, rayons/labyrinthes/boite/film.js (« Regarder »), rayons/labyrinthes/boite/jeu.js et rayons/labyrinthes/boite/juge.js (« À toi de jouer »), rayons/labyrinthes/boite/hypotheses.js (les variantes).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le serpentin
  Ligne par ligne, on allonge une série vers l'est, puis on lui ouvre une seule porte vers le nord.

  Règle: À toi de jouer — le juge se tait pendant que je fabrique, puis il rejoue ma partie avec mes dés

    Scénario: Je suis la méthode jusqu'au bout, avec les vrais dés : bravo
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Le serpentin »
      Quand je suis la méthode sans me tromper, jusqu'au bout
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge me félicite : j'ai suivi la méthode sans me tromper

    Scénario: Une erreur que je répare tout de suite avec « ↶ Annuler » n'est jamais signalée
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Le serpentin »
      Quand je suis la méthode sans me tromper pendant 3 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je touche le bouton « ↶ Annuler »
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur sur laquelle je continue à construire est montrée, et je peux reprendre juste avant
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Le serpentin »
      Quand je suis la méthode sans me tromper pendant 3 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je continue quand même : je touche 2 autres murs
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge s'arrête sur mon erreur : mon geste en rouge, le bon geste en vert pointillé
      Et la bulle du livre dit « Ensuite tu as continué 2 fois à partir de cet état faux : tout ce qui suit est construit dessus. »
      Quand je touche le bouton « ✂ Reprendre juste avant l'erreur »
      Alors mon labyrinthe est revenu juste avant l'erreur, prêt à continuer

  Règle: La même méthode s'ouvre en blocs

    Scénario: Le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs
      Étant donné le livre « Le serpentin » ouvert
      Alors le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs, avec le programme de cette méthode

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Regarde, pas à pas » : je parie « 12 », et c'est ce qui arrive
      Étant donné le livre « Le serpentin » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Sur la grille 5 × 4, combien de fois l'ordinateur lancera-t-il la pièce ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle en bas de cette page. » est encore cachée
      Quand j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 12 lancers. Le résultat : 12 lancers. Pile la bonne valeur ! 3 lignes (toutes sauf celle du haut) × 4 cases (toutes sauf la dernière) = 12 lancers, quel que soit le hasard. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle en bas de cette page. » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 20 », et la comparaison m'explique l'écart
      Étant donné le livre « Le serpentin » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Sur la grille 5 × 4, combien de fois l'ordinateur lancera-t-il la pièce ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle en bas de cette page. » est encore cachée
      Quand j'écris « 20 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 20 lancers. Le résultat : 12 lancers. Il y a 8 lancers d'écart : le résultat est plus petit que ce que tu pensais. 3 lignes (toutes sauf celle du haut) × 4 cases (toutes sauf la dernière) = 12 lancers, quel que soit le hasard. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle en bas de cette page. » est maintenant visible

    Scénario: Page « Le compteur tombe juste » : je parie « Une boucle (deux chemins) », et c'est ce qui arrive
      Étant donné le livre « Le serpentin » ouvert à la page « Le compteur tombe juste »
      Alors mon hypothèse demande « Et si une série avait deux portes vers le nord ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Une boucle (deux chemins) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une boucle (deux chemins). C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Le compteur tombe juste » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « Le serpentin » ouvert à la page « Le compteur tombe juste »
      Alors mon hypothèse demande « Et si une série avait deux portes vers le nord ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle (deux chemins). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Le compteur tombe juste » : je parie « Des cases coupées du reste », et c'est ce qui arrive
      Étant donné le livre « Le serpentin » ouvert à la page « Le compteur tombe juste »
      Alors une des hypothèses de la page demande « Et si une série n'avait aucune porte vers le nord ? »
      Quand à la question « Et si une série n'avait aucune porte vers le nord ? », je choisis la carte « Des cases coupées du reste »
      Et à la question « Et si une série n'avait aucune porte vers le nord ? », je verrouille
      Alors à la question « Et si une série n'avait aucune porte vers le nord ? », la comparaison dit « Ton hypothèse : Des cases coupées du reste. C'est bien ce qui se passe ! »

    Scénario: Page « Le compteur tombe juste » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « Le serpentin » ouvert à la page « Le compteur tombe juste »
      Alors une des hypothèses de la page demande « Et si une série n'avait aucune porte vers le nord ? »
      Quand à la question « Et si une série n'avait aucune porte vers le nord ? », je choisis la carte « Toujours parfait »
      Et à la question « Et si une série n'avait aucune porte vers le nord ? », je verrouille
      Alors à la question « Et si une série n'avait aucune porte vers le nord ? », la comparaison dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Des cases coupées du reste. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
