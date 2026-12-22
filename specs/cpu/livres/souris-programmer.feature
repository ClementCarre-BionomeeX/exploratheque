# language: fr
# Livre « Ma souris a un processeur » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/souris-programmer.js, logique/atelier-processeur.js (mode souris : les blocs, le menu
#        des labyrinthes, « 🎲 Un autre »), logique/emulateur.js (jugerSouris), logique/labyrinthe5.js (les labyrinthes).
# Les défis de ce livre (solutions de référence, hypothèse, juge) sont dans specs/cpu/06-processeur-labyrinthe.feature.

@navigateur
Fonctionnalité: Ma souris a un processeur : l'exemple et le mode libre
  Chaque bloc de la souris devient un octet de la mémoire de mon processeur. La première page montre un
  exemple tout fait ; la dernière laisse choisir le labyrinthe, sans juge.

  Règle: L'exemple montre des blocs de souris devenus des octets

    Scénario: Dix blocs, dix octets
      Étant donné le livre « Ma souris a un processeur » ouvert à la page « La souris et ses octets »
      Alors la case 0 de la mémoire contient l'octet 1000 0000, c'est-à-dire « AVANCER »
      Et la case 3 de la mémoire contient l'octet 1010 0000, c'est-à-dire « TOURNER À DROITE »
      Et la case 4 de la mémoire contient l'octet 1011 0000, c'est-à-dire « REGARDER 0 (devant) »
      Et la case 7 de la mémoire contient l'octet 1011 0011, c'est-à-dire « REGARDER 3 (le fromage) »
      Et le compteur dit « 10 instructions »
      Et le menu des labyrinthes propose 2 labyrinthes, et le premier est « 1. le virage en L »

    Scénario: « Montre-moi » désigne le bloc « regarder devant », puis je fais tourner l'exemple
      Étant donné le livre « Ma souris a un processeur » ouvert à la page « La souris et ses octets »
      Quand je touche le bouton « Montre-moi »
      Alors la bulle du livre dit « Le bloc 👀 regarder devant est dans la case 4 : 1011 0000 = REGARDER 0. Touche ⏯ Jouer, en bas, et regarde la souris. »
      Et la ligne de la case 4 est allumée
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter et l'écran a affiché 0, 1
      Et je lis « 👣 4 pas » dans l'appli
      Et je lis « ⏹️ Fini ! Regarde le petit écran : ce que la souris a vu devant elle après le virage, puis la réponse du fromage. » dans la page de gauche

  Règle: En mode libre, je choisis le labyrinthe et il n'y a plus de juge

    Scénario: Le menu change le labyrinthe sous la souris
      Étant donné le livre « Ma souris a un processeur » ouvert à la page « Ta souris à toi »
      Alors le labyrinthe montré est le n° 1 du menu
      Quand je choisis le labyrinthe n° 2 dans le menu
      Alors le labyrinthe montré est le n° 2 du menu

    Scénario: « 🎲 Un autre » ajoute un labyrinthe parfait au menu et le montre
      Étant donné le livre « Ma souris a un processeur » ouvert à la page « Ta souris à toi »
      Alors le menu des labyrinthes propose 10 labyrinthes, et le premier est « 1. le couloir »
      Quand je touche le bouton « 🎲 Un autre »
      Alors le labyrinthe n° 11 du menu est un labyrinthe parfait tiré au hasard
      Et le labyrinthe montré est le n° 11 du menu
