# language: fr
# Rayon « Créer et raconter », planche « 🧑‍🎨 Créer un personnage » — livre « Du croquis à la fiche ».
# Code : rayons/creer/livres/perso-silhouette.js (la galerie, le test en noir, le jeu des ombres, l'atelier de formes),
#        rayons/creer/personnage/commun.js (les personnages en formes simples).

@navigateur
Fonctionnalité: Du croquis à la fiche — la silhouette, les formes et les couleurs
  Un bon personnage se reconnaît même tout en noir. Rond = doux, carré = solide, triangle = vif.

  Règle: Le test de la silhouette

    Scénario: Remplir en noir, puis remettre les couleurs
      Étant donné le livre du rayon Créer « Du croquis à la fiche » ouvert à la page « Le test de la silhouette »
      Alors dans l'appli, je lis « Azur, le grand magicien »
      Quand je touche « ⬛ Remplir en noir »
      Alors dans l'appli, je ne lis pas « Azur, le grand magicien »
      Et dans le texte, je lis « Tu les reconnais ? Les oreilles, le chapeau et la taille suffisent. »
      Quand je touche « 🎨 Remettre les couleurs »
      Alors dans l'appli, je lis « Azur, le grand magicien »

    Scénario: Deux personnages trop pareils, puis rendus différents
      Étant donné le livre du rayon Créer « Du croquis à la fiche » ouvert à la page « Deux personnages trop pareils »
      Quand je touche « Rends-les différents »
      Alors la bulle dit « Même en noir, on voit tout de suite qui est qui : un grand pointu, un petit rond. »

  Règle: Qui se cache dans l'ombre ? Je relie les trois paires, puis une seule vérification

    Contexte:
      Étant donné le livre du rayon Créer « Du croquis à la fiche » ouvert à la page « Jeu : qui se cache dans l'ombre ? »

    Scénario: Le bouton de vérification attend que les trois silhouettes soient reliées
      Alors le bouton « 🔒 Je vérifie mes 3 paires » ne peut plus être touché
      Quand je relie chaque silhouette à son personnage
      Et je touche « 🔒 Je vérifie mes 3 paires »
      Alors dans l'appli, je lis « 👍 »
      Et dans le texte, je lis « Une bonne silhouette, c'est un personnage qu'on reconnaît sans ses couleurs. »
      Et « 📒 Tes hypothèses » du livre garde 1 hypothèse, dont 1 proche du résultat

    Scénario: Deux paires échangées : le jeu montre lesquelles, et les ombres reprennent leurs couleurs
      Quand je relie les silhouettes en échangeant les deux dernières
      Et je touche « 🔒 Je vérifie mes 3 paires »
      Alors dans l'appli, je lis « 🤔 1 paire sur 3. Les ombres se montrent maintenant en couleurs »
      Et dans l'appli, je lis « → c'était »
      Et « 📒 Tes hypothèses » du livre garde 1 hypothèse, dont 0 proche du résultat

  Règle: Les formes disent le caractère

    Scénario: La renarde en triangles, puis un corps carré
      Étant donné le livre du rayon Créer « Du croquis à la fiche » ouvert à la page « Mélanger les formes »
      Quand je touche « La renarde en triangles »
      Alors dans l'appli, je lis « On dirait quelqu'un de vif. »
      Et dans l'appli, je lis « Le triangle a des pointes »
      Quand je choisis « 🟧 Carré » pour la tête du personnage
      Alors dans l'appli, je lis « On dirait quelqu'un de vif et solide. »
      Et dans l'appli, je lis « Avec un peu de carré : solide aussi. »

    Scénario: À moi : le test de la silhouette sur mon personnage
      Étant donné le livre du rayon Créer « Du croquis à la fiche » ouvert à la page « À toi : assemble ton personnage »
      Quand je touche « ⬛ Test de la silhouette »
      Alors dans le texte, je lis « voilà une allure qu'on n'oublie pas »
