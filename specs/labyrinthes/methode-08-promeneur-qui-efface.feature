# language: fr
# Rayon Labyrinthes — le livre « Le promeneur qui efface ses boucles » (livre.html?l=labyrinthes/wilson).
# Code : rayons/labyrinthes/livres/wilson.js (les pages), rayons/labyrinthes/boite/methodes/wilson.js (la méthode de référence),
#        rayons/labyrinthes/boite/livre-methode.js, rayons/labyrinthes/boite/film.js (« Regarder »), rayons/labyrinthes/boite/jeu.js et rayons/labyrinthes/boite/juge.js (« À toi de jouer »), rayons/labyrinthes/boite/hypotheses.js (les variantes).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le promeneur qui efface ses boucles
  Un promeneur part d'une case libre et marche au hasard jusqu'au labyrinthe, en effaçant ses boucles.

  Règle: À toi de jouer — le juge se tait pendant que je fabrique, puis il rejoue ma partie avec mes dés

    Scénario: Je suis la méthode un moment, puis je fais valider trop tôt : rien n'est faux, ce n'est pas fini
      # Avec de vrais dés, cette promenade peut durer des centaines de pas : la partie entière est jouée
      # sans navigateur dans 00-garantie-et-juge.feature.
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Le promeneur qui efface ses boucles »
      Quand je suis la méthode sans me tromper pendant 12 gestes
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur que je répare tout de suite avec « ↶ Annuler » n'est jamais signalée
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Le promeneur qui efface ses boucles »
      Quand je suis la méthode sans me tromper pendant 3 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je touche le bouton « ↶ Annuler »
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur sur laquelle je continue à construire est montrée, et je peux reprendre juste avant
      Étant donné la page « À toi de jouer » du livre des labyrinthes « Le promeneur qui efface ses boucles »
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
      Étant donné le livre « Le promeneur qui efface ses boucles » ouvert
      Alors le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs, avec le programme de cette méthode

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Regarde, pas à pas » : je parie « 67 », et c'est ce qui arrive
      Étant donné le livre « Le promeneur qui efface ses boucles » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Combien de pas feront tous les promeneurs ensemble, sur la grille 4 × 4 ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ (ou ⏵ Tout seul) et lis la bulle. Cases grises : le labyrinthe. » est encore cachée
      Quand j'écris « 67 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 67 pas. Le résultat : 67 pas. »
      Et la comparaison de mon hypothèse dit « Compte aussi les pas effacés avec les boucles : ils n'ont rien laissé dans le labyrinthe. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ (ou ⏵ Tout seul) et lis la bulle. Cases grises : le labyrinthe. » est maintenant visible

    # CONSTATS commun n° 10 : une hypothèse exactement égale au résultat est commentée « Presque pile ! » au lieu de « Pile la bonne valeur ! ».
    @bug
    Scénario: Défaut : je parie exactement 67 pas, et le livre répond « Presque pile ! »
      Étant donné le livre « Le promeneur qui efface ses boucles » ouvert à la page « Regarde, pas à pas »
      Quand j'écris « 67 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 67 pas. Presque pile ! »

    Scénario: Page « Regarde, pas à pas » : je parie « 300 », et la comparaison m'explique l'écart
      Étant donné le livre « Le promeneur qui efface ses boucles » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Combien de pas feront tous les promeneurs ensemble, sur la grille 4 × 4 ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ (ou ⏵ Tout seul) et lis la bulle. Cases grises : le labyrinthe. » est encore cachée
      Quand j'écris « 300 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 300 pas. Le résultat : 67 pas. Le résultat est 4 fois plus petit que ce que tu pensais. Compte aussi les pas effacés avec les boucles : ils n'ont rien laissé dans le labyrinthe. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ (ou ⏵ Tout seul) et lis la bulle. Cases grises : le labyrinthe. » est maintenant visible

    Scénario: Page « Un seul chemin pour entrer » : je parie « Une boucle (deux chemins) », et c'est ce qui arrive
      Étant donné le livre « Le promeneur qui efface ses boucles » ouvert à la page « Un seul chemin pour entrer »
      Alors mon hypothèse demande « Et si on n'effaçait pas les boucles, et qu'on cassait les murs de tout le trajet de chaque promeneur ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Une boucle (deux chemins) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une boucle (deux chemins). C'est bien ce qui se passe ! Le dessin montre le trajet du premier promeneur : ses boucles sont déjà là (les cases blanches attendent les promeneurs suivants). »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Un seul chemin pour entrer » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « Le promeneur qui efface ses boucles » ouvert à la page « Un seul chemin pour entrer »
      Alors mon hypothèse demande « Et si on n'effaçait pas les boucles, et qu'on cassait les murs de tout le trajet de chaque promeneur ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle (deux chemins). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi » du texte est maintenant visible
