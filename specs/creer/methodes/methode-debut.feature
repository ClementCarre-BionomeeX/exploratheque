# language: fr
# Rayon « Créer et raconter », planche « 🛠️ Les méthodes des écrivains » — livre « Partir du début et déambuler ».
# Code : rayons/creer/livres/methode-debut.js (le point de départ, les scènes, le dé des surprises, la réécriture),
#        rayons/creer/methodes/depart.js (les questions « Et si… ? », les surprises, les astuces).

@navigateur
Fonctionnalité: Partir du début et déambuler — écrire pour découvrir
  Un point de départ (une question « Et si… ? », un personnage, une image), une première scène, puis « et ensuite ? ».
  Quand on est bloqué : le dé des surprises, ou une astuce. Et à la fin, on réécrit.

  Règle: Choisir un point de départ

    Scénario: Une question « Et si… ? » devient le départ de mon histoire
      Étant donné le livre du rayon Créer « Partir du début et déambuler » ouvert à la page « Une question « Et si… ? » »
      Alors dans l'appli, je lis « 🌱 Pas encore de point de départ »
      Quand je touche « ✔ Je prends celle-là »
      Alors la bulle dit « Ton point de départ : « Et si »
      Et la bulle dit « (rangé aussi dans ton carnet 📓). Maintenant, écris ta première scène ! »
      Et dans l'appli, je lis « 🌱 Départ : Et si »
      Et dans le texte, je lis « Ton point de départ est choisi. »

    Scénario: Un personnage a besoin d'un « qui » et d'un « ce qu'il veut »
      Étant donné le livre du rayon Créer « Partir du début et déambuler » ouvert à la page « Un personnage et ce qu'il veut »
      Quand je touche « ✔ C'est mon départ »
      Alors la bulle dit « Il faut au moins qui et ce qu'il veut. »
      Quand j'écris « une sorcière distraite » dans le champ « ex. un hérisson timide »
      Et j'écris « ouvrir une boulangerie » dans le champ « ex. voir la neige »
      Et je touche « ✔ C'est mon départ »
      Alors dans l'appli, je lis « 🌱 Départ : Une sorcière distraite veut ouvrir une boulangerie. »

  Règle: Écrire scène après scène

    Contexte:
      Étant donné le livre du rayon Créer « Partir du début et déambuler » ouvert à la page « « Et ensuite ? » et le dé des surprises »

    Scénario: La première scène, puis « Et ensuite ? »
      Quand je touche « ✏️ Écrire la première scène »
      Alors dans l'appli, je lis « Scène 1 »
      Et dans l'appli, je lis « ✏️ Et ensuite ? »

    Scénario: Le dé des surprises ajoute une scène avec une petite aide
      Quand je touche la carte « Dé des surprises » de l'appli
      Alors l'histoire de l'atelier finit par avoir 1 scène, marquée par une face du dé des surprises
      Et dans le texte, je lis « Le dé a parlé ! »

    Scénario: « Je suis bloqué » donne une astuce, puis une autre
      Quand je touche « 😵 Je suis bloqué »
      Alors la bulle donne une des astuces du livre contre la panne
      Quand je touche « 😵 Je suis bloqué »
      Alors la bulle donne une autre astuce

  Règle: Réécrire

    Scénario: Un outil de réécriture transforme le premier jet
      Étant donné le livre du rayon Créer « Partir du début et déambuler » ouvert à la page « Réécrire »
      Alors dans l'appli, je lis « 📝 Premier jet Le chat est allé dans le jardin. Il a vu un oiseau. Il était content. »
      Quand je touche la carte « Un verbe plus précis » de l'appli
      Alors dans l'appli, je lis « ✨ Après « Un verbe plus précis » Le chat s'est glissé dans le jardin »
      Et dans l'appli, je lis « Il a repéré un oiseau. »
      Quand je touche « ↺ Revenir au premier jet »
      Alors dans l'appli, je lis « ✨ Réécrit : touche un outil »
