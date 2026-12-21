# language: fr
# Rayon « Créer et raconter », planche « 📜 Mythes, légendes et genres » — livre « Les genres et les grandes intrigues ».
# Code : rayons/creer/livres/genres.js (les 7 genres, merveilleux/fantastique, le mélangeur de genres,
#        les 7 intrigues de Booker, le quiz).

Fonctionnalité: Les genres et les grandes intrigues
  Merveilleux, fantastique, fantasy, science-fiction, enquête, aventure, comédie : des recettes qu'on peut mélanger.
  Et sept grandes intrigues qui reviennent partout.

  Règle: Mélanger deux genres donne une idée d'histoire (moteur, sans navigateur)

    Scénario: L'ordre des deux genres change l'idée
      Quand je mélange le genre « Merveilleux » avec le genre « Science-fiction »
      Alors l'idée d'histoire est « 🧚 + 🚀 Merveilleux + Science-fiction : l'histoire d'une princesse qui parle aux oiseaux, avec un robot qui veut devenir humain. »
      Quand je mélange le genre « Science-fiction » avec le genre « Merveilleux »
      Alors l'idée d'histoire est « 🚀 + 🧚 Science-fiction + Merveilleux : l'histoire d'une pilote de vaisseau spatial, avec une fée qui exauce trois vœux. »

  @navigateur
  Règle: Les genres dans le livre

    Scénario: La carte de la science-fiction et ses ingrédients
      Étant donné le livre du rayon Créer « Les genres et les grandes intrigues » ouvert à la page « Les genres : des recettes »
      Quand je touche la carte « Science-fiction » de l'appli
      Alors dans l'appli, je lis « Des histoires qui imaginent des progrès scientifiques et techniques, souvent dans le futur »
      Et dans l'appli, je lis « 🔬 « et si la science permettait… ? » »

    Scénario: Le même événement, en merveilleux puis en fantastique
      Étant donné le livre du rayon Créer « Les genres et les grandes intrigues » ouvert à la page « Merveilleux ou fantastique ? »
      Alors dans l'appli, je lis « dans ce royaume, les chats parlaient souvent »
      Quand je touche « 👻 Version fantastique »
      Alors dans l'appli, je lis « Avait-elle rêvé ? Était-ce la radio des voisins ? »

    Scénario: Le bouton mélange deux genres différents
      Étant donné le livre du rayon Créer « Les genres et les grandes intrigues » ouvert à la page « Mélange les genres ! »
      Quand je touche « 🌀 Mélanger deux genres »
      Alors l'appli écrit une idée d'histoire qui mélange deux genres différents

  @navigateur
  Règle: Les 7 grandes intrigues, et un quiz « une seule réponse »

    Scénario: La quête
      Étant donné le livre du rayon Créer « Les genres et les grandes intrigues » ouvert à la page « Les 7 grandes intrigues »
      Quand je touche la carte « La quête » de l'appli
      Alors dans l'appli, je lis « Le héros et ses compagnons partent chercher un objet important ou atteindre un lieu. »

    Scénario: Thésée et le Minotaure : quelle intrigue ?
      Étant donné le livre du rayon Créer « Les genres et les grandes intrigues » ouvert à la page « Quelle intrigue ? »
      Alors dans l'appli, je lis « Question 1 sur 4 · 🔬 une seule réponse Thésée entre dans le labyrinthe pour affronter le Minotaure. »
      Quand je choisis la carte « 🗝️ La quête » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « Les spécialistes diraient plutôt 🐲 Vaincre le monstre. »
      Et la comparaison de mon hypothèse dit « Booker cite Thésée comme exemple de « vaincre le monstre ». »
