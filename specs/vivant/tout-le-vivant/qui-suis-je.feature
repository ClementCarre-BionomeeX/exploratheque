# language: fr
# Rayon Le vivant — « Qui suis-je ? (vivant) » (livre « vivant/qui-suis-je-vivant »).
# Code : rayons/vivant/livres/qui-suis-je-vivant.js (les indices du plus vague au plus précis, le nom masqué,
#        une seule hypothèse par être vivant, l'indice qui ne collait pas).

@navigateur
Fonctionnalité: Qui suis-je ? Deviner un être vivant avec le moins d'indices possible
  L'appli choisit un être vivant et donne des indices, du plus vague au plus précis, sans jamais écrire son nom.
  Je n'ai droit qu'à UNE réponse : moins j'ai lu d'indices, plus je gagne de points.

  Contexte:
    Étant donné le livre « Qui suis-je ? (vivant) » ouvert à la page « Le jeu »
    Et le jeu « Qui suis-je ? » est préparé avec « Calmar géant » comme être vivant mystère

  Règle: Les indices arrivent un par un et ne donnent jamais le nom

    Scénario: Le premier indice dit la planche et le côté de l'arbre
      Alors je lis « 🕵️ Qui suis-je ? » dans l'appli
      Et le jeu « Qui suis-je ? » montre 1 indice
      Et je lis « Je suis dans la planche 🌊 Abysses. Dans l'arbre du vivant, je suis du côté des Animaux. » dans l'appli
      Et je lis « 💡 Un indice de plus (7) » dans l'appli

    Scénario: Tous les indices sans le nom, puis la photo floue
      Quand je touche 6 fois le bouton dont le nom commence par « 💡 Un indice de plus » de l'appli
      Alors le jeu « Qui suis-je ? » montre 7 indices
      Et je lis « Je mesure jusqu'à 13 m » dans l'appli
      Et je lis « On me trouve de 300 à 1 000 m de profondeur. » dans l'appli
      Et aucun indice du jeu « Qui suis-je ? » ne contient le mot « calmar »
      Et je ne lis pas « Photo : » dans l'appli
      Quand je touche le bouton dont le nom commence par « 💡 Un indice de plus » de l'appli
      Alors la photo mystère est montrée floue, sans son crédit
      Et dans l'appli, le bouton « 💡 Un indice de plus (0) » est grisé

  Règle: Une seule réponse, puis on compare

    Scénario: Trouvé au premier indice : le maximum de points
      Quand je choisis la carte « Calmar géant » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien le calmar géant, trouvé avec 1 indice : +7 points. »
      Et je lis « Points : 7 · Parties : 1 » dans l'appli
      Et je lis « C'était : Calmar géant (Architeuthis dux) » dans l'appli
      Et je lis « 📇 Ouvrir la fiche » dans l'appli
      Et je lis « Wikimedia Commons » dans l'appli
      Et la réussite « trouve » est notée dans le livre

    Scénario: Trouvé après trois indices : moins de points
      Quand je touche 2 fois le bouton dont le nom commence par « 💡 Un indice de plus » de l'appli
      Et je choisis la carte « Calmar géant » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « trouvé avec 3 indices : +5 points. »

    Scénario: Une autre réponse : le jeu dit quel indice ne collait pas, ou qu'il en fallait un de plus
      Quand je choisis au jeu « Qui suis-je ? » une autre carte que « Calmar géant »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'était le calmar géant. »
      Et la comparaison du jeu « Qui suis-je ? » explique l'indice qui ne collait pas, ou qu'il fallait un indice de plus
      Et je lis « Points : 0 · Parties : 1 » dans l'appli
      Et la réussite « trouve » n'est pas notée dans le livre
      Et je lis « Être vivant suivant ▶ » dans l'appli

  Règle: On peut jouer avec une seule planche

    Scénario: Seulement les champignons
      Quand je tourne les pages jusqu'à « Par planche »
      Et je touche le bouton « 🍄 Champignons » de la page de gauche
      Alors je lis « Je suis dans la planche 🍄 Champignons. » dans l'appli
