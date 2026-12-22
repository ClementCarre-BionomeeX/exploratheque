# language: fr
# Rayon Labyrinthes — le livre « Le labyrinthe qui pousse tout seul » (livre.html?l=labyrinthes/automate).
# Code : rayons/labyrinthes/livres/automate.js, rayons/labyrinthes/boite/cellules.js (l'automate, la mesure, les réparations).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le labyrinthe qui pousse tout seul
  Un automate cellulaire (règle B3/S1234) fait pousser des murs tout seul… sans aucune garantie :
  le livre le mesure, puis le répare étape par étape.

  Règle: Change la règle — je règle les nombres de naissance et de survie, et je fais pousser génération par génération

    Scénario: « Génération ▶ » avance d'une génération, « ↺ Génération 0 » revient au départ
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Change la règle »
      Alors l'automate affiche « Génération 0 · B3/S1234 »
      Quand je touche « Génération ▶ » sous l'automate
      Alors l'automate affiche « Génération 1 · B3/S1234 »
      Quand je touche « Génération ▶ » sous l'automate
      Alors l'automate affiche « Génération 2 · B3/S1234 »
      Quand je touche « ↺ Génération 0 » sous l'automate
      Alors l'automate affiche « Génération 0 · B3/S1234 »

    Scénario: Je change la règle : un modèle tout prêt, puis un nombre à la main
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Change la règle »
      Alors le nombre 3 de la rangée « Naissance B » de la règle est allumé
      Et le nombre 4 de la rangée « Survie S » de la règle est allumé
      Quand je touche « Jeu de la vie (B3/S23) » sous l'automate
      Alors l'automate affiche « Génération 0 · B3/S23 »
      Et le nombre 4 de la rangée « Survie S » de la règle est éteint
      Quand je touche le nombre 6 de la rangée « Naissance B » de la règle
      Alors l'automate affiche « B36/S23 »
      Et le nombre 6 de la rangée « Naissance B » de la règle est allumé

    Scénario: Sur une grille vide, rien ne naît : l'automate est figé
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Change la règle »
      Quand je touche « 🧹 Vide » sous l'automate
      Et je touche « Génération ▶ » sous l'automate
      Alors l'automate affiche « Génération 0 · B3/S1234 · figé »

  Règle: Change la règle — « 📏 Mesurer » demande d'abord un pari ; toucher une carte verrouille le pari et lance la mesure

    Scénario: « 📏 Mesurer » sans pari renvoie vers « Mon hypothèse »
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Change la règle »
      Alors mon hypothèse demande « Ton labyrinthe, tel qu'il est à droite maintenant : que va dire la mesure ? »
      Quand je touche « 📏 Mesurer » sous l'automate
      Alors la bulle du livre dit « Avant de mesurer, parie dans « Mon hypothèse » : que va dire la mesure ? Ton pari lance la mesure. »

    Scénario: Je parie « Toujours parfait » sur la graine de départ : la mesure trouve des boucles et une case coupée
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Change la règle »
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Alors la bulle du livre dit « ❌ 2 morceaux : »
      Et la bulle du livre dit « ❌ 862 boucles (en rouge). »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle ET des cases coupées. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »

    Scénario: La bulle de la mesure accorde au singulier : « 1 case » et « 1 cul-de-sac »
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Change la règle »
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Alors la bulle du livre dit « ❌ 2 morceaux : 1 case (en violet) coupée du plus grand. »
      Et la bulle du livre dit « 🔢 1 cul-de-sac. »

    Scénario: Je parie « Une boucle ET des cases coupées » : c'est bien ce qui se passe, et je peux reparier pour une nouvelle mesure
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Change la règle »
      Quand je choisis la carte « Une boucle ET des cases coupées » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une boucle ET des cases coupées. C'est bien ce qui se passe ! »
      Quand je touche « 📏 Mesurer » sous l'automate
      Alors la bulle du livre dit « Avant de mesurer, parie dans « Mon hypothèse » »
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle ET des cases coupées. »

  Règle: Réparer — le texte ne promet pas plus que ce que fait la tresse

    Scénario: La page « 3) La tresse » dit « Presque plus de culs-de-sac »
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « 3) La tresse »
      Alors je lis « Presque plus de culs-de-sac, mais plein de boucles. » dans la page de gauche

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Deux sortes de grilles » : je parie « 9 », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Deux sortes de grilles »
      Alors mon hypothèse demande « Un petit labyrinthe de 4 × 4 cases (murs entre les cases) devient une grille de cellules. Combien de cellules de côté ? »
      Et le bouton « Remontre-moi le même labyrinthe dans les deux grilles » du texte est encore caché
      Quand j'écris « 9 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 9 cellules. Le résultat : 9 cellules. Pile la bonne valeur ! Sur une ligne : mur, case, mur, case, mur, case, mur, case, mur. 4 cases + 5 murs = 2 × 4 + 1 = 9. »
      Et le bouton « Remontre-moi le même labyrinthe dans les deux grilles » du texte est maintenant visible

    Scénario: Page « Deux sortes de grilles » : je parie « 8 », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Deux sortes de grilles »
      Alors mon hypothèse demande « Un petit labyrinthe de 4 × 4 cases (murs entre les cases) devient une grille de cellules. Combien de cellules de côté ? »
      Et le bouton « Remontre-moi le même labyrinthe dans les deux grilles » du texte est encore caché
      Quand j'écris « 8 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 8 cellules. Le résultat : 9 cellules. Il y a 1 cellule d'écart : le résultat est plus grand que ce que tu pensais. Sur une ligne : mur, case, mur, case, mur, case, mur, case, mur. 4 cases + 5 murs = 2 × 4 + 1 = 9. »
      Et le bouton « Remontre-moi le même labyrinthe dans les deux grilles » du texte est maintenant visible

    Scénario: Page « La règle B3/S1234 » : je parie « Elle s'écroule : du sol », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « La règle B3/S1234 »
      Alors mon hypothèse demande « La case entourée est un mur. Compte ses voisines murs (en orange) : 5. À la génération suivante, que devient-elle ? »
      Et la suite du texte « Touche une case de la grille : je compte ses voisines et je te dis ce qu'elle deviendra. » est encore cachée
      Quand je choisis la carte « Elle s'écroule : du sol » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle s'écroule : du sol. C'est bien ce qui se passe ! »
      Et la suite du texte « Touche une case de la grille : je compte ses voisines et je te dis ce qu'elle deviendra. » est maintenant visible

    Scénario: Page « La règle B3/S1234 » : je parie « Elle reste un mur », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « La règle B3/S1234 »
      Alors mon hypothèse demande « La case entourée est un mur. Compte ses voisines murs (en orange) : 5. À la génération suivante, que devient-elle ? »
      Et la suite du texte « Touche une case de la grille : je compte ses voisines et je te dis ce qu'elle deviendra. » est encore cachée
      Quand je choisis la carte « Elle reste un mur » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle reste un mur. Ce qui se passe : Elle s'écroule : du sol. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la suite du texte « Touche une case de la grille : je compte ses voisines et je te dis ce qu'elle deviendra. » est maintenant visible

    Scénario: Page « Génération par génération » : je parie « Une boucle ET des cases coupées », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Génération par génération »
      Alors mon hypothèse demande « Quand il aura fini de pousser, ce labyrinthe sera-t-il parfait ? »
      Et la suite du texte « Appuie sur Suivant ▶ pour passer d'une génération à la suivante, et lis la bulle. » est encore cachée
      Quand je choisis la carte « Une boucle ET des cases coupées » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une boucle ET des cases coupées. C'est bien ce qui se passe ! À la fin : 16 morceaux séparés et 8 boucles. Appuie sur Suivant ▶ sous la grille pour le voir pousser. »
      Et la suite du texte « Appuie sur Suivant ▶ pour passer d'une génération à la suivante, et lis la bulle. » est maintenant visible

    Scénario: Page « Génération par génération » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Génération par génération »
      Alors mon hypothèse demande « Quand il aura fini de pousser, ce labyrinthe sera-t-il parfait ? »
      Et la suite du texte « Appuie sur Suivant ▶ pour passer d'une génération à la suivante, et lis la bulle. » est encore cachée
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Une boucle ET des cases coupées. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. À la fin : 16 morceaux séparés et 8 boucles. »
      Et la suite du texte « Appuie sur Suivant ▶ pour passer d'une génération à la suivante, et lis la bulle. » est maintenant visible

    Scénario: Page « Personne ne regarde tout le labyrinthe » : je parie « 0 », et c'est ce qui arrive
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Personne ne regarde tout le labyrinthe »
      Alors mon hypothèse demande « On fait pousser l'automate avec 20 graines différentes. Combien de labyrinthes parfaits (tout relié, sans boucle) sur 20 ? »
      Et le bouton « Réessaie les 20 graines » du texte est encore caché
      Quand j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0 parfait. Le résultat : 0 parfait. Pile la bonne valeur ! »
      Et le bouton « Réessaie les 20 graines » du texte est maintenant visible

    Scénario: Page « Personne ne regarde tout le labyrinthe » : je parie « 10 », et la comparaison m'explique l'écart
      Étant donné le livre « Le labyrinthe qui pousse tout seul » ouvert à la page « Personne ne regarde tout le labyrinthe »
      Alors mon hypothèse demande « On fait pousser l'automate avec 20 graines différentes. Combien de labyrinthes parfaits (tout relié, sans boucle) sur 20 ? »
      Et le bouton « Réessaie les 20 graines » du texte est encore caché
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 parfaits. Le résultat : 0 parfait. Il y a 10 parfaits d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Réessaie les 20 graines » du texte est maintenant visible
