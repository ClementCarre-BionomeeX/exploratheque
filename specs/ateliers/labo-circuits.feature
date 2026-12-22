# language: fr
# Rayon Les robots — planche « ⚡ L'électricité » : le calculateur de circuits et le labo des circuits.
# Code : rayons/robots/circuits/solveur.js (analyse nodale, courant continu), bac.js (le bac à sable),
#        plans.js (circuits tout prêts), livres/labo-circuits.js (les défis).

Fonctionnalité: Le labo des circuits
  Des piles, des fils, des lampes, des LED, des résistances, des interrupteurs : le calculateur trouve les tensions
  et les courants (lois de Kirchhoff) ; le bac à sable montre ce qui s'allume, ce qui grille, et les courts-circuits.

  Règle: Le calculateur fait les mêmes comptes qu'à la main (moteur, sans navigateur)

    Scénario: Deux résistances en série
      Étant donné une pile de 9 V (résistance interne 1 Ω), une résistance de 100 Ω puis une de 200 Ω, en série
      Alors le courant vaut 9 ÷ 301 ampère, le même dans les deux résistances
      Et les tensions des deux résistances s'additionnent pour faire la tension aux bornes de la pile

    Scénario: Une LED à l'envers ne laisse pas passer le courant
      Étant donné une pile de 9 V, une résistance de 470 Ω et une LED rouge branchée à l'envers
      Alors la LED est bloquée et le courant est presque nul

    Scénario: Un fil seul sur une pile, c'est un court-circuit
      Étant donné une pile ronde de 1,5 V reliée par un simple fil
      Alors le calculateur détecte un court-circuit

  # Ici le défi est choisi et le circuit posé par le programme (les phrases le disent) : on vérifie le juge des défis.
  # Les vrais gestes sur le plan de travail sont décrits dans la règle suivante.
  @navigateur
  Règle: Le juge des défis du labo des circuits

    Contexte:
      Étant donné le livre « Le labo des circuits » ouvert à la page « Les défis »

    Scénario: Allumer une LED sans la griller
      Quand le défi « Allume une LED sans la griller » est choisi et le circuit tout prêt « une pile de 9 V, une résistance de 470 Ω et une LED rouge, à la file » est posé sur le plan de travail
      Alors la LED du plan de travail brille
      Et le défi « Allume une LED sans la griller » du labo est noté réussi dans le livre

    Scénario: Une LED seule sur 9 V grille, et le défi n'est pas réussi
      Quand le défi « Allume une LED sans la griller » est choisi et le circuit tout prêt « une pile de 9 V et une LED rouge, sans résistance » est posé sur le plan de travail
      Alors la LED du plan de travail a grillé
      Et le défi « Allume une LED sans la griller » du labo n'est pas noté réussi dans le livre

    Scénario: Deux lampes en série ne brillent pas fort ; en parallèle, si
      Quand le défi « Deux lampes qui brillent fort » est choisi et le circuit tout prêt « une pile plate et deux lampes à la file » est posé sur le plan de travail
      Alors le défi « Deux lampes qui brillent fort » du labo n'est pas noté réussi dans le livre
      Quand le défi « Deux lampes qui brillent fort » est choisi et le circuit tout prêt « une pile plate et deux lampes, chacune sur sa boucle » est posé sur le plan de travail
      Alors le défi « Deux lampes qui brillent fort » du labo est noté réussi dans le livre

    Scénario: Le va-et-vient : chaque inverseur allume et éteint
      Quand le défi « Le va-et-vient, toi-même » est choisi et le circuit tout prêt « une pile plate, une lampe et deux inverseurs » est posé sur le plan de travail
      Et le premier inverseur est basculé, puis le second, puis le premier
      Alors le défi « Le va-et-vient, toi-même » du labo est noté réussi dans le livre

    Scénario: Mesurer 3 V avec deux piles rondes à la file
      Quand le défi « Mesure 3 V » est choisi et deux piles rondes sont posées à la file sur le plan de travail
      Et le multimètre est posé aux deux bouts des piles
      Alors le défi « Mesure 3 V » du labo est noté réussi dans le livre

  # Les étapes de cette règle sont dans tests/specs-etapes/robots-commun.mjs et robots-electricite.mjs.
  # Sur le plan de travail, un point se nomme (colonne, rangée) en comptant depuis le coin en haut à gauche.
  @navigateur
  Règle: Le plan d'abord : avant de construire, je choisis mon plan (une seule réponse)

    Contexte:
      Étant donné le livre « Le labo des circuits » ouvert à la page « Les défis »

    Scénario: Le plan de travail reste fermé tant que je n'ai pas choisi mon plan
      Quand je touche le bouton « 2. Allume une LED sans la griller »
      Alors je lis « Allume une LED sans la griller — Une LED toute seule sur une pile de 9 V grille. » dans l'appli
      Et je lis « Choisis d'abord ton plan (juste au-dessus), puis le plan de travail s'ouvre. » sur le bandeau d'attente de l'appli
      Et l'appli attend mon hypothèse : elle ne se laisse pas toucher

    Scénario: Un plan qui surprend : la règle est expliquée, puis le plan de travail s'ouvre
      Quand je touche le bouton « 2. Allume une LED sans la griller »
      Et je choisis la carte « rien : la retourner suffit » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le bon plan : une résistance, à la file avec elle. Une surprise »
      Et la comparaison de mon hypothèse dit « Sans résistance, rien ne limite le courant : la LED grille. Et la patte longue vers le + ! »
      Et l'appli n'attend plus mon hypothèse : elle se laisse toucher

    Scénario: Je construis moi-même la boucle du défi 1
      Quand je touche le bouton « 1. Allume une lampe »
      Et je choisis la carte « une boucle fermée : de la pile à la lampe, et retour à la pile » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! Le courant doit faire tout le tour : sortir par le + et revenir par le −. »
      Quand je touche le bouton « 🔋 pile »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (1, 2)
      Et je touche le bouton « 💡 lampe »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (2, 1)
      Et je touche le bouton « 〰️ fil »
      Et je touche, sur le plan de travail, le trait entre le point (2, 1) et le point (2, 2)
      Et je touche, sur le plan de travail, le trait entre le point (1, 2) et le point (2, 2)
      Alors 1 lampe du plan de travail est allumée
      Et je lis « 🎉 Défi réussi : Allume une lampe ! Choisis le suivant. » dans l'appli

  @navigateur
  Règle: Le grand plan de travail garde mon circuit

    Scénario: Mon circuit est encore là quand je rouvre le livre
      Étant donné le livre « Le labo des circuits » ouvert à la page « Bienvenue au labo »
      Quand je touche le bouton « 🔋 pile »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (1, 2)
      Et je touche le bouton « 💡 lampe »
      Et je touche, sur le plan de travail, le trait entre le point (1, 1) et le point (2, 1)
      Et je touche le bouton « 〰️ fil »
      Et je touche, sur le plan de travail, le trait entre le point (2, 1) et le point (2, 2)
      Et je touche, sur le plan de travail, le trait entre le point (1, 2) et le point (2, 2)
      Alors 1 lampe du plan de travail est allumée
      Quand je rouvre le livre « Le labo des circuits » à la page « Bienvenue au labo »
      Alors 1 lampe du plan de travail est allumée
