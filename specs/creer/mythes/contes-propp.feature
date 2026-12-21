# language: fr
# Rayon « Créer et raconter », planche « 📜 Mythes, légendes et genres » — livre « Les cartes des contes ».
# Code : rayons/creer/livres/contes-propp.js (les 8 cartes inspirées de Propp, le tirage tirerConte / phrasesConte,
#        les 7 personnages, les versions de Cendrillon).

Fonctionnalité: Les cartes des contes — démonter un conte comme Propp
  Vladimir Propp a remarqué que les contes suivent les mêmes moments. Le livre en garde huit cartes,
  tire un conte au hasard, et montre que le même conte existe partout dans le monde.

  Règle: Le tirage d'un conte (moteur, sans navigateur)

    Scénario: Huit phrases, une par carte, accordées à une héroïne
      Étant donné un tirage des cartes des contes où tout tombe sur la première carte, avec une héroïne
      Alors le conte tiré a 8 phrases
      Et sa phrase n° 1 est « Un matin, la source du village s'arrête de couler. »
      Et sa phrase n° 5 est « Arrivée au château, elle affronte le dragon. »
      Et sa phrase n° 8 est « Tout le monde reconnaît la vraie héroïne grâce à la marque qu'elle porte. »

    Scénario: La victoire répare toujours le manque du début
      Étant donné un tirage des cartes des contes où tout tombe sur la première carte, avec une héroïne
      Alors sa phrase n° 6 est « La source se remet à couler, plus claire que jamais. »
      Étant donné un tirage des cartes des contes où tout tombe sur la dernière carte, avec un héros
      Alors sa phrase n° 1 est « Le soleil ne se lève plus sur le royaume. »
      Et sa phrase n° 6 est « Le soleil se lève à nouveau, et tout le monde danse. »
      Et sa phrase n° 8 est « Le héros rentre chez lui, plus sage qu'avant. »

    Scénario: Une carte gardée ne change pas quand on retire
      Étant donné un tirage des cartes des contes où tout tombe sur la première carte, avec une héroïne
      Quand je retire 20 fois en gardant la carte « Le départ »
      Alors la phrase n° 2 est restée « L'héroïne prend son sac et part sur la route. »
      Et l'héroïne est restée une héroïne

  @navigateur
  Règle: Les cartes dans le livre

    Scénario: Les 8 cartes renvoient aux fonctions de Propp
      Étant donné le livre du rayon Créer « Les cartes des contes » ouvert à la page « 8 cartes pour un conte »
      Alors dans l'appli, je lis « 1 💔 Le manque ou le méfait Propp : fonction 8 »
      Et dans l'appli, je lis « 8 👑 La reconnaissance et la récompense Propp : fonctions 25-31 »

    Scénario: Tirer les cartes écrit un conte entier
      Étant donné le livre du rayon Créer « Les cartes des contes » ouvert à la page « Tire les cartes »
      Quand je touche « 🃏 Tirer les cartes »
      Alors dans l'appli, je lis « 📖 Ton conte : »
      Et le conte écrit sous les cartes reprend les 8 phrases des cartes, dans l'ordre
      Et la carte « La victoire » n'a pas de bouton « Garder » : elle dit « suit le manque »

    Scénario: Garder une carte, puis retirer
      Étant donné le livre du rayon Créer « Les cartes des contes » ouvert à la page « Tire les cartes »
      Quand je touche « 🃏 Tirer les cartes »
      Et je garde la carte du conte « Le don magique » et je retire 5 fois
      Alors la carte du conte « Le don magique » n'a jamais changé

    Scénario: Les 7 personnages des contes
      Étant donné le livre du rayon Créer « Les cartes des contes » ouvert à la page « Les 7 personnages des contes »
      Quand je touche la carte « Le faux héros » de l'appli
      Alors dans l'appli, je lis « Il essaie de se faire passer pour le héros et de voler sa récompense »

    Scénario: Cendrillon, de l'Égypte à la Chine
      Étant donné le livre du rayon Créer « Les cartes des contes » ouvert à la page « Le même conte partout dans le monde »
      Alors dans l'appli, je lis « 🏷️ Conte-type ATU 510 A : « l'héroïne persécutée » »
      Quand je touche la carte « Yexian » de l'appli
      Alors dans l'appli, je lis « Une histoire tirée d'un livre chinois écrit il y a plus de mille ans, au IXe siècle. »
