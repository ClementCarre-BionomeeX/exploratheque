# language: fr
# Rayon Labyrinthes — le livre « Chasse et tue » (livre.html?l=labyrinthes/chasse-et-tue).
# Code : rayons/labyrinthes/livres/chasse-et-tue.js (les pages), rayons/labyrinthes/boite/methodes/chasse-et-tue.js (la méthode de référence),
#        rayons/labyrinthes/boite/livre-methode.js, rayons/labyrinthes/boite/film.js (« Regarder »), rayons/labyrinthes/boite/jeu.js et rayons/labyrinthes/boite/juge.js (« À toi de jouer »), rayons/labyrinthes/boite/hypotheses.js (les variantes).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Chasse et tue
  On avance comme le fil d'Ariane ; coincé, on « chasse » : la première case libre qui touche le territoire.

  Règle: À toi de jouer — le juge se tait pendant que je fabrique, puis il rejoue ma partie avec mes dés

    Scénario: Je suis la méthode jusqu'au bout, avec les vrais dés : bravo
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Chasse et tue »
      Quand je suis la méthode sans me tromper, jusqu'au bout
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge me félicite : j'ai suivi la méthode sans me tromper

    Scénario: Une erreur que je répare tout de suite avec « ↶ Annuler » n'est jamais signalée
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Chasse et tue »
      Quand je suis la méthode sans me tromper pendant 3 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je touche « ↶ Annuler »
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur sur laquelle je continue à construire est montrée, et je peux reprendre juste avant
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Chasse et tue »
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
      Étant donné le livre des labyrinthes « Chasse et tue » ouvert
      Alors le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs, avec le programme de cette méthode

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « La chasse » : je parie « F1 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Chasse et tue » ouvert à la page « La chasse »
      Alors mon hypothèse me demande « Quelle case la chasse va-t-elle trouver ? »
      Et le bouton « Remontre-moi la chasse » du texte est encore caché
      Quand je choisis la carte « F1 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : F1. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi la chasse » du texte est maintenant visible

    Scénario: Page « La chasse » : je parie « C6 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Chasse et tue » ouvert à la page « La chasse »
      Alors mon hypothèse me demande « Quelle case la chasse va-t-elle trouver ? »
      Et le bouton « Remontre-moi la chasse » du texte est encore caché
      Quand je choisis la carte « C6 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : C6. La chasse trouve : F1. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi la chasse » du texte est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 0 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Chasse et tue » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Le fil d'Ariane reculait une fois par case. Et ici, combien de fois le pion reculera-t-il d'une case ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Pointillés bleus : les choix possibles pour le » est encore cachée
      Quand j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0 recul. Le résultat : 0 recul. Pile la bonne valeur ! Zéro recul : quand il est coincé, le pion repart directement de la case trouvée par la chasse. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Pointillés bleus : les choix possibles pour le » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 10 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Chasse et tue » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Le fil d'Ariane reculait une fois par case. Et ici, combien de fois le pion reculera-t-il d'une case ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Pointillés bleus : les choix possibles pour le » est encore cachée
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 reculs. Le résultat : 0 recul. Il y a 10 reculs d'écart : le résultat est plus petit que ce que tu pensais. Zéro recul : quand il est coincé, le pion repart directement de la case trouvée par la chasse. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Pointillés bleus : les choix possibles pour le » est maintenant visible
