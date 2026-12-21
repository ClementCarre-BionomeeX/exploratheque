# language: fr
# Rayon Le vivant — « Qui suis-je ? (vivant) » (livre « vivant/qui-suis-je-vivant »).
# Code : rayons/vivant/livres/qui-suis-je-vivant.js (les indices du plus vague au plus précis, le nom masqué,
#        une seule hypothèse par être vivant, l'indice qui ne collait pas).

@navigateur
Fonctionnalité: Qui suis-je ? Deviner un être vivant avec le moins d'indices possible
  L'appli choisit un être vivant et donne des indices, du plus vague au plus précis, sans jamais écrire son nom.
  Je n'ai droit qu'à UNE réponse : moins j'ai lu d'indices, plus je gagne de points.

  Contexte:
    Étant donné le livre du vivant « Qui suis-je ? (vivant) » ouvert à la page « Le jeu »
    Et le jeu « Qui suis-je ? » est préparé avec « Calmar géant » comme être vivant mystère

  Règle: Les indices arrivent un par un et ne donnent jamais le nom

    Scénario: Le premier indice dit la planche et le côté de l'arbre
      Alors je lis dans l'appli du livre : « 🕵️ Qui suis-je ? »
      Et le jeu « Qui suis-je ? » montre 1 indice
      Et je lis dans l'appli du livre : « Je suis dans la planche 🌊 Abysses. Dans l'arbre du vivant, je suis du côté des Animaux. »
      Et je lis dans l'appli du livre : « 💡 Un indice de plus (7) »

    Scénario: Tous les indices sans le nom, puis la photo floue
      Quand je touche 6 fois dans l'appli le bouton « 💡 Un indice de plus »
      Alors le jeu « Qui suis-je ? » montre 7 indices
      Et je lis dans l'appli du livre : « Je mesure jusqu'à 13 m »
      Et je lis dans l'appli du livre : « On me trouve de 300 à 1 000 m de profondeur. »
      Et aucun indice du jeu « Qui suis-je ? » ne contient le mot « calmar »
      Et l'appli du livre ne montre pas : « Photo : »
      Quand je touche dans l'appli le bouton « 💡 Un indice de plus »
      Alors la photo mystère est montrée floue, sans son crédit
      Et dans l'appli, le bouton « 💡 Un indice de plus (0) » est grisé

  Règle: Une seule réponse, puis on compare

    Scénario: Trouvé au premier indice : le maximum de points
      Quand je choisis la carte « Calmar géant » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien le calmar géant, trouvé avec 1 indice : +7 points. »
      Et je lis dans l'appli du livre : « Points : 7 · Parties : 1 »
      Et je lis dans l'appli du livre : « C'était : Calmar géant (Architeuthis dux) »
      Et je lis dans l'appli du livre : « 📇 Ouvrir la fiche »
      Et je lis dans l'appli du livre : « Wikimedia Commons »
      Et le trophée « trouve » de ce livre est gagné

    Scénario: Trouvé après trois indices : moins de points
      Quand je touche 2 fois dans l'appli le bouton « 💡 Un indice de plus »
      Et je choisis la carte « Calmar géant » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « trouvé avec 3 indices : +5 points. »

    Scénario: Une autre réponse : le jeu dit quel indice ne collait pas, ou qu'il en fallait un de plus
      Quand je choisis au jeu « Qui suis-je ? » une autre carte que « Calmar géant »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'était le calmar géant. »
      Et la comparaison du jeu « Qui suis-je ? » explique l'indice qui ne collait pas, ou qu'il fallait un indice de plus
      Et je lis dans l'appli du livre : « Points : 0 · Parties : 1 »
      Et le trophée « trouve » de ce livre n'est pas gagné
      Et je lis dans l'appli du livre : « Être vivant suivant ▶ »

  Règle: On peut jouer avec une seule planche

    Scénario: Seulement les champignons
      Quand je tourne jusqu'à la page « Par planche » de ce livre
      Et je touche le bouton de la page de gauche « 🍄 Champignons »
      Alors je lis dans l'appli du livre : « Je suis dans la planche 🍄 Champignons. »
