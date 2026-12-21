# language: fr
# Rayon Labyrinthes — le livre « Le labyrinthe fractal » (livre.html?l=labyrinthes/fractal).
# Code : rayons/labyrinthes/livres/fractal.js, rayons/labyrinthes/boite/methodes/fractal.js, rayons/labyrinthes/boite/bizarres.js, rayons/labyrinthes/boite/atelier.js.
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le labyrinthe fractal
  Un petit labyrinthe modèle, recopié dans chacune de ses cases, avec une seule porte entre deux blocs voisins.

  Règle: À toi de jouer — le même petit labyrinthe dans chaque bloc, et une seule porte entre deux blocs

    Scénario: Je fabrique un labyrinthe fractal 4 × 4 (modèle 2 × 2)
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le labyrinthe fractal »
      Quand je fabrique, en touchant les murs un par un, un labyrinthe fractal, copie par copie
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe réussi
      Et la bulle du livre dit « Le bloc en haut à gauche est un petit labyrinthe parfait (3 passages pour 4 cases). »
      Et la bulle du livre dit « Tous les blocs sont des copies exactes du modèle. »
      Et la bulle du livre dit « Une seule porte entre deux blocs, exactement là où le modèle a un passage. »

    Scénario: Un bloc qui n'est plus une copie du modèle est montré en orange
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le labyrinthe fractal »
      Quand je fabrique, en touchant les murs un par un, un labyrinthe fractal, copie par copie
      Et je remets le mur d'un passage dans l'atelier, le dernier que j'ai cassé
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi

    Scénario: La grille vide : le modèle n'est pas encore un labyrinthe parfait
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « Le labyrinthe fractal »
      Quand je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi
      Et la bulle du livre dit « Le bloc en haut à gauche (le modèle) n'est pas un labyrinthe parfait : il n'est pas tout relié. »

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Encore plus loin » : je parie « 256 », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe fractal » ouvert à la page « Encore plus loin »
      Alors mon hypothèse demande « À droite : un modèle 2 × 2, niveau 3. Au niveau 4, combien de cases en tout aura le labyrinthe ? »
      Et la suite du texte « Choisis un modèle et un niveau sous la grille. » est encore cachée
      Quand j'écris « 256 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 256 cases. Le résultat : 256 cases. Pile la bonne valeur ! Niveau 3 : 8 × 8 = 64 cases. Niveau 4 : côté 16, donc 16 × 16 = 256 cases, 4 fois plus. »
      Et la suite du texte « Choisis un modèle et un niveau sous la grille. » est maintenant visible

    Scénario: Page « Encore plus loin » : je parie « 64 », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe fractal » ouvert à la page « Encore plus loin »
      Alors mon hypothèse demande « À droite : un modèle 2 × 2, niveau 3. Au niveau 4, combien de cases en tout aura le labyrinthe ? »
      Et la suite du texte « Choisis un modèle et un niveau sous la grille. » est encore cachée
      Quand j'écris « 64 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 64 cases. Le résultat : 256 cases. Il y a 192 cases d'écart : le résultat est plus grand que ce que tu pensais. Niveau 3 : 8 × 8 = 64 cases. Niveau 4 : côté 16, donc 16 × 16 = 256 cases, 4 fois plus. »
      Et la suite du texte « Choisis un modèle et un niveau sous la grille. » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 80 », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe fractal » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Le film fabrique un labyrinthe parfait de 9 × 9 = 81 cases. À la fin, combien de passages (murs cassés) affichera le compteur ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Surveille le compteur : 9 blocs × 8 passages, plus 8 portes = 80. Et 81 cases − 1 = 80 ! » est encore cachée
      Quand j'écris « 80 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 80 passages. Le résultat : 80 passages. Pile la bonne valeur ! »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Surveille le compteur : 9 blocs × 8 passages, plus 8 portes = 80. Et 81 cases − 1 = 80 ! » est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 81 », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe fractal » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Le film fabrique un labyrinthe parfait de 9 × 9 = 81 cases. À la fin, combien de passages (murs cassés) affichera le compteur ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Surveille le compteur : 9 blocs × 8 passages, plus 8 portes = 80. Et 81 cases − 1 = 80 ! » est encore cachée
      Quand j'écris « 81 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 81 passages. Le résultat : 80 passages. Il y a 1 passage d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Surveille le compteur : 9 blocs × 8 passages, plus 8 portes = 80. Et 81 cases − 1 = 80 ! » est maintenant visible

    Scénario: Page « Et avec deux portes ? » : je parie « Une boucle (deux chemins) », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe fractal » ouvert à la page « Et avec deux portes ? »
      Alors mon hypothèse demande « On ouvre deux portes entre deux blocs voisins, au lieu d'une. Que devient le labyrinthe ? »
      Et le bouton « Remontre-moi deux portes » du texte est encore caché
      Quand je choisis la carte « Une boucle (deux chemins) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une boucle (deux chemins). C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi deux portes » du texte est maintenant visible

    Scénario: Page « Et avec deux portes ? » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe fractal » ouvert à la page « Et avec deux portes ? »
      Alors mon hypothèse demande « On ouvre deux portes entre deux blocs voisins, au lieu d'une. Que devient le labyrinthe ? »
      Et le bouton « Remontre-moi deux portes » du texte est encore caché
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle (deux chemins). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi deux portes » du texte est maintenant visible

    Scénario: Page « Et avec deux portes ? » : je parie « Des cases coupées du reste », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe fractal » ouvert à la page « Et avec deux portes ? »
      Alors une des hypothèses de la page demande « Et si on oublie une porte entre deux blocs ? »
      Quand à la question « Et si on oublie une porte entre deux blocs ? », je choisis la carte « Des cases coupées du reste »
      Et à la question « Et si on oublie une porte entre deux blocs ? », je verrouille
      Alors à la question « Et si on oublie une porte entre deux blocs ? », la comparaison dit « Ton hypothèse : Des cases coupées du reste. C'est bien ce qui se passe ! »

    Scénario: Page « Et avec deux portes ? » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe fractal » ouvert à la page « Et avec deux portes ? »
      Alors une des hypothèses de la page demande « Et si on oublie une porte entre deux blocs ? »
      Quand à la question « Et si on oublie une porte entre deux blocs ? », je choisis la carte « Toujours parfait »
      Et à la question « Et si on oublie une porte entre deux blocs ? », je verrouille
      Alors à la question « Et si on oublie une porte entre deux blocs ? », la comparaison dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Des cases coupées du reste. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
