# language: fr
# Rayon « Créer et raconter », planche « 🧑‍🎨 Créer un personnage » — livre « Du croquis à la fiche ».
# Code : rayons/creer/livres/perso-silhouette.js (la galerie, le test en noir, le jeu des ombres, l'atelier de formes),
#        rayons/creer/personnage/commun.js (les personnages en formes simples).

@navigateur
Fonctionnalité: Du croquis à la fiche — la silhouette, les formes et les couleurs
  Un bon personnage se reconnaît même tout en noir. Rond = doux, carré = solide, triangle = vif.

  Règle: Le test de la silhouette

    Scénario: Remplir en noir, puis remettre les couleurs
      Étant donné le livre « Du croquis à la fiche » ouvert à la page « Le test de la silhouette »
      Alors je lis « Azur, le grand magicien » dans l'appli
      Quand je touche le bouton « ⬛ Remplir en noir »
      Alors je ne lis pas « Azur, le grand magicien » dans l'appli
      Et je lis « Tu les reconnais ? Les oreilles, le chapeau et la taille suffisent. » dans la page de gauche
      Quand je touche le bouton « 🎨 Remettre les couleurs »
      Alors je lis « Azur, le grand magicien » dans l'appli

    Scénario: Deux personnages trop pareils, puis rendus différents
      Étant donné le livre « Du croquis à la fiche » ouvert à la page « Deux personnages trop pareils »
      Quand je touche le bouton « Rends-les différents »
      Alors la bulle du livre dit « Même en noir, on voit tout de suite qui est qui : un grand pointu, un petit rond. »

  Règle: Qui se cache dans l'ombre ? Je relie les trois paires, puis une seule vérification

    Contexte:
      Étant donné le livre « Du croquis à la fiche » ouvert à la page « Jeu : qui se cache dans l'ombre ? »

    Scénario: Le bouton de vérification attend que les trois silhouettes soient reliées
      Alors le bouton « 🔒 Je vérifie mes 3 paires » ne peut plus être touché
      Quand je relie chaque silhouette à son personnage
      Et je touche le bouton « 🔒 Je vérifie mes 3 paires »
      Alors je lis « 👍 Tes trois paires tiennent, rien qu'avec leur ombre : ce qui dépasse et la taille suffisaient. » dans l'appli
      Et je lis « Une bonne silhouette, c'est un personnage qu'on reconnaît sans ses couleurs. » dans la page de gauche
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: Deux paires échangées : le jeu montre lesquelles, et les ombres reprennent leurs couleurs
      Quand je relie les silhouettes en échangeant les deux dernières
      Et je touche le bouton « 🔒 Je vérifie mes 3 paires »
      Alors je lis « 🤔 1 paire sur 3. Les ombres se montrent maintenant en couleurs » dans l'appli
      Et je lis « → c'était » dans l'appli
      Et le livre a gardé 1 hypothèse en mémoire, dont 0 proche du résultat

  Règle: Les formes disent le caractère

    Scénario: La renarde en triangles, puis un corps carré
      Étant donné le livre « Du croquis à la fiche » ouvert à la page « Mélanger les formes »
      Quand je touche le bouton « La renarde en triangles »
      Alors je lis « On dirait quelqu'un de vif. » dans l'appli
      Et je lis « Le triangle a des pointes » dans l'appli
      Quand je choisis « 🟧 Carré » pour la tête du personnage
      Alors je lis « On dirait quelqu'un de vif et solide. » dans l'appli
      Et je lis « Avec un peu de carré : solide aussi. » dans l'appli

    Scénario: À moi : le test de la silhouette sur mon personnage
      Étant donné le livre « Du croquis à la fiche » ouvert à la page « À toi : assemble ton personnage »
      Quand je touche le bouton « ⬛ Test de la silhouette »
      Alors je lis « voilà une allure qu'on n'oublie pas » dans la page de gauche
