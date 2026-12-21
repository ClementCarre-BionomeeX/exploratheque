# language: fr
# Rayon Labyrinthes — le livre « Les familles qui fusionnent » (livre.html?l=labyrinthes/kruskal).
# Code : rayons/labyrinthes/livres/kruskal.js (les pages), rayons/labyrinthes/boite/methodes/familles.js (la méthode de référence),
#        rayons/labyrinthes/boite/livre-methode.js, rayons/labyrinthes/boite/film.js (« Regarder »), rayons/labyrinthes/boite/jeu.js et rayons/labyrinthes/boite/juge.js (« À toi de jouer »), rayons/labyrinthes/boite/hypotheses.js (les variantes).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Les familles qui fusionnent
  Chaque case a sa couleur. On tire un mur au hasard : couleurs différentes, on le casse et les familles fusionnent ;
  même couleur, on le garde.

  Règle: À toi de jouer — le juge se tait pendant que je fabrique, puis il rejoue ma partie avec mes dés

    Scénario: Je suis la méthode jusqu'au bout, avec les vrais dés : bravo
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Les familles qui fusionnent »
      Quand je suis la méthode sans me tromper, jusqu'au bout
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge me félicite : j'ai suivi la méthode sans me tromper

    Scénario: Une erreur que je répare tout de suite avec « ↶ Annuler » n'est jamais signalée
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Les familles qui fusionnent »
      Quand je suis la méthode sans me tromper pendant 3 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je touche le bouton « ↶ Annuler »
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur sur laquelle je continue à construire est montrée, et je peux reprendre juste avant
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Les familles qui fusionnent »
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
      Étant donné le livre « Les familles qui fusionnent » ouvert
      Alors le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs, avec le programme de cette méthode

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Regarde, pas à pas » : je parie « Plus de 15 », et c'est ce qui arrive
      Étant donné le livre « Les familles qui fusionnent » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Combien de fois lancera-t-on le dé des murs ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Le dé des murs tire un mur pas encore regardé. » est encore cachée
      Quand je choisis la carte « Plus de 15 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plus de 15. C'est bien ce qui se passe ! Moins de 15, c'est impossible : chaque mur cassé a demandé son lancer. Pile 15 arrive seulement si le dé ne tombe jamais dans une famille ; chaque mur gardé coûte un lancer de plus. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Le dé des murs tire un mur pas encore regardé. » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « Moins de 15 », et la comparaison m'explique l'écart
      Étant donné le livre « Les familles qui fusionnent » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Combien de fois lancera-t-on le dé des murs ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Le dé des murs tire un mur pas encore regardé. » est encore cachée
      Quand je choisis la carte « Moins de 15 » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Moins de 15. Dans ce film : Plus de 15. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Moins de 15, c'est impossible : chaque mur cassé a demandé son lancer. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. Le dé des murs tire un mur pas encore regardé. » est maintenant visible

    Scénario: Page « Jamais deux portes dans la même famille » : je parie « Une boucle (deux chemins) », et c'est ce qui arrive
      Étant donné le livre « Les familles qui fusionnent » ouvert à la page « Jamais deux portes dans la même famille »
      Alors mon hypothèse demande « Et si on cassait, une seule fois, un mur entre deux cases de la même couleur ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Une boucle (deux chemins) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une boucle (deux chemins). C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Jamais deux portes dans la même famille » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « Les familles qui fusionnent » ouvert à la page « Jamais deux portes dans la même famille »
      Alors mon hypothèse demande « Et si on cassait, une seule fois, un mur entre deux cases de la même couleur ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle (deux chemins). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Aller plus vite ? » : je parie « 90 », et c'est ce qui arrive
      Étant donné le livre « Les familles qui fusionnent » ouvert à la page « Aller plus vite ? »
      Alors mon hypothèse demande « Sur une grille 6 × 4 (24 cases), le naïf doit casser 23 murs. Combien de tirages 🎲 fera-t-il en tout ? »
      Et le bouton « Lancer 200 fois » du texte est encore caché
      Quand j'écris « 90 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 90 tirages. Le résultat : 90 tirages. »
      Et la comparaison de mon hypothèse dit « Seuls 23 tirages ont été utiles. Le filtré n'en fait que 23, et l'exact aussi : compare avec les boutons ci-dessous. »
      Et le bouton « Lancer 200 fois » du texte est maintenant visible

    # CONSTATS commun n° 10 : une hypothèse exactement égale au résultat est commentée « Presque pile ! » au lieu de « Pile la bonne valeur ! ».
    @bug
    Scénario: Défaut : je parie exactement 90 tirages, et le livre répond « Presque pile ! »
      Étant donné le livre « Les familles qui fusionnent » ouvert à la page « Aller plus vite ? »
      Quand j'écris « 90 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 90 tirages. Presque pile ! »

    Scénario: Page « Aller plus vite ? » : je parie « 23 », et la comparaison m'explique l'écart
      Étant donné le livre « Les familles qui fusionnent » ouvert à la page « Aller plus vite ? »
      Alors mon hypothèse demande « Sur une grille 6 × 4 (24 cases), le naïf doit casser 23 murs. Combien de tirages 🎲 fera-t-il en tout ? »
      Et le bouton « Lancer 200 fois » du texte est encore caché
      Quand j'écris « 23 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 23 tirages. Le résultat : 90 tirages. Le résultat est 4 fois plus grand que ce que tu pensais. Seuls 23 tirages ont été utiles. Le filtré n'en fait que 23, et l'exact aussi : compare avec les boutons ci-dessous. »
      Et le bouton « Lancer 200 fois » du texte est maintenant visible
