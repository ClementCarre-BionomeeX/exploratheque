# language: fr
# Rayon Labyrinthes — le livre « La promenade au hasard » (livre.html?l=labyrinthes/aldous-broder).
# Code : rayons/labyrinthes/livres/aldous-broder.js (les pages), rayons/labyrinthes/boite/methodes/aldous-broder.js (la méthode de référence),
#        rayons/labyrinthes/boite/livre-methode.js, rayons/labyrinthes/boite/film.js (« Regarder »), rayons/labyrinthes/boite/jeu.js et rayons/labyrinthes/boite/juge.js (« À toi de jouer »), rayons/labyrinthes/boite/hypotheses.js (les variantes).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: La promenade au hasard
  Le pion se promène au hasard : il ne casse un mur que pour entrer dans une case jamais visitée.

  Règle: À toi de jouer — le juge se tait pendant que je fabrique, puis il rejoue ma partie avec mes dés

    Scénario: Je suis la méthode un moment, puis je fais valider trop tôt : rien n'est faux, ce n'est pas fini
      # Avec de vrais dés, cette promenade peut durer des centaines de pas : la partie entière est jouée
      # sans navigateur dans 00-garantie-et-juge.feature.
      Étant donné la page « À toi de jouer » du livre des labyrinthes « La promenade au hasard »
      Quand je suis la méthode sans me tromper pendant 12 gestes
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur que je répare tout de suite avec « ↶ Annuler » n'est jamais signalée
      Étant donné la page « À toi de jouer » du livre des labyrinthes « La promenade au hasard »
      Quand je suis la méthode sans me tromper pendant 3 gestes
      Et je touche un mur que la méthode ne demande pas
      Et je touche le bouton « ↶ Annuler »
      Et je fais valider mon labyrinthe, en passant le ralenti
      Alors le juge dit que tout est juste pour l'instant, mais pas fini

    Scénario: Une erreur sur laquelle je continue à construire est montrée, et je peux reprendre juste avant
      Étant donné la page « À toi de jouer » du livre des labyrinthes « La promenade au hasard »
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
      Étant donné le livre « La promenade au hasard » ouvert
      Alors le bouton « 🧩 Voir en blocs » mène à l'atelier à blocs, avec le programme de cette méthode

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Regarde, pas à pas » : je parie « 273 », et c'est ce qui arrive
      Étant donné le livre « La promenade au hasard » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Combien de pas le pion fera-t-il (avec ou sans casser de mur) avant d'avoir visité les 16 cases ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ (ou ⏵ Tout seul) et lis la bulle. Les cases grises sont » est encore cachée
      Quand j'écris « 273 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 273 pas. »
      Et la comparaison de mon hypothèse dit « Seuls 15 de ces pas ont cassé un mur : tous les autres ont traversé des cases déjà visitées, comme un fantôme. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ (ou ⏵ Tout seul) et lis la bulle. Les cases grises sont » est maintenant visible

    # CONSTATS labyrinthes n° 2 : le nombre écrit est arrondi sur l'échelle (273 devient 270) ; on ne peut pas parier la valeur exacte.
    @bug
    Scénario: Défaut : j'écris 273, mon hypothèse verrouillée devient « 270 pas »
      Étant donné le livre « La promenade au hasard » ouvert à la page « Regarde, pas à pas »
      Quand j'écris « 273 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 270 pas. Le résultat : 273 pas. »

    Scénario: Page « Regarde, pas à pas » : je parie « 30 », et la comparaison m'explique l'écart
      Étant donné le livre « La promenade au hasard » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse demande « Combien de pas le pion fera-t-il (avec ou sans casser de mur) avant d'avoir visité les 16 cases ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ (ou ⏵ Tout seul) et lis la bulle. Les cases grises sont » est encore cachée
      Quand j'écris « 30 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 30 pas. Le résultat : 273 pas. Le résultat est 9 fois plus grand que ce que tu pensais. Seuls 15 de ces pas ont cassé un mur : tous les autres ont traversé des cases déjà visitées, comme un fantôme. »
      Et le film est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ (ou ⏵ Tout seul) et lis la bulle. Les cases grises sont » est maintenant visible

    Scénario: Page « Une seule porte par case nouvelle » : je parie « Une boucle (deux chemins) », et c'est ce qui arrive
      Étant donné le livre « La promenade au hasard » ouvert à la page « Une seule porte par case nouvelle »
      Alors mon hypothèse demande « Et si on cassait chaque mur qu'on traverse, même vers une case déjà visitée ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Une boucle (deux chemins) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une boucle (deux chemins). C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Une seule porte par case nouvelle » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « La promenade au hasard » ouvert à la page « Une seule porte par case nouvelle »
      Alors mon hypothèse demande « Et si on cassait chaque mur qu'on traverse, même vers une case déjà visitée ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle (deux chemins). Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi » du texte est maintenant visible
