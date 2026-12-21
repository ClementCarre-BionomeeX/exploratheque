# language: fr
# Rayon « Créer et raconter », planche « 🛠️ Les méthodes des écrivains » — gros livre « Mélanger les méthodes : mon carnet d'écrivain ».
# Code : rayons/creer/livres/methode-melanger.js (les cinq onglets du carnet, la recette),
#        rayons/creer/methodes/carnet.js (le carnet partagé par toute la planche, gardé sur l'appareil).

Fonctionnalité: Mélanger les méthodes — mon carnet d'écrivain
  Un carnet à cinq rubriques (idées, personnages, lieux, plan, ma recette) où tous les livres de la planche rangent
  ce que l'enfant invente. Il s'imprime, et son plan part dans l'atelier de bande dessinée.

  Règle: Le carnet ne garde pas deux fois la même chose (moteur, sans navigateur)

    Scénario: Une idée rangée deux fois n'y est qu'une fois
      Étant donné un carnet d'écrivain vide
      Quand j'y range l'idée « Et si les nuages parlaient ? »
      Et j'y range l'idée « Et si les nuages parlaient ? »
      Alors le carnet a 1 idée

  @navigateur
  Règle: Ma recette d'écrivain

    Contexte:
      Étant donné le livre du rayon Créer « Mélanger les méthodes : mon carnet d'écrivain » ouvert à la page « Fabrique ta recette »

    Scénario: La recette commence vide, et se remplit en touchant des ingrédients
      Alors dans l'appli, je lis « Encore vide : touche des ingrédients ci-dessous pour les ajouter. »
      Quand je touche « 🏁 Choisir la fin »
      Et je touche « 🎲 Lancer le dé des surprises »
      Alors ma recette d'écrivain est, dans l'ordre : « 🏁 Choisir la fin », « 🎲 Lancer le dé des surprises »

    Scénario: Une recette d'exemple
      Quand je touche « Montre-moi une recette d'exemple »
      Alors la bulle dit « Recette d'exemple : « Le jardinier prudent ». Change-la comme tu veux : ajoute, enlève, déplace. »
      Et ma recette d'écrivain est, dans l'ordre : « ❓ Une question « Et si… ? » », « ✏️ Écrire un premier jet sans s'arrêter », « 🏁 Choisir la fin », « ✂️ Réécrire »

  @navigateur
  Règle: Les rubriques du carnet

    Scénario: Une idée ajoutée reste dans le carnet après rechargement
      Étant donné le livre du rayon Créer « Mélanger les méthodes : mon carnet d'écrivain » ouvert à la page « Un carnet d'écrivain »
      Quand j'écris « Et si les escargots faisaient la course ? » dans le champ « Une idée »
      Et je touche « + Ajouter »
      Alors dans l'appli, je lis « Et si les escargots faisaient la course ? »
      Et dans le texte, je lis « 📓 C'est noté ! Tout reste sur cet appareil : rien n'est envoyé sur Internet. »
      Quand je recharge la page
      Et je vais à la page « Un carnet d'écrivain » du livre
      Alors dans l'appli, je lis « Et si les escargots faisaient la course ? »

    Scénario: Un plan vide ne part pas dans l'atelier de BD
      Étant donné le livre du rayon Créer « Mélanger les méthodes : mon carnet d'écrivain » ouvert à la page « Le plan »
      Alors dans l'appli, je lis « Les grandes étapes : début, milieu, fin. »
      Quand je touche « 🎨 Ce plan dans l'Atelier BD »
      Alors la bulle dit « Ton plan est vide : écris quelques étapes (début, milieu, fin) »

    Scénario: Le fil rangé depuis « Partir de la fin » arrive dans le plan du carnet
      Étant donné le livre du rayon Créer « Partir de la fin » ouvert à la page « Choisis ta fin »
      Et je touche « Le dragon devient le gardien de la bibliothèque du village. »
      Et je touche « 📓 Ranger dans mon carnet »
      Quand j'ouvre le livre du rayon Créer « Mélanger les méthodes : mon carnet d'écrivain » à la page « Le plan »
      Alors dans l'appli, je lis « Le dragon devient le gardien de la bibliothèque du village. »
