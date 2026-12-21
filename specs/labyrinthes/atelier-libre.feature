# language: fr
# Rayon Labyrinthes — le livre « Atelier libre » (livre.html?l=labyrinthes/atelier-libre).
# Code : rayons/labyrinthes/livres/atelier-libre.js, rayons/labyrinthes/boite/atelier.js (l'atelier), rayons/labyrinthes/boite/juge.js (jugerLibre).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Atelier libre
  Tous les outils, aucune méthode imposée : je fabrique, et le juge ne regarde que le résultat.

  Règle: Le juge de l'atelier ne regarde que le résultat : tout relié ? aucune boucle ?

    Scénario: Un labyrinthe parfait, recopié mur par mur, est validé
      Étant donné l'atelier libre des labyrinthes ouvert, sur une grille 4 × 4
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Alors le compteur de l'atelier affiche 15 passages pour 15 attendus
      Quand je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe réussi
      Et la bulle dit « Bravo, ton labyrinthe est parfait ! »
      Et la bulle dit « Compteur : 15 passages pour 16 cases (il en faut 15). »
      Et la réussite « atelier » du livre est gardée

    Scénario: Un mur cassé en trop : la boucle est montrée en rouge
      Étant donné l'atelier libre des labyrinthes ouvert, sur une grille 4 × 4
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Et je casse un mur de plus dans l'atelier, le premier encore debout
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi
      Et la bulle dit « Une boucle (cases en rouge) : on peut tourner en rond. »
      Et le plateau de l'atelier montre au moins 4 cases en rouge

    Scénario: « ↶ Annuler » défait le mur en trop, et le labyrinthe redevient parfait
      Étant donné l'atelier libre des labyrinthes ouvert, sur une grille 4 × 4
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Et je casse un mur de plus dans l'atelier, le premier encore debout
      Et je touche « ↶ Annuler »
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe réussi
      Et le plateau de l'atelier ne montre aucune case en rouge

    Scénario: Un passage refermé : les cases qu'on ne peut plus atteindre depuis A1 deviennent violettes
      Étant donné l'atelier libre des labyrinthes ouvert, sur une grille 4 × 4
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Et je remets le mur d'un passage dans l'atelier, le dernier que j'ai cassé
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi
      Et la bulle dit « Pas tout relié : »
      Et la bulle dit « Il y a 2 morceaux séparés. »
      Et le plateau de l'atelier montre au moins 1 case en violet

  Règle: Mon travail est gardé sur la tablette

    Scénario: Après avoir rechargé la page, mes murs cassés sont toujours là
      Étant donné l'atelier libre des labyrinthes ouvert, sur une grille 4 × 4
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Et je recharge la page
      Alors mon labyrinthe de l'atelier a toujours ses 15 passages

  Règle: Sur la page « Invente ta méthode », je prédis le verdict avant la vérification

    Scénario: Le bouton de validation est remplacé par mon hypothèse
      Étant donné le livre des labyrinthes « Atelier libre » ouvert à la page « Invente ta méthode »
      Alors le bouton « ✔ Valide mon labyrinthe » de l'atelier est caché
      Et mon hypothèse me demande « Ton labyrinthe, tel qu'il est à droite : que va dire la vérification ? »

    Scénario: Je fabrique un labyrinthe parfait, je parie « Toujours parfait », et le juge le confirme
      Étant donné l'atelier libre des labyrinthes ouvert, sur une grille 4 × 4
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Et je tourne jusqu'à la page « Invente ta méthode » du livre
      Et je choisis la carte « Toujours parfait » de mon hypothèse
      Et je choisis la raison « Chaque mur cassé reliait deux familles différentes, jusqu'à n'en avoir qu'une »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. C'est bien ce qui se passe ! »
      Et la bulle dit « Bravo, ton labyrinthe est parfait ! »

    Scénario: La raison « il a l'air bien » reçoit un retour, sans jugement
      Étant donné l'atelier libre des labyrinthes ouvert, sur une grille 4 × 4
      Quand je fabrique, en touchant les murs un par un, un labyrinthe parfait du fil d'Ariane
      Et je casse un mur de plus dans l'atelier, le premier encore debout
      Et je tourne jusqu'à la page « Invente ta méthode » du livre
      Et je choisis la carte « Toujours parfait » de mon hypothèse
      Et je choisis la raison « Je l'ai regardé : il a l'air bien »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui arrive : Une boucle (deux chemins). »
      Et la règle rappelée sous la comparaison dit « L'œil se trompe vite sur un grand labyrinthe »
      Quand je touche le bouton « ↺ Nouveau pari, nouvelle vérification »
      Alors une nouvelle manche de mon hypothèse est ouverte : plus de comparaison, les cartes se laissent choisir

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Invente ta méthode » : je parie « Des cases coupées du reste », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Atelier libre » ouvert à la page « Invente ta méthode »
      Alors mon hypothèse me demande « Ton labyrinthe, tel qu'il est à droite : que va dire la vérification ? »
      Quand je choisis la carte « Des cases coupées du reste » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Des cases coupées du reste. C'est bien ce qui se passe ! »

    Scénario: Page « Invente ta méthode » : je parie « Toujours parfait », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Atelier libre » ouvert à la page « Invente ta méthode »
      Alors mon hypothèse me demande « Ton labyrinthe, tel qu'il est à droite : que va dire la vérification ? »
      Quand je choisis la carte « Toujours parfait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Toujours parfait. Ce qui arrive : Des cases coupées du reste. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
