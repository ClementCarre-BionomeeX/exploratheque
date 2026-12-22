# language: fr
# Livre « Programmer en octets » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/programmer-octets.js (l'atelier : la mémoire à écrire, les deux défis),
#        logique/vue-cpu.js (le tableau de la mémoire et son éditeur de case), logique/emulateur.js (DEFIS,
#        jugerProgramme, compterProgramme), logique/prediction.js.

@navigateur
Fonctionnalité: Programmer en octets, case par case
  J'écris mon programme directement dans les 16 cases de la mémoire : pour chaque case, je choisis une
  instruction et une adresse (ou un nombre), et l'octet s'écrit. Puis le processeur le joue.

  Règle: Écrire dans une case

    Scénario: Choisir une instruction et une adresse écrit l'octet
      Étant donné le livre « Programmer en octets » ouvert à la page « Écrire dans la mémoire »
      Alors la case 0 de la mémoire du processeur montre l'octet 0001 1110, lu comme « CHARGER 14 »
      Quand je touche la case 1 de la mémoire du processeur
      Et je choisis l'instruction « SOUSTRAIRE » pour cette case
      Alors la case 1 de la mémoire du processeur montre l'octet 0100 1111, lu comme « SOUSTRAIRE 15 »
      Quand je choisis l'adresse « case 14 » pour cette case
      Alors la case 1 de la mémoire du processeur montre l'octet 0100 1110, lu comme « SOUSTRAIRE 14 »
      Et l'éditeur de la case dit « = 0100 1110 = 78 → lu comme une instruction : SOUSTRAIRE 14 »

    Scénario: Écrire un nombre, ou basculer un fil de l'octet
      Étant donné le livre « Programmer en octets » ouvert à la page « Écrire dans la mémoire »
      Quand je touche la case 14 de la mémoire du processeur
      Et j'écris le nombre 99 dans cette case
      Alors la case 14 de la mémoire du processeur montre l'octet 0110 0011, lu comme « SAUTER SI ZÉRO 3 »
      Quand je touche le fil 1 de l'octet de cette case
      Alors la case 14 de la mémoire du processeur montre l'octet 0110 0010, lu comme « SAUTER SI ZÉRO 2 »

    Scénario: Le programme d'exemple tourne : 25 + 17 = 42
      Étant donné le livre « Programmer en octets » ouvert à la page « Écrire dans la mémoire »
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter et l'écran a affiché 42
      Et je lis « ⏹️ Ton programme est allé jusqu'à un STOP. » dans la page de gauche

    Scénario: Mon programme est gardé d'une visite à l'autre
      Étant donné le livre « Programmer en octets » ouvert à la page « Écrire dans la mémoire »
      Quand je touche la case 14 de la mémoire du processeur
      Et j'écris le nombre 100 dans cette case
      Et je recharge la page
      Alors la case 14 de la mémoire du processeur montre l'octet 0110 0100, lu comme « SAUTER SI ZÉRO 4 »

  Règle: Deux défis, prédits puis jugés avec plusieurs nombres de départ

    Scénario: La somme, écrite octet par octet
      Étant donné le livre « Programmer en octets » ouvert à la page « Défi : la somme »
      Quand je touche la case 0 de la mémoire du processeur
      Et je choisis l'instruction « CHARGER » pour cette case
      Et je choisis l'adresse « case 14 » pour cette case
      Et je touche la case 1 de la mémoire du processeur
      Et je choisis l'instruction « ADDITIONNER » pour cette case
      Et je choisis l'adresse « case 15 » pour cette case
      Et je touche la case 2 de la mémoire du processeur
      Et je choisis l'instruction « AFFICHER » pour cette case
      Et je touche le bouton « ✅ Vérifier mon programme »
      Alors mon hypothèse demande « Avant le juge : il fait tourner ton programme avec 4 jeux de nombres de départ. Avec combien va-t-il afficher ce qu'il faut, puis s'arrêter ? »
      Quand j'écris « 4 » comme hypothèse
      Et je choisis la raison « J'ai suivi mon programme ligne par ligne, avec les nombres du juge »
      Et je verrouille mon hypothèse
      Alors je lis « 🎉 Ton programme marche avec 4 jeux de nombres différents ! Touche ⏯ Jouer pour le voir tourner sur le processeur. » dans l'appli
      Et la comparaison de mon hypothèse dit « Tu avais prévu que tout marcherait, et c'est le cas : tu connaissais ton programme avant le juge. »
      Et la réussite « defi-somme » est notée dans le livre
      Et je lis « 🎉 Bravo : un vrai programme, écrit en octets ! » dans la page de gauche
      Quand je tourne les pages jusqu'à « Et maintenant : des blocs »
      Alors je lis « ✔️ La somme » dans l'appli
      Et je lis « 🎯 Le compte à rebours » dans l'appli

    Scénario: Une mémoire presque vide : le juge dit ce qui manque
      Étant donné le livre « Programmer en octets » ouvert à la page « Défi : la somme »
      Quand je touche le bouton « ✅ Vérifier mon programme »
      Et j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors je lis « 🤔 Avec case 14 = 30, case 15 = 12, ton programme » dans l'appli
      Et je lis « au lieu de 42. » dans l'appli
      Et la réussite « defi-somme » n'est pas notée dans le livre

    # CONSTATS cpu n° 6 : le juge écrit « ton programme affiche rien au lieu de 42 » (il faudrait « n'affiche rien »).
    @bug
    Scénario: Défaut : le juge écrit « ton programme affiche rien au lieu de 42 »
      Étant donné le livre « Programmer en octets » ouvert à la page « Défi : la somme »
      Quand je touche le bouton « ✅ Vérifier mon programme »
      Et j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors je lis « ton programme affiche rien au lieu de 42. » dans l'appli

    Scénario: « 🧽 Tout effacer » remet la mémoire du défi à son départ
      Étant donné le livre « Programmer en octets » ouvert à la page « Défi : le compte à rebours »
      Quand je touche la case 0 de la mémoire du processeur
      Et je choisis l'instruction « AFFICHER » pour cette case
      Alors la case 0 de la mémoire du processeur montre l'octet 0111 0000, lu comme « AFFICHER »
      Quand je touche le bouton « 🧽 Tout effacer »
      Alors la case 0 de la mémoire du processeur montre l'octet 0000 0000, lu comme « STOP »
