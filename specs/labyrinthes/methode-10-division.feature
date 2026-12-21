# language: fr
# Rayon Labyrinthes — le livre « La division » (livre.html?l=labyrinthes/division).
# Code : rayons/labyrinthes/livres/division.js (les pages), rayons/labyrinthes/boite/methodes/division.js (la méthode de référence),
#        rayons/labyrinthes/boite/livre-methode.js, rayons/labyrinthes/boite/film.js (« Regarder »), rayons/labyrinthes/boite/jeu.js et rayons/labyrinthes/boite/juge.js (« À toi de jouer »), rayons/labyrinthes/boite/hypotheses.js (les variantes).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: La division
  À l'envers : on part d'une salle vide, on pose un mur d'un bord à l'autre et on y ouvre une seule porte.

  Règle: À toi de jouer — le juge se tait pendant que je fabrique, puis il rejoue ma partie avec mes dés

    Scénario: Je suis la méthode jusqu'au bout, avec les vrais dés : bravo
      Étant donné la page « À toi de jouer » du livre des labyrinthes « La division »
      Quand je suis la méthode sans me tromper, jusqu'au bout
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge me félicite : j'ai suivi la méthode sans me tromper

    Scénario: Une erreur que je répare tout de suite avec « ↶ Annuler » n'est jamais signalée
      Étant donné la page « À toi de jouer » du livre des labyrinthes « La division »
      Quand je suis la méthode sans me tromper pendant 2 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je touche le bouton « ↶ Annuler »
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur sur laquelle je continue à construire est montrée, et je peux reprendre juste avant
      Étant donné la page « À toi de jouer » du livre des labyrinthes « La division »
      Quand je suis la méthode sans me tromper pendant 2 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je continue quand même : je touche 2 autres murs
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge s'arrête sur mon erreur : mon geste en rouge, le bon geste en vert pointillé
      Et la bulle du livre dit « Ensuite tu as continué 2 fois à partir de cet état faux : tout ce qui suit est construit dessus. »
      Quand je touche le bouton « ✂ Reprendre juste avant l'erreur »
      Alors mon labyrinthe est revenu juste avant l'erreur, prêt à continuer

  Règle: La même méthode s'ouvre en blocs

    Scénario: Le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs
      Étant donné le livre « La division » ouvert
      Alors le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs, avec le programme de cette méthode

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Regarde, pas à pas » : je parie « Autant de portes que de murs », et c'est ce qui arrive
      Étant donné le livre « La division » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « À la fin, combien de portes aura-t-on ouvertes, comparé au nombre de murs posés ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. En bleu : la salle qu'on coupe maintenant. » est encore cachée
      Quand je choisis la carte « Autant de portes que de murs » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Autant de portes que de murs. C'est bien ce qui se passe ! Une porte par mur, ni plus ni moins : c'est la règle qui rend la division parfaite. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. En bleu : la salle qu'on coupe maintenant. » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « Moins de portes que de murs », et la comparaison m'explique l'écart
      Étant donné le livre « La division » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « À la fin, combien de portes aura-t-on ouvertes, comparé au nombre de murs posés ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. En bleu : la salle qu'on coupe maintenant. » est encore cachée
      Quand je choisis la carte « Moins de portes que de murs » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Moins de portes que de murs. Dans ce film : Autant de portes que de murs. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Une porte par mur, ni plus ni moins : c'est la règle qui rend la division parfaite. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. En bleu : la salle qu'on coupe maintenant. » est maintenant visible

    Scénario: Page « Deux moitiés, une seule porte » : je parie « Des cases coupées du reste », et c'est ce qui arrive
      Étant donné le livre « La division » ouvert à la page « Deux moitiés, une seule porte »
      Alors mon hypothèse demande « Et si on oubliait la porte du premier mur ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Des cases coupées du reste » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Des cases coupées du reste. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Deux moitiés, une seule porte » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « La division » ouvert à la page « Deux moitiés, une seule porte »
      Alors mon hypothèse demande « Et si on oubliait la porte du premier mur ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Des cases coupées du reste. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Deux moitiés, une seule porte » : je parie « Une boucle (deux chemins) », et c'est ce qui arrive
      Étant donné le livre « La division » ouvert à la page « Deux moitiés, une seule porte »
      Alors une des hypothèses de la page demande « Et si on ouvrait deux portes dans le premier mur ? »
      Quand à la question « Et si on ouvrait deux portes dans le premier mur ? », je choisis la carte « Une boucle (deux chemins) »
      Et à la question « Et si on ouvrait deux portes dans le premier mur ? », je verrouille
      Alors à la question « Et si on ouvrait deux portes dans le premier mur ? », la comparaison dit « Ton hypothèse : Une boucle (deux chemins). C'est bien ce qui se passe ! »

    Scénario: Page « Deux moitiés, une seule porte » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « La division » ouvert à la page « Deux moitiés, une seule porte »
      Alors une des hypothèses de la page demande « Et si on ouvrait deux portes dans le premier mur ? »
      Quand à la question « Et si on ouvrait deux portes dans le premier mur ? », je choisis la carte « Toujours parfait »
      Et à la question « Et si on ouvrait deux portes dans le premier mur ? », je verrouille
      Alors à la question « Et si on ouvrait deux portes dans le premier mur ? », la comparaison dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle (deux chemins). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »

    Scénario: Page « Le compteur descend pile au bon endroit » : je parie « 35 », et c'est ce qui arrive
      Étant donné le livre « La division » ouvert à la page « Le compteur descend pile au bon endroit »
      Alors mon hypothèse demande « La salle vide de 6 × 6 part de 60 passages. Sur quel nombre le compteur s'arrêtera-t-il ? »
      Et le bouton « Remontre-moi le compteur » du texte est encore caché
      Quand j'écris « 35 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 35 passages. Le résultat : 35 passages. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi le compteur » du texte est maintenant visible

    Scénario: Page « Le compteur descend pile au bon endroit » : je parie « 60 », et la comparaison m'explique l'écart
      Étant donné le livre « La division » ouvert à la page « Le compteur descend pile au bon endroit »
      Alors mon hypothèse demande « La salle vide de 6 × 6 part de 60 passages. Sur quel nombre le compteur s'arrêtera-t-il ? »
      Et le bouton « Remontre-moi le compteur » du texte est encore caché
      Quand j'écris « 60 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 60 passages. Le résultat : 35 passages. Il y a 25 passages d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Remontre-moi le compteur » du texte est maintenant visible
