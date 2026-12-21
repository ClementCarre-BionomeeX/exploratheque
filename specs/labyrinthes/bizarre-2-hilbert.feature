# language: fr
# Rayon Labyrinthes — le livre « La courbe de Hilbert » (livre.html?l=labyrinthes/hilbert).
# Code : rayons/labyrinthes/livres/hilbert.js, rayons/labyrinthes/boite/methodes/hilbert.js, rayons/labyrinthes/boite/bizarres.js, rayons/labyrinthes/boite/atelier.js.
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: La courbe de Hilbert
  Un seul couloir, sans carrefour, qui passe par toutes les cases : quatre copies tournées, reliées par trois portes.

  Règle: À toi de jouer — je trace un seul couloir de A1 au coin en haut à droite, et le juge regarde le résultat

    Scénario: Je trace la courbe de Hilbert sur la grille 4 × 4
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « La courbe de Hilbert »
      Quand je fabrique, en touchant les murs un par un, la courbe de Hilbert
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe réussi
      Et la bulle dit « Bravo : un seul couloir qui passe par toutes les cases ! »
      Et la bulle dit « 🌀 Et c'est exactement la courbe de Hilbert ! »

    Scénario: Un serpent passe partout aussi, mais ce n'est pas la courbe de Hilbert
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « La courbe de Hilbert »
      Quand je fabrique, en touchant les murs un par un, un serpent qui fait des allers-retours, de A1 au coin en haut à droite
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe réussi
      Et la bulle dit « C'est un couloir qui passe partout… mais ce n'est pas la courbe de Hilbert. Essaie avec les quatre copies tournées ! »

    Scénario: Un mur cassé en trop fait un carrefour : pas encore
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « La courbe de Hilbert »
      Quand je fabrique, en touchant les murs un par un, la courbe de Hilbert
      Et je casse un mur de plus dans l'atelier, le premier encore debout
      Et je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi
      Et la bulle dit « Pas encore. »
      Et la bulle dit « carrefour(s) en rouge foncé : une case a plus de deux sorties, on aurait le choix. »

    Scénario: La grille vide n'est pas un couloir
      Étant donné l'atelier « À toi de jouer » du livre des labyrinthes « La courbe de Hilbert »
      Quand je fais valider le labyrinthe de l'atelier
      Alors l'atelier juge mon labyrinthe pas encore réussi
      Et la bulle dit « 15 case(s) en violet ne sont pas reliées à A1. »

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Pourquoi tourner les copies ? » : je parie « Non, les bouts sont trop loin », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La courbe de Hilbert » ouvert à la page « Pourquoi tourner les copies ? »
      Alors mon hypothèse me demande « Quatre copies de ce U, toutes dans le même sens, une par quart d'une grille 4 × 4. Peut-on les relier en un seul couloir, avec une porte entre deux copies voisines ? »
      Et le bouton « Remontre-moi quatre copies pas tournées » du texte est encore caché
      Quand je choisis la carte « Non, les bouts sont trop loin » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Non, les bouts sont trop loin. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi quatre copies pas tournées » du texte est maintenant visible

    Scénario: Page « Pourquoi tourner les copies ? » : je parie « Oui, ça se relie », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La courbe de Hilbert » ouvert à la page « Pourquoi tourner les copies ? »
      Alors mon hypothèse me demande « Quatre copies de ce U, toutes dans le même sens, une par quart d'une grille 4 × 4. Peut-on les relier en un seul couloir, avec une porte entre deux copies voisines ? »
      Et le bouton « Remontre-moi quatre copies pas tournées » du texte est encore caché
      Quand je choisis la carte « Oui, ça se relie » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, ça se relie. Ce qui arrive : Non, les bouts sont trop loin. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi quatre copies pas tournées » du texte est maintenant visible

    Scénario: Page « Regarde, pas à pas » : je parie « 3 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La courbe de Hilbert » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Du début (A1) à la fin (D1), combien de fois le couloir changera-t-il de couleur ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Quand j'écris « 3 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 3 fois. Le résultat : 3 fois. Pile la bonne valeur ! 4 copies, reliées à la file : 3 portes, comme 4 wagons ont 3 attaches. »
      Et le film est débloqué : ses boutons marchent

    Scénario: Page « Regarde, pas à pas » : je parie « 4 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La courbe de Hilbert » ouvert à la page « Regarde, pas à pas »
      Alors mon hypothèse me demande « Du début (A1) à la fin (D1), combien de fois le couloir changera-t-il de couleur ? »
      Et le film attend mon hypothèse : ses boutons sont éteints
      Quand j'écris « 4 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 4 fois. Le résultat : 3 fois. Il y a 1 fois d'écart : le résultat est plus petit que ce que tu pensais. 4 copies, reliées à la file : 3 portes, comme 4 wagons ont 3 attaches. »
      Et le film est débloqué : ses boutons marchent

    Scénario: Page « Et pour une grille 6 × 6 ? » : je parie « Oui, avec une autre forme », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La courbe de Hilbert » ouvert à la page « Et pour une grille 6 × 6 ? »
      Alors mon hypothèse me demande « Pour une grille 6 × 6 (6 n'est pas une puissance de 2), existe-t-il un couloir sans carrefour qui passe par toutes les cases, chacune une seule fois ? »
      Et le bouton « Remontre-moi le serpent » du texte est encore caché
      Quand je choisis la carte « Oui, avec une autre forme » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, avec une autre forme. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi le serpent » du texte est maintenant visible

    Scénario: Page « Et pour une grille 6 × 6 ? » : je parie « Non, impossible », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La courbe de Hilbert » ouvert à la page « Et pour une grille 6 × 6 ? »
      Alors mon hypothèse me demande « Pour une grille 6 × 6 (6 n'est pas une puissance de 2), existe-t-il un couloir sans carrefour qui passe par toutes les cases, chacune une seule fois ? »
      Et le bouton « Remontre-moi le serpent » du texte est encore caché
      Quand je choisis la carte « Non, impossible » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Non, impossible. La réponse : Oui, avec une autre forme. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi le serpent » du texte est maintenant visible
