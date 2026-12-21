# language: fr
# Rayon Labyrinthes — le livre « La course des chercheurs » (livre.html?l=labyrinthes/course).
# Code : rayons/labyrinthes/livres/course.js, rayons/labyrinthes/chemins/course.js (la course, les statistiques), chemins/chercheurs.js (les 9 chercheurs).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: La course des chercheurs
  Les neuf méthodes de recherche courent sur le même labyrinthe : qui regarde le moins de cases ?

  Règle: Sur la ligne de départ — les chercheurs sont côte à côte, et la course ne part qu'après mon pari

    Scénario: Tant que je n'ai pas parié, « ▶ Départ ! » est éteint
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Sur la ligne de départ »
      Alors la course montre un labyrinthe par chercheur, avec son nom
      Et le bouton « Départ » de la course est éteint tant que je n'ai pas parié

    Scénario: Mon pari verrouillé donne le départ, et la bulle annonce qui a regardé le moins de cases
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Sur la ligne de départ »
      Quand je choisis la carte « Le glouton » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle finit par dire « 🏁 Arrivée ! Le moins de cases regardées : 🏃 Le glouton »
      Et le bouton « Départ » de la course marche

    Scénario: « 🏁 Une autre course » rouvre le pari et éteint de nouveau le départ
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Sur la ligne de départ »
      Quand je choisis la carte « Le glouton » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle finit par dire « 🏁 Arrivée ! »
      Quand je touche « 🏁 Une autre course »
      Alors une nouvelle manche de mon hypothèse est ouverte : plus de comparaison, les cartes se laissent choisir
      Et le bouton « Départ » de la course est éteint tant que je n'ai pas parié

  Règle: Lancer 200 fois — après mon pari, le livre fait courir tout le monde sur 200 labyrinthes et montre les moyennes

    Scénario: Tant que je n'ai pas parié, « 🎲 Lancer 200 fois » est éteint ; ensuite le tableau montre une barre par chercheur
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Lancer 200 fois »
      Alors le bouton « Lancer 200 fois » de la course est éteint tant que je n'ai pas parié
      Quand je choisis la carte « Le glouton » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors le tableau de la course montre une barre par chercheur
      Et le titre du tableau de la course dit « Moyenne des cases regardées, sur 200 labyrinthes »
      Et la bulle finit par dire « le moins de cases regardées en moyenne : 🏃 Le glouton »

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Sur la ligne de départ » : je parie « Le glouton », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Sur la ligne de départ »
      Alors mon hypothèse me demande « Sur ce labyrinthe, qui regardera le moins de cases pour trouver le fromage ? »
      Et la suite du texte « Appuie sur ▶ Départ ! pour revoir la course. Change la taille ou la sorte : le gagnant » est encore cachée
      Quand je choisis la carte « Le glouton » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le glouton. C'est bien ce qui se passe ! »
      Et la suite du texte « Appuie sur ▶ Départ ! pour revoir la course. Change la taille ou la sorte : le gagnant » est maintenant visible

    Scénario: Page « Sur la ligne de départ » : je parie « Main sur le mur », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Sur la ligne de départ »
      Alors mon hypothèse me demande « Sur ce labyrinthe, qui regardera le moins de cases pour trouver le fromage ? »
      Et la suite du texte « Appuie sur ▶ Départ ! pour revoir la course. Change la taille ou la sorte : le gagnant » est encore cachée
      Quand je choisis la carte « Main sur le mur » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Main sur le mur. Ce qui se passe : Le glouton. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la suite du texte « Appuie sur ▶ Départ ! pour revoir la course. Change la taille ou la sorte : le gagnant » est maintenant visible

    Scénario: Page « À l'aveugle » : je parie « 4 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « À l'aveugle »
      Alors mon hypothèse me demande « À l'aveugle, combien des 9 chercheurs pourront courir ? »
      Et la suite du texte « Appuie sur ▶ Départ ! et regarde le brouillard se dissiper derrière chaque souris. » est encore cachée
      Quand j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 4 chercheurs. Le résultat : 4 chercheurs. Pile la bonne valeur ! Les souris : ✋ 🧭 ✏️ 🧵. »
      Et la suite du texte « Appuie sur ▶ Départ ! et regarde le brouillard se dissiper derrière chaque souris. » est maintenant visible

    Scénario: Page « À l'aveugle » : je parie « 9 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « À l'aveugle »
      Alors mon hypothèse me demande « À l'aveugle, combien des 9 chercheurs pourront courir ? »
      Et la suite du texte « Appuie sur ▶ Départ ! et regarde le brouillard se dissiper derrière chaque souris. » est encore cachée
      Quand j'écris « 9 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 9 chercheurs. Le résultat : 4 chercheurs. Il y a 5 chercheurs d'écart : le résultat est plus petit que ce que tu pensais. Les souris : ✋ 🧭 ✏️ 🧵. »
      Et la suite du texte « Appuie sur ▶ Départ ! et regarde le brouillard se dissiper derrière chaque souris. » est maintenant visible

    Scénario: Page « Lancer 200 fois » : je parie « Le glouton », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Lancer 200 fois »
      Alors mon hypothèse me demande « Sur 200 labyrinthes, qui regardera le moins de cases en moyenne ? »
      Et le bouton « Relance 200 fois » du texte est encore caché
      Quand je choisis la carte « Le glouton » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le glouton. C'est bien ce qui se passe ! »
      Et le bouton « Relance 200 fois » du texte est maintenant visible

    Scénario: Page « Lancer 200 fois » : je parie « Main sur le mur », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Lancer 200 fois »
      Alors mon hypothèse me demande « Sur 200 labyrinthes, qui regardera le moins de cases en moyenne ? »
      Et le bouton « Relance 200 fois » du texte est encore caché
      Quand je choisis la carte « Main sur le mur » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Main sur le mur. Ce qui se passe : Le glouton. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Relance 200 fois » du texte est maintenant visible

    Scénario: Page « Selon la fabrication » : je parie « 19 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Selon la fabrication »
      Alors mon hypothèse me demande « Sur les labyrinthes 10 × 10 (100 cases) de l'arbre binaire, combien de cases 🏃 le glouton regardera-t-il en moyenne ? »
      Et le bouton « Remontre-moi le tableau » du texte est encore caché
      Quand j'écris « 19 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 19 cases. Le résultat : 19 cases. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi le tableau » du texte est maintenant visible

    Scénario: Page « Selon la fabrication » : je parie « 50 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La course des chercheurs » ouvert à la page « Selon la fabrication »
      Alors mon hypothèse me demande « Sur les labyrinthes 10 × 10 (100 cases) de l'arbre binaire, combien de cases 🏃 le glouton regardera-t-il en moyenne ? »
      Et le bouton « Remontre-moi le tableau » du texte est encore caché
      Quand j'écris « 50 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 50 cases. Le résultat : 19 cases. Il y a 31 cases d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Remontre-moi le tableau » du texte est maintenant visible
