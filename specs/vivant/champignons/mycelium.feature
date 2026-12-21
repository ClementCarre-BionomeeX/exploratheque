# language: fr
# Rayon Le vivant, planche « 🍄 Les champignons » — « Le réseau sous la forêt » (livre « vivant/mycelium »).
# Code : rayons/vivant/livres/mycelium.js (le défi du réseau, la forêt libre), rayons/vivant/champignons/reseau.js (grille 48 × 30, tracer, analyser),
#        rayons/vivant/champignons/modeles.js (longueurArbreCouvrant, segment, composante, tousRelies : importés dans Node).

Fonctionnalité: Le réseau sous la forêt : relier les arbres avec le moins de filament
  Le champignon qu'on voit n'est que le fruit : dessous, un réseau de filaments relie les arbres et échange
  de l'eau et des minéraux contre du sucre. Le défi : relier 3 arbres et 2 tas de feuilles au plus court.

  Règle: Le calcul du réseau (moteur)

    Scénario: Le meilleur réseau du défi, et un réseau en étoile
      Alors le plus court réseau de lignes droites entre la spore, les 3 arbres et les 2 tas de feuilles du défi mesure 71 cases
      Et un réseau en étoile (un filament droit de la spore vers chaque arbre et chaque tas) relie tout, mais il est plus long que le meilleur
      Et un filament qui ne touche pas la spore ne relie rien

  @navigateur
  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Un kilomètre de filaments dans un dé à coudre
      Étant donné le livre du vivant « Le réseau sous la forêt » ouvert à la page « Des filaments très fins »
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Un dé à coudre, c'est petit : quelques centimètres de filament »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 mètre. Le résultat : 1 000 mètres. Le résultat est 1 000 fois plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « il y en a 3 de plus. 1 000 mètres, c'est 1 km : la longueur d'une grande promenade, rangée dans un dé à coudre. »
      Et la règle rappelée après mon hypothèse est « Le dé est petit… mais un filament est si fin que des milliers de mètres tiennent dedans, repliés entre les grains de terre. »

    Scénario: « Ta forêt à toi » demande d'abord mon réseau
      Étant donné le livre du vivant « Le réseau sous la forêt » ouvert à la page « Ta forêt à toi »
      Alors dans l'appli, le bouton « ▶ Laisser pousser » est grisé
      Quand je choisis la carte « Moins de filament que mon réseau » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit : « Relie d'abord ta forêt avec ✏️ Filament : il faut ton réseau pour comparer. »
      Et aucune comparaison n'apparaît tant que je n'ai pas fait ce qui est demandé

  @navigateur
  Règle: Le défi : une seule vérification, puis la comparaison avec le meilleur réseau

    Scénario: Tant que tout n'est pas relié, je ne peux pas vérifier
      Étant donné le livre du vivant « Le réseau sous la forêt » ouvert à la page « À toi : construis le réseau »
      Alors je lis dans l'appli du livre : « Défi : relie 3 arbres et 2 tas de feuilles »
      Et je lis dans l'appli du livre : « 0 / 5 reliés longueur : 0 cases = 0 m »
      Et dans l'appli, le bouton « 🔒 Je vérifie mon réseau » est grisé

    Scénario: Un réseau en étoile est vérifié : presque le plus court
      Étant donné le livre du vivant « Le réseau sous la forêt » ouvert à la page « À toi : construis le réseau »
      Quand un réseau en étoile est tracé dans l'appli : un filament droit de la spore vers chaque arbre et chaque tas de feuilles
      Alors je lis dans l'appli du livre : « 5 / 5 reliés longueur : 72 cases = 7,2 m »
      Et je lis dans l'appli du livre : « tout est relié : quand ton réseau te semble le plus court possible, touche « 🔒 Je vérifie mon réseau » »
      Et l'appli du livre ne montre pas : « 71 cases »
      Quand je touche dans l'appli le bouton « 🔒 Je vérifie mon réseau »
      Alors je lis dans l'appli du livre : « ⚖️ Ton réseau : 72 cases de filament. Le meilleur réseau de lignes droites : 71 cases. Seulement 1 case de plus : tu étais tout près du plus court. »
      Et je lis dans l'appli du livre : « 🔒 Réseau vérifié »
      Et dans l'appli, le bouton « 🔒 Réseau vérifié » est grisé
      Et le trophée « defi » de ce livre est gagné
      Et je lis dans la page de gauche du livre : « Touche « 💧 Faire circuler » pour voir l'échange. »

  @navigateur
  Règle: Sous la terre, l'échange

    Scénario: Sucre contre eau et minéraux
      Étant donné le livre du vivant « Le réseau sous la forêt » ouvert à la page « Le marché sous la forêt »
      Quand je touche le bouton de la page de gauche « Montre-moi l'échange »
      Alors je lis dans l'appli du livre : « ● sucre : de l'arbre vers le champignon● eau et minéraux : du sol vers les arbres »
