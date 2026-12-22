# language: fr
# Rayon Labyrinthes — le livre « Le labyrinthe tressé » (livre.html?l=labyrinthes/tresse).
# Code : rayons/labyrinthes/livres/tresse.js, rayons/labyrinthes/boite/methodes/tresse.js, rayons/labyrinthes/boite/atelier.js.
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le labyrinthe tressé
  On part d'un labyrinthe parfait et on ouvre chaque cul-de-sac : tout reste relié, mais il y a des boucles.

  Règle: À toi de jouer — j'ouvre les culs-de-sac d'un labyrinthe parfait tiré au hasard

    Scénario: Au départ, le labyrinthe parfait a encore ses culs-de-sac
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le labyrinthe tressé »
      Alors le compteur de l'atelier affiche 35 passages pour 35 attendus
      Quand je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi
      Et la bulle du livre dit « Pas encore tressé. »
      Et la bulle du livre dit « ✅ Tout est relié. »
      Et la bulle du livre dit « 0 boucle : 35 passages au lieu de 35. »
      Et le plateau de l'atelier montre au moins 2 cases en orange

    Scénario: J'ouvre chaque cul-de-sac : le labyrinthe est tressé, et il a des boucles
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le labyrinthe tressé »
      Quand j'ouvre chaque cul-de-sac de l'atelier en cassant un de ses murs
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe réussi
      Et la bulle du livre dit « Bravo, ton labyrinthe est tressé ! »
      Et la bulle du livre dit « ✅ Plus aucun cul-de-sac. »
      Et la bulle du livre dit « Défi : pouvais-tu en ouvrir moins ? »
      Et le plateau de l'atelier ne montre aucune case en orange

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Des culs-de-sac partout » : je parie « 4 », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Des culs-de-sac partout »
      Alors mon hypothèse demande « Regarde le labyrinthe à droite. Combien a-t-il de culs-de-sac ? »
      Et le bouton « Remontre-moi les culs-de-sac » du texte est encore caché
      Quand j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 4 culs-de-sac. Le résultat : 4 culs-de-sac. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi les culs-de-sac » du texte est maintenant visible

    Scénario: Page « Des culs-de-sac partout » : je parie « 10 », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Des culs-de-sac partout »
      Alors mon hypothèse demande « Regarde le labyrinthe à droite. Combien a-t-il de culs-de-sac ? »
      Et le bouton « Remontre-moi les culs-de-sac » du texte est encore caché
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 culs-de-sac. Le résultat : 4 culs-de-sac. Il y a 6 culs-de-sac d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Remontre-moi les culs-de-sac » du texte est maintenant visible

    Scénario: Page « Tresser : ouvrir les culs-de-sac » : je parie « 4 », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Tresser : ouvrir les culs-de-sac »
      Alors mon hypothèse demande « Ce labyrinthe a 4 culs-de-sac (en orange). Combien de murs va-t-on casser pour le tresser ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 4 murs. Le résultat : 4 murs. Pile la bonne valeur ! Ici, aucun mur ne séparait deux culs-de-sac : un mur par cul-de-sac. »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Tresser : ouvrir les culs-de-sac » : je parie « 6 », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Tresser : ouvrir les culs-de-sac »
      Alors mon hypothèse demande « Ce labyrinthe a 4 culs-de-sac (en orange). Combien de murs va-t-on casser pour le tresser ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand j'écris « 6 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 6 murs. Le résultat : 4 murs. Il y a 2 murs d'écart : le résultat est plus petit que ce que tu pensais. Ici, aucun mur ne séparait deux culs-de-sac : un mur par cul-de-sac. »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Ce n'est plus un labyrinthe parfait » : je parie « Une boucle (deux chemins) », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Ce n'est plus un labyrinthe parfait »
      Alors mon hypothèse demande « Le labyrinthe parfait est maintenant tressé (plus de culs-de-sac). Est-il encore parfait ? »
      Et la suite du texte « Règle 1 : toujours vraie. On n'a fait que casser des murs, jamais en remettre : ce qui » est encore cachée
      Quand je choisis la carte « Une boucle (deux chemins) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une boucle (deux chemins). C'est bien ce qui se passe ! »
      Et la suite du texte « Règle 1 : toujours vraie. On n'a fait que casser des murs, jamais en remettre : ce qui » est maintenant visible

    Scénario: Page « Ce n'est plus un labyrinthe parfait » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Ce n'est plus un labyrinthe parfait »
      Alors mon hypothèse demande « Le labyrinthe parfait est maintenant tressé (plus de culs-de-sac). Est-il encore parfait ? »
      Et la suite du texte « Règle 1 : toujours vraie. On n'a fait que casser des murs, jamais en remettre : ce qui » est encore cachée
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle (deux chemins). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la suite du texte « Règle 1 : toujours vraie. On n'a fait que casser des murs, jamais en remettre : ce qui » est maintenant visible

    Scénario: Page « Ce n'est plus un labyrinthe parfait » : je parie « Une boucle ET des cases coupées », et la comparaison dit « Il n'y a qu'une boucle »
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Ce n'est plus un labyrinthe parfait »
      Quand je choisis la carte « Une boucle ET des cases coupées » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : une boucle et des cases coupées. Il n'y a qu'une boucle (deux chemins) : la moitié de ton hypothèse se vérifie. »

    Scénario: Page « Regarde, pas à pas » : je parie « 40 », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Le film part d'un labyrinthe parfait 6 × 6, puis le tresse. À la fin, combien de passages affichera le compteur ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Remarque : on ne fabrique jamais de nouveau cul-de-sac, puisqu'on ne fait qu'ajouter des » est encore cachée
      Quand j'écris « 40 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 40 passages. Le résultat : 40 passages. Pile la bonne valeur ! 40 passages = 35 + 5 murs cassés : 5 boucles. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Remarque : on ne fabrique jamais de nouveau cul-de-sac, puisqu'on ne fait qu'ajouter des » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 35 », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Le film part d'un labyrinthe parfait 6 × 6, puis le tresse. À la fin, combien de passages affichera le compteur ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Remarque : on ne fabrique jamais de nouveau cul-de-sac, puisqu'on ne fait qu'ajouter des » est encore cachée
      Quand j'écris « 35 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 35 passages. Le résultat : 40 passages. Il y a 5 passages d'écart : le résultat est plus grand que ce que tu pensais. 40 passages = 35 + 5 murs cassés : 5 boucles. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Remarque : on ne fabrique jamais de nouveau cul-de-sac, puisqu'on ne fait qu'ajouter des » est maintenant visible

    Scénario: Page « Pourquoi c'est plus difficile » : je parie « Non, on revient au départ sans lui », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Pourquoi c'est plus difficile »
      Alors mon hypothèse demande « Dans ce labyrinthe tressé, on part de A1, la main droite sur le mur. Trouvera-t-on le trésor ? »
      Et le bouton « Remontre-moi la main droite dans le labyrinthe tressé » du texte est encore caché
      Quand je choisis la carte « Non, on revient au départ sans lui » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Non, on revient au départ sans lui. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi la main droite dans le labyrinthe tressé » du texte est maintenant visible

    Scénario: Page « Pourquoi c'est plus difficile » : je parie « Oui, on finit par le trouver », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe tressé » ouvert à la page « Pourquoi c'est plus difficile »
      Alors mon hypothèse demande « Dans ce labyrinthe tressé, on part de A1, la main droite sur le mur. Trouvera-t-on le trésor ? »
      Et le bouton « Remontre-moi la main droite dans le labyrinthe tressé » du texte est encore caché
      Quand je choisis la carte « Oui, on finit par le trouver » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, on finit par le trouver. Ce qui arrive : Non, on revient au départ sans lui. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi la main droite dans le labyrinthe tressé » du texte est maintenant visible
